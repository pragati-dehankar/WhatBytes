export function filterTasks(tasks, filter) {
  return tasks.filter((t) => {
    const matchPriority = filter.priority === 'all' || t.priority === filter.priority;
    const matchStatus =
      filter.status === 'all' ||
      (filter.status === 'completed' ? t.isCompleted : !t.isCompleted);
    return matchPriority && matchStatus;
  });
}

export function sortByDueDate(tasks) {
  return [...tasks].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
}

export function formatDueDate(date) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const due = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diff = Math.round((due - today) / 86400000);

  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
}

export function isOverdue(task) {
  if (task.isCompleted) return false;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const due = new Date(
    task.dueDate.getFullYear(),
    task.dueDate.getMonth(),
    task.dueDate.getDate(),
  ).getTime();
  return due < today;
}

export function toDateInput(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateInput(value) {
  const parts = value.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;
  const parsed = new Date(y, m - 1, d);
  if (parsed.getFullYear() !== y || parsed.getMonth() !== m - 1 || parsed.getDate() !== d) {
    return null;
  }
  return parsed;
}
