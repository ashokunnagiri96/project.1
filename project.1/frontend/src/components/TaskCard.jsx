import { formatDueDate, isTaskDueToday, isTaskOverdue } from '../utils/dateUtils.js';

const PRIORITY_CLASS_MAP = {
  High: 'badge-priority-high',
  Medium: 'badge-priority-medium',
  Low: 'badge-priority-low',
};

const STATUS_CLASS_MAP = {
  Pending: 'badge-status-pending',
  'In Progress': 'badge-status-progress',
  Completed: 'badge-status-completed',
};

function TaskCard({ task, isUpdating, onStatusChange, onEdit, onDelete }) {
  const overdue = isTaskOverdue(task);
  const dueToday = isTaskDueToday(task);
  const isCompleted = task.status === 'Completed';

  const handleToggleComplete = () => {
    const nextStatus = isCompleted ? 'Pending' : 'Completed';
    onStatusChange(task._id, nextStatus);
  };

  return (
    <article
      className={`task-card ${isCompleted ? 'task-card-completed' : ''} ${
        overdue ? 'task-card-overdue' : ''
      }`}
    >
      <div className="task-card-top">
        <div className="task-title-row">
          <button
            type="button"
            className={`complete-toggle ${isCompleted ? 'complete-toggle-checked' : ''}`}
            onClick={handleToggleComplete}
            disabled={isUpdating}
            aria-label={isCompleted ? 'Mark task as pending' : 'Mark task as completed'}
            title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
          >
            {isCompleted && (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          <h3 className={`task-title ${isCompleted ? 'task-title-completed' : ''}`}>
            {task.title}
          </h3>
        </div>

        <span className={`badge ${PRIORITY_CLASS_MAP[task.priority] || 'badge-priority-medium'}`}>
          {task.priority}
        </span>
      </div>

      <p className="task-description">
        {task.description ? task.description : 'No description provided.'}
      </p>

      <div className="task-meta">
        <span className={`badge ${STATUS_CLASS_MAP[task.status] || 'badge-status-pending'}`}>
          {task.status}
        </span>

        <span
          className={`due-chip ${
            overdue ? 'due-chip-overdue' : dueToday ? 'due-chip-today' : ''
          }`}
        >
          {overdue
            ? `Overdue · ${formatDueDate(task.dueDate)}`
            : dueToday
            ? `Due Today · ${formatDueDate(task.dueDate)}`
            : task.dueDate
            ? `Due ${formatDueDate(task.dueDate)}`
            : 'No due date'}
        </span>
      </div>

      <div className="task-card-footer">
        <select
          className="form-select status-inline-select"
          value={task.status}
          disabled={isUpdating}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          aria-label={`Change status for ${task.title}`}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <div className="task-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={isUpdating}
            onClick={() => onEdit(task)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            disabled={isUpdating}
            onClick={() => onDelete(task)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
