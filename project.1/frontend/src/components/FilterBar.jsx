function FilterBar({
  search,
  priority,
  status,
  overdueOnly,
  onSearchChange,
  onPriorityChange,
  onStatusChange,
  onResetFilters,
}) {
  const hasActiveFilters =
    Boolean(search.trim()) || priority !== 'All' || status !== 'All' || overdueOnly;

  return (
    <section className="filter-bar" aria-label="Search and filter tasks">
      <div className="search-input-wrapper">
        <svg
          className="search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
        </svg>
        <input
          type="text"
          className="form-input search-input"
          placeholder="Search tasks by title..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search tasks by title"
        />
        {search && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      <div className="filter-controls">
        <div className="filter-select-group">
          <label htmlFor="priority-filter" className="filter-label">
            Priority
          </label>
          <select
            id="priority-filter"
            className="form-select"
            value={priority}
            onChange={(e) => onPriorityChange(e.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="filter-select-group">
          <label htmlFor="status-filter" className="filter-label">
            Status
          </label>
          <select
            id="status-filter"
            className="form-select"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onResetFilters}
          >
            Reset
          </button>
        )}
      </div>
    </section>
  );
}

export default FilterBar;
