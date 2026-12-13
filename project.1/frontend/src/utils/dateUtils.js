const getTodayUtcDateString = () => new Date().toISOString().slice(0, 10);

export const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
};

export const formatDueDate = (dateValue) => {
  const datePart = toDateInputValue(dateValue);
  if (!datePart) return 'No due date';

  const [year, month, day] = datePart.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  return utcDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export const isTaskOverdue = (task) => {
  if (!task?.dueDate || task.status === 'Completed') return false;
  const duePart = toDateInputValue(task.dueDate);
  if (!duePart) return false;
  return duePart < getTodayUtcDateString();
};

export const isTaskDueToday = (task) => {
  if (!task?.dueDate || task.status === 'Completed') return false;
  const duePart = toDateInputValue(task.dueDate);
  return duePart === getTodayUtcDateString();
};
