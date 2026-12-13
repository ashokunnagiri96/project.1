import { useCallback, useEffect, useRef, useState } from 'react';
import AlertBanner from './components/AlertBanner.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import FilterBar from './components/FilterBar.jsx';
import Sidebar from './components/Sidebar.jsx';
import StatsGrid from './components/StatsGrid.jsx';
import TaskList from './components/TaskList.jsx';
import TaskModal from './components/TaskModal.jsx';
import {
  createTask,
  deleteTask,
  fetchTasks,
  getApiErrorMessage,
  updateTask,
} from './services/taskService.js';

const DEFAULT_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0,
};

const VIEW_TITLES = {
  all: 'All Tasks',
  Pending: 'Pending Tasks',
  'In Progress': 'In Progress Tasks',
  Completed: 'Completed Tasks',
  overdue: 'Overdue Tasks',
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [overdueOnly, setOverdueOnly] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [modalError, setModalError] = useState('');
  const [deletingTask, setDeletingTask] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const latestRequestIdRef = useRef(0);

  // Debounce search input so we don't call the API on every single keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  // Auto-hide success toast after 4 seconds
  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  const loadTasks = useCallback(async () => {
    const requestId = ++latestRequestIdRef.current;
    setLoading(true);
    setErrorMessage('');

    try {
      const result = await fetchTasks({
        search: debouncedSearch,
        priority: priorityFilter,
        status: statusFilter,
        overdue: overdueOnly,
      });

      if (requestId !== latestRequestIdRef.current) return;

      setTasks(Array.isArray(result.data) ? result.data : []);
      setStats(result.stats || DEFAULT_STATS);
    } catch (error) {
      if (requestId !== latestRequestIdRef.current) return;
      setErrorMessage(getApiErrorMessage(error, 'Failed to load tasks.'));
    } finally {
      if (requestId === latestRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, [debouncedSearch, priorityFilter, statusFilter, overdueOnly]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const activeView = overdueOnly
    ? 'overdue'
    : statusFilter !== 'All'
    ? statusFilter
    : 'all';

  const handleSelectView = (viewId) => {
    if (viewId === 'all') {
      setOverdueOnly(false);
      setStatusFilter('All');
    } else if (viewId === 'overdue') {
      setOverdueOnly(true);
      setStatusFilter('All');
    } else {
      setOverdueOnly(false);
      setStatusFilter(viewId);
    }
  };

  const handleStatusFilterChange = (nextStatus) => {
    setOverdueOnly(false);
    setStatusFilter(nextStatus);
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setPriorityFilter('All');
    setStatusFilter('All');
    setOverdueOnly(false);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setModalError('');
    setIsTaskModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalError('');
    setIsTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    if (isSubmitting) return;
    setIsTaskModalOpen(false);
    setEditingTask(null);
    setModalError('');
  };

  const handleSaveTask = async (payload) => {
    setIsSubmitting(true);
    setErrorMessage('');
    setModalError('');

    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        setSuccessMessage('Task updated successfully.');
      } else {
        await createTask(payload);
        setSuccessMessage('Task created successfully.');
      }

      setIsTaskModalOpen(false);
      setEditingTask(null);
      await loadTasks();
    } catch (error) {
      setModalError(getApiErrorMessage(error, 'Could not save task.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (taskId, nextStatus) => {
    setUpdatingTaskId(taskId);
    setErrorMessage('');

    try {
      await updateTask(taskId, { status: nextStatus });
      setSuccessMessage(`Task marked as "${nextStatus}".`);
      await loadTasks();
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Could not update task status.'));
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setIsDeleting(true);
    setErrorMessage('');

    try {
      await deleteTask(deletingTask._id);
      setSuccessMessage('Task deleted successfully.');
      setDeletingTask(null);
      await loadTasks();
    } catch (error) {
      setDeletingTask(null);
      setErrorMessage(getApiErrorMessage(error, 'Could not delete task.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    priorityFilter !== 'All' ||
    statusFilter !== 'All' ||
    overdueOnly;

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        stats={stats}
        onSelectView={handleSelectView}
        onAddTask={openCreateModal}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
              </svg>
            </button>

            <div>
              <h1 className="page-title">{VIEW_TITLES[activeView] || 'Dashboard'}</h1>
              <p className="page-subtitle">
                Organize priorities, track deadlines, and stay on top of your work.
              </p>
            </div>
          </div>

          <div className="topbar-actions">
            <button type="button" className="btn btn-primary" onClick={openCreateModal}>
              + Add Task
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          <AlertBanner
            type="error"
            message={errorMessage}
            onDismiss={() => setErrorMessage('')}
          />
          <AlertBanner
            type="success"
            message={successMessage}
            onDismiss={() => setSuccessMessage('')}
          />

          <StatsGrid
            stats={stats}
            activeView={activeView}
            onSelectView={handleSelectView}
          />

          <FilterBar
            search={search}
            priority={priorityFilter}
            status={statusFilter}
            overdueOnly={overdueOnly}
            onSearchChange={setSearch}
            onPriorityChange={setPriorityFilter}
            onStatusChange={handleStatusFilterChange}
            onResetFilters={handleResetFilters}
          />

          <div className="list-header">
            <h2 className="section-title">
              Tasks <span className="count-pill">{tasks.length}</span>
            </h2>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={loadTasks}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          <TaskList
            tasks={tasks}
            loading={loading}
            updatingTaskId={updatingTaskId}
            hasActiveFilters={hasActiveFilters}
            onStatusChange={handleQuickStatusChange}
            onEdit={openEditModal}
            onDelete={setDeletingTask}
            onAddTask={openCreateModal}
            onResetFilters={handleResetFilters}
          />
        </main>
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        task={editingTask}
        isSubmitting={isSubmitting}
        submitError={modalError}
        onClearSubmitError={() => setModalError('')}
        onClose={closeTaskModal}
        onSubmit={handleSaveTask}
      />

      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        task={deletingTask}
        isDeleting={isDeleting}
        onCancel={() => !isDeleting && setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default App;
