import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, hasFirebase } from './firebase';
import { formatError } from './errors';
import {
  localAddTask,
  localDeleteTask,
  localToggleTask,
  localUpdateTask,
  onLocalTasks,
} from './localStore';

const userTasks = (uid) => collection(db, 'users', uid, 'tasks');
const taskDoc = (uid, id) => doc(db, 'users', uid, 'tasks', id);

function checkTask(data) {
  if (!data.title?.trim()) throw new Error('Please enter a task title.');
  if (!(data.dueDate instanceof Date) || Number.isNaN(data.dueDate.getTime())) {
    throw new Error('Pick a valid due date.');
  }
}

export function watchTasks(uid, onData, onErr) {
  if (!hasFirebase) {
    return onLocalTasks(uid, onData, onErr);
  }

  const q = query(userTasks(uid), orderBy('dueDate', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title || '',
          description: data.description || '',
          dueDate: data.dueDate instanceof Timestamp ? data.dueDate.toDate() : new Date(data.dueDate),
          priority: data.priority || 'medium',
          isCompleted: Boolean(data.isCompleted),
        };
      });
      onData(items);
    },
    (err) => onErr(formatError(err)),
  );
}

export async function addTask(uid, data) {
  checkTask(data);
  if (!hasFirebase) {
    return localAddTask(uid, data);
  }

  try {
    await addDoc(userTasks(uid), {
      title: data.title.trim(),
      description: data.description.trim(),
      dueDate: Timestamp.fromDate(data.dueDate),
      priority: data.priority,
      isCompleted: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    throw formatError(err);
  }
}

export async function editTask(uid, taskId, data) {
  checkTask(data);
  if (!hasFirebase) {
    return localUpdateTask(uid, taskId, data);
  }

  try {
    await updateDoc(taskDoc(uid, taskId), {
      title: data.title.trim(),
      description: data.description.trim(),
      dueDate: Timestamp.fromDate(data.dueDate),
      priority: data.priority,
    });
  } catch (err) {
    throw formatError(err);
  }
}

export async function toggleTaskStatus(uid, taskId, isCompleted) {
  if (!hasFirebase) {
    return localToggleTask(uid, taskId, isCompleted);
  }

  try {
    await updateDoc(taskDoc(uid, taskId), { isCompleted });
  } catch (err) {
    throw formatError(err);
  }
}

export async function deleteTask(uid, taskId) {
  if (!hasFirebase) {
    return localDeleteTask(uid, taskId);
  }

  try {
    await deleteDoc(taskDoc(uid, taskId));
  } catch (err) {
    throw formatError(err);
  }
}
