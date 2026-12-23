import * as SQLite from 'expo-sqlite';

const DB_NAME = 'gig_tasks.db';
export const DEMO_EMAIL = 'demo@gigtasks.app';
export const DEMO_PASSWORD = 'demo123';

const authListeners = new Set();
const taskListeners = new Map();

let dbPromise = null;

function makeId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function mapTaskRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    dueDate: new Date(row.due_date),
    priority: row.priority,
    isCompleted: Boolean(row.is_completed),
  };
}

async function seedDemoData(db) {
  const seeded = await db.getFirstAsync('SELECT value FROM meta WHERE key = ?', ['demo_seeded']);
  if (seeded) return;

  const demoId = 'demo_user';
  await db.runAsync(
    'INSERT OR IGNORE INTO users (id, name, email, password) VALUES (?, ?, ?, ?)',
    [demoId, 'Demo User', DEMO_EMAIL, DEMO_PASSWORD],
  );

  const countRow = await db.getFirstAsync(
    'SELECT COUNT(*) AS total FROM tasks WHERE user_id = ?',
    [demoId],
  );

  if (!countRow || countRow.total === 0) {
    const today = new Date();
    const addDays = (days) =>
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + days).toISOString();

    const samples = [
      ['demo_t1', 'Finish client proposal', 'Review pricing section and send PDF before 6 PM.', addDays(0), 'high', 0],
      ['demo_t2', 'Buy groceries', 'Milk, eggs, coffee, and vegetables.', addDays(1), 'medium', 0],
      ['demo_t3', 'Clean up project README', 'Add run steps and screenshots.', addDays(-1), 'low', 1],
    ];

    for (const [id, title, description, dueDate, priority, isCompleted] of samples) {
      await db.runAsync(
        `INSERT OR IGNORE INTO tasks (id, user_id, title, description, due_date, priority, is_completed)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, demoId, title, description, dueDate, priority, isCompleted],
      );
    }
  }

  await db.runAsync(
    'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)',
    ['demo_seeded', '1'],
  );
}

function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL DEFAULT '',
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS tasks (
          id TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          due_date TEXT NOT NULL,
          priority TEXT NOT NULL,
          is_completed INTEGER NOT NULL DEFAULT 0,
          FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS meta (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
      `);
      await seedDemoData(db);
      return db;
    })();
  }
  return dbPromise;
}

async function getSessionUser(db) {
  const row = await db.getFirstAsync('SELECT value FROM meta WHERE key = ?', ['session']);
  return row ? JSON.parse(row.value) : null;
}

async function setSessionUser(db, user) {
  if (user) {
    await db.runAsync(
      'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)',
      ['session', JSON.stringify(user)],
    );
  } else {
    await db.runAsync('DELETE FROM meta WHERE key = ?', ['session']);
  }
  authListeners.forEach((cb) => cb(user));
}

async function fetchTasks(db, uid) {
  const rows = await db.getAllAsync(
    'SELECT id, title, description, due_date, priority, is_completed FROM tasks WHERE user_id = ? ORDER BY due_date ASC',
    [uid],
  );
  return rows.map(mapTaskRow);
}

async function notifyTasks(db, uid) {
  const listeners = taskListeners.get(uid);
  if (!listeners || listeners.size === 0) return;
  const list = await fetchTasks(db, uid);
  listeners.forEach((cb) => cb(list));
}

export async function localSignup(name, email, password) {
  const db = await getDb();
  const cleanEmail = email.trim().toLowerCase();

  const existing = await db.getFirstAsync('SELECT id FROM users WHERE lower(email) = ?', [cleanEmail]);
  if (existing) {
    throw new Error('Email is already registered.');
  }

  const user = { id: makeId('u'), name: name.trim(), email: cleanEmail };
  await db.runAsync(
    'INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)',
    [user.id, user.name, user.email, password],
  );
  await setSessionUser(db, user);
  return user;
}

export async function localLogin(email, password) {
  const db = await getDb();
  const cleanEmail = email.trim().toLowerCase();

  const found = await db.getFirstAsync(
    'SELECT id, name, email FROM users WHERE lower(email) = ? AND password = ?',
    [cleanEmail, password],
  );
  if (!found) {
    throw new Error('Wrong email or password.');
  }

  const user = { id: found.id, name: found.name, email: found.email };
  await setSessionUser(db, user);
  return user;
}

export async function localLogout() {
  const db = await getDb();
  await setSessionUser(db, null);
}

export function onLocalAuth(cb) {
  authListeners.add(cb);
  getDb()
    .then((db) => getSessionUser(db))
    .then((user) => cb(user))
    .catch(() => cb(null));

  return () => authListeners.delete(cb);
}

export function onLocalTasks(uid, onData, onErr) {
  const listeners = taskListeners.get(uid) || new Set();
  listeners.add(onData);
  taskListeners.set(uid, listeners);

  getDb()
    .then((db) => fetchTasks(db, uid))
    .then(onData)
    .catch((err) => onErr(new Error(err?.message || 'Could not load saved tasks.')));

  return () => {
    listeners.delete(onData);
    if (listeners.size === 0) {
      taskListeners.delete(uid);
    }
  };
}

export async function localAddTask(uid, data) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO tasks (id, user_id, title, description, due_date, priority, is_completed)
     VALUES (?, ?, ?, ?, ?, ?, 0)`,
    [makeId('t'), uid, data.title.trim(), data.description.trim(), data.dueDate.toISOString(), data.priority],
  );
  await notifyTasks(db, uid);
}

export async function localUpdateTask(uid, taskId, data) {
  const db = await getDb();
  await db.runAsync(
    `UPDATE tasks SET title = ?, description = ?, due_date = ?, priority = ?
     WHERE id = ? AND user_id = ?`,
    [data.title.trim(), data.description.trim(), data.dueDate.toISOString(), data.priority, taskId, uid],
  );
  await notifyTasks(db, uid);
}

export async function localToggleTask(uid, taskId, isCompleted) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE tasks SET is_completed = ? WHERE id = ? AND user_id = ?',
    [isCompleted ? 1 : 0, taskId, uid],
  );
  await notifyTasks(db, uid);
}

export async function localDeleteTask(uid, taskId) {
  const db = await getDb();
  await db.runAsync('DELETE FROM tasks WHERE id = ? AND user_id = ?', [taskId, uid]);
  await notifyTasks(db, uid);
}
