import TaskCard from './TaskCard.jsx';

function TaskList({
  tasks,
  loading,
  updatingTaskId,
  hasActiveFilters,
  onStatusChange,
  onEdit,
  onDelete,
  onAddTask,
  onResetFilters,
}) {
  if (loading) {
    return (
      <div className="loading-state" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading your tasks from MongoDB...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <path d="M9 10h6M9 14h4" strokeLinecap="round" />
          </svg>
        </div>
        <h3>{hasActiveFilters ? 'No matching tasks found' : 'No tasks yet'}</h3>
        <p>
          {hasActiveFilters
            ? 'Try adjusting your search text, priority, or status filter.'
            : 'Create your first task to start organizing your work.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
            Clear Filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onAddTask}>
            + Create First Task
          </button>
        )}
      </div>
    );
  }

  return (
    <section className="task-grid" aria-label="Tasks list">
      {tasks.map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          isUpdating={updatingTaskId === task._id}
          onStatusChange={onStatusChange}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}

export default TaskList;
