function Sidebar({ activeView, stats, onSelectView, onAddTask, isOpen, onClose }) {
  const navItems = [
    { id: 'all', label: 'All Tasks', count: stats.total },
    { id: 'Pending', label: 'Pending', count: stats.pending },
    { id: 'In Progress', label: 'In Progress', count: stats.inProgress },
    { id: 'Completed', label: 'Completed', count: stats.completed },
    { id: 'overdue', label: 'Overdue', count: stats.overdue, isAlert: stats.overdue > 0 },
  ];

  const handleNavClick = (viewId) => {
    onSelectView(viewId);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Task navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-logo" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M9 11l3 3L22 4" strokeLinecap="round" strokeLinejoin="round" />
                <path
                  d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <span className="brand-name">TaskFlow</span>
              <span className="brand-subtitle">Smart Task Manager</span>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        <div className="sidebar-cta">
          <button
            type="button"
            className="btn btn-primary btn-full"
            onClick={() => {
              onAddTask();
              onClose();
            }}
          >
            + Add Task
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="sidebar-section-label">Workspace Views</p>
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`nav-item ${activeView === item.id ? 'nav-item-active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <span>{item.label}</span>
                  <span
                    className={`nav-badge ${item.isAlert ? 'nav-badge-danger' : ''}`}
                  >
                    {item.count}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="completion-card">
            <div className="completion-header">
              <span>Completion Rate</span>
              <strong>
                {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
              </strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
