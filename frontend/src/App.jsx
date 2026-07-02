import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from './context/AuthContext';
import './App.css';

// --- Inline SVG Icons for Visual Quality & Zero-Dependency Portability ---
const PlusIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const TrashIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;
const EditIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
const LogOutIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;
const RefreshIcon = ({ className }) => <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>;
const SearchIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
const ShieldIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>;
const UserIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;

function App() {
  const { user, loading, login, register, logout, apiCall } = useAuth();

  // --- UI States ---
  const [authTab, setAuthTab] = useState('login'); // 'login' or 'register'
  const [dashboardTab, setDashboardTab] = useState('tasks'); // 'tasks' or 'admin'
  const [toasts, setToasts] = useState([]);

  // --- Auth Form States ---
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // --- Tasks States ---
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // --- Task Modal States ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [activeTask, setActiveTask] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', status: 'PENDING', priority: 'MEDIUM' });

  // --- Admin Stats States ---
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');

  // --- Toast Manager helper ---
  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // --- API Call: Fetch Tasks ---
  const loadTasks = useCallback(async () => {
    if (!user) return;
    setTasksLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchQuery) queryParams.append('search', searchQuery);
      if (statusFilter) queryParams.append('status', statusFilter);
      if (priorityFilter) queryParams.append('priority', priorityFilter);
      queryParams.append('sortBy', sortBy);
      queryParams.append('sortOrder', sortOrder);

      const res = await apiCall(`/tasks?${queryParams.toString()}`);
      setTasks(res.data);
    } catch (err) {
      showToast(err.message || 'Failed to fetch tasks', 'error');
    } finally {
      setTasksLoading(false);
    }
  }, [user, searchQuery, statusFilter, priorityFilter, sortBy, sortOrder, apiCall, showToast]);

  // --- API Call: Fetch Admin Stats ---
  const loadAdminStats = useCallback(async () => {
    if (!user || user.role !== 'ADMIN') return;
    setStatsLoading(true);
    setStatsError('');
    try {
      const res = await apiCall('/admin/stats');
      setStats(res.data);
    } catch (err) {
      setStatsError(err.message || 'Failed to load system statistics');
      showToast(err.message || 'Admin authorization failed', 'error');
    } finally {
      setStatsLoading(false);
    }
  }, [user, apiCall, showToast]);

  // Load tasks on dashboard entry or criteria change
  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user, loadTasks]);

  // Load admin stats when tab toggles
  useEffect(() => {
    if (user && dashboardTab === 'admin') {
      loadAdminStats();
    }
  }, [user, dashboardTab, loadAdminStats]);

  // --- Auth Handler ---
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthSubmitting(true);

    if (authTab === 'login') {
      const res = await login(authForm.email, authForm.password);
      if (res.success) {
        showToast('Welcome back, logged in successfully!');
      } else {
        setAuthError(res.message || 'Failed to log in. Please check credentials.');
      }
    } else {
      const res = await register(authForm.name, authForm.email, authForm.password, authForm.role);
      if (res.success) {
        setAuthSuccess('Registration successful! You can now log in.');
        setAuthTab('login');
        setAuthForm((prev) => ({ ...prev, password: '' })); // Clear password
        showToast('Registered successfully! Please log in.');
      } else {
        setAuthError(res.message || 'Registration failed. Try again.');
      }
    }
    setAuthSubmitting(false);
  };

  const handleAuthInputChange = (e) => {
    const { name, value } = e.target;
    setAuthForm((prev) => ({ ...prev, [name]: value }));
  };

  // --- Task CRUD Handlers ---
  const openCreateModal = () => {
    setModalMode('create');
    setTaskForm({ title: '', description: '', status: 'PENDING', priority: 'MEDIUM' });
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setModalMode('edit');
    setActiveTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
    });
    setIsModalOpen(true);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      showToast('Task title is required!', 'error');
      return;
    }

    try {
      if (modalMode === 'create') {
        const res = await apiCall('/tasks', {
          method: 'POST',
          body: JSON.stringify(taskForm),
        });
        showToast(res.message || 'Task created successfully!');
      } else {
        const res = await apiCall(`/tasks/${activeTask.id}`, {
          method: 'PUT',
          body: JSON.stringify(taskForm),
        });
        showToast(res.message || 'Task updated successfully!');
      }
      setIsModalOpen(false);
      loadTasks();
    } catch (err) {
      showToast(err.message || 'Failed to save task', 'error');
    }
  };

  const handleQuickStatusChange = async (taskId, newStatus) => {
    try {
      const res = await apiCall(`/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      showToast('Status updated successfully!');
      // Update local state directly for responsive micro-interaction
      setTasks((prevTasks) =>
        prevTasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
      );
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await apiCall(`/tasks/${taskId}`, {
        method: 'DELETE',
      });
      showToast(res.message || 'Task deleted.');
      loadTasks();
    } catch (err) {
      showToast(err.message || 'Failed to delete task', 'error');
    }
  };

  // --- Loader Screen ---
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0c10' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner spinner-lg"></div>
          <p style={{ marginTop: '20px', color: '#9ca3af', fontFamily: 'Outfit, sans-serif', letterSpacing: '0.05em' }}>
            VERIFYING CREDENTIALS...
          </p>
        </div>
      </div>
    );
  }

  // --- Auth Screen Render ---
  if (!user) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card glass">
          <div className="auth-logo">
            <h2>TaskSpace</h2>
            <p>{authTab === 'login' ? 'Access your dashboard' : 'Create an account'}</p>
          </div>

          <div className="auth-tabs">
            <button
              className={`auth-tab-btn ${authTab === 'login' ? 'active' : ''}`}
              onClick={() => { setAuthTab('login'); setAuthError(''); setAuthSuccess(''); }}
            >
              Sign In
            </button>
            <button
              className={`auth-tab-btn ${authTab === 'register' ? 'active' : ''}`}
              onClick={() => { setAuthTab('register'); setAuthError(''); setAuthSuccess(''); }}
            >
              Register
            </button>
          </div>

          {authError && <div className="alert-banner error">{authError}</div>}
          {authSuccess && <div className="alert-banner success">{authSuccess}</div>}

          <form onSubmit={handleAuthSubmit}>
            {authTab === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={authForm.name}
                  onChange={handleAuthInputChange}
                  className="form-control"
                  placeholder="John Doe"
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                value={authForm.email}
                onChange={handleAuthInputChange}
                className="form-control"
                placeholder="email@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                value={authForm.password}
                onChange={handleAuthInputChange}
                className="form-control"
                placeholder="••••••••"
                required
              />
            </div>

            {authTab === 'register' && (
              <div className="form-group">
                <label className="form-label">Account Role</label>
                <select
                  name="role"
                  value={authForm.role}
                  onChange={handleAuthInputChange}
                  className="form-control"
                  style={{ cursor: 'pointer' }}
                >
                  <option value="USER">Standard User</option>
                  <option value="ADMIN">System Administrator</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '10px' }}
            >
              {authSubmitting ? (
                <>
                  <div className="spinner" style={{ marginRight: '8px' }}></div>
                  Processing...
                </>
              ) : (
                authTab === 'login' ? 'Sign In to Dashboard' : 'Complete Registration'
              )}
            </button>
          </form>
        </div>

        {/* Global Toast render for Auth */}
        <div className="toast-container">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast ${toast.type}`}>
              {toast.message}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- Authenticated Dashboard Screen Render ---
  return (
    <div className="app-container">
      {/* Header */}
      <header className="dashboard-header glass">
        <div className="brand-section">
          <div style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #6366f1 100%)',
            width: '36px', height: '36px', borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
          </div>
          <h1>TaskSpace</h1>
        </div>

        <div className="user-profile-section">
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{user.email}</span>
          </div>
          <span className={`badge ${user.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
            {user.role}
          </span>
          <button className="action-btn" onClick={logout} title="Sign Out">
            <LogOutIcon />
          </button>
        </div>
      </header>

      {/* Tabs bar */}
      <div className="dashboard-tabs">
        <button
          className={`tab-link ${dashboardTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setDashboardTab('tasks')}
        >
          My Tasks
        </button>
        {user.role === 'ADMIN' && (
          <button
            className={`tab-link ${dashboardTab === 'admin' ? 'active' : ''}`}
            onClick={() => setDashboardTab('admin')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <ShieldIcon />
            Admin Panel
          </button>
        )}
      </div>

      {/* Main Content Area */}
      <main className="dashboard-content">
        {dashboardTab === 'tasks' ? (
          /* TASKS TAB CONTENT */
          <>
            {/* Filter controls */}
            <div className="controls-panel glass" style={{ padding: '20px' }}>
              <div className="search-filter-group">
                {/* Text Search */}
                <div className="search-input-wrapper">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks..."
                    className="form-control"
                    style={{ paddingLeft: '40px' }}
                  />
                  <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                    <SearchIcon />
                  </div>
                </div>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>

                {/* Priority Filter */}
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Priorities</option>
                  <option value="LOW">Low Priority</option>
                  <option value="MEDIUM">Medium Priority</option>
                  <option value="HIGH">High Priority</option>
                </select>

                {/* Sorting options */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="filter-select"
                >
                  <option value="createdAt">Date Created</option>
                  <option value="title">Alphabetical</option>
                  <option value="priority">Priority Level</option>
                  <option value="status">Status</option>
                </select>

                {/* Sort Order button */}
                <button
                  className="action-btn"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  title="Toggle Sort Order"
                  style={{ width: '40px', height: '40px' }}
                >
                  {sortOrder === 'asc' ? '▲' : '▼'}
                </button>
              </div>

              {/* Add Task Button */}
              <button className="btn btn-primary" onClick={openCreateModal}>
                <PlusIcon />
                New Task
              </button>
            </div>

            {/* Tasks list */}
            {tasksLoading ? (
              <div style={{ textAlign: 'center', padding: '100px 0' }}>
                <div className="spinner spinner-lg"></div>
                <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>Loading your tasks...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="empty-state glass">
                <p>No tasks found matches your criteria.</p>
                <button className="btn btn-primary" onClick={openCreateModal}>Create one now</button>
              </div>
            ) : (
              <div className="tasks-grid">
                {tasks.map((task) => (
                  <div key={task.id} className={`task-card glass priority-${task.priority.toLowerCase()}`}>
                    <div>
                      <div className="task-title-area">
                        <h3>{task.title}</h3>
                        <select
                          value={task.status}
                          onChange={(e) => handleQuickStatusChange(task.id, e.target.value)}
                          className={`status-select status-${task.status.toLowerCase().replace('_', '-')}`}
                        >
                          <option value="PENDING">Pending</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="COMPLETED">Completed</option>
                        </select>
                      </div>
                      <p className="task-desc">{task.description || 'No description provided.'}</p>
                    </div>

                    <div className="task-card-meta">
                      <span className="task-date">
                        Created: {new Date(task.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                      <div className="task-actions">
                        <button className="action-btn" onClick={() => openEditModal(task)} title="Edit Task">
                          <EditIcon />
                        </button>
                        <button className="action-btn delete-btn" onClick={() => handleDeleteTask(task.id)} title="Delete Task">
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          /* ADMIN DASHBOARD TAB CONTENT */
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <h2 style={{ fontSize: '1.6rem', fontFamily: 'Outfit' }}>System Analytics Dashboard</h2>
                {statsLoading && <div className="spinner"></div>}
              </div>
              <button
                className="btn btn-secondary"
                onClick={loadAdminStats}
                disabled={statsLoading}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <RefreshIcon className={statsLoading ? 'spinner' : ''} />
                Refresh Stats
              </button>
            </div>

            {statsError && <div className="alert-banner error">{statsError}</div>}

            {stats && !statsLoading && (
              <>
                {/* Stats cards Grid */}
                <div className="stats-grid">
                  <div className="stat-card glass" style={{ borderLeft: '4px solid var(--color-primary)' }}>
                    <div className="stat-title">Total Accounts</div>
                    <div className="stat-number">{stats.users.total}</div>
                    <div className="stat-subtitle">{stats.users.admins} Admins / {stats.users.users} Users</div>
                  </div>

                  <div className="stat-card glass" style={{ borderLeft: '4px solid var(--color-info)' }}>
                    <div className="stat-title">Total Tasks</div>
                    <div className="stat-number">{stats.tasks.total}</div>
                    <div className="stat-subtitle">Aggregate items across database</div>
                  </div>

                  <div className="stat-card glass" style={{ borderLeft: '4px solid var(--color-success)' }}>
                    <div className="stat-title">Task Completion</div>
                    <div className="stat-number">
                      {stats.tasks.total > 0
                        ? `${Math.round((stats.tasks.completed / stats.tasks.total) * 100)}%`
                        : '0%'
                      }
                    </div>
                    <div className="stat-subtitle">{stats.tasks.completed} of {stats.tasks.total} tasks completed</div>
                  </div>

                  <div className="stat-card glass" style={{ borderLeft: '4px solid var(--color-warning)' }}>
                    <div className="stat-title">Tasks In Progress</div>
                    <div className="stat-number">{stats.tasks.inProgress}</div>
                    <div className="stat-subtitle">{stats.tasks.pending} pending items remaining</div>
                  </div>
                </div>

                {/* System and Db breakdown details */}
                <div className="sys-info-grid">
                  <div className="info-table-card glass">
                    <h3>Hosting Platform</h3>
                    <div className="info-row">
                      <span className="label">OS / Architecture</span>
                      <span className="value" style={{ textTransform: 'capitalize' }}>{stats.system.platform}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">Runtime Version</span>
                      <span className="value">{stats.system.nodeVersion}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">Process Uptime</span>
                      <span className="value">
                        {Math.floor(stats.system.uptime / 3600)}h {Math.floor((stats.system.uptime % 3600) / 60)}m {stats.system.uptime % 60}s
                      </span>
                    </div>
                  </div>

                  <div className="info-table-card glass">
                    <h3>Database Statistics</h3>
                    <div className="info-row">
                      <span className="label">Engine</span>
                      <span className="value">SQLite3 (Prisma Client)</span>
                    </div>
                    <div className="info-row">
                      <span className="label">Completed Status</span>
                      <span className="value" style={{ color: 'var(--color-success)' }}>{stats.tasks.completed}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">In Progress Status</span>
                      <span className="value" style={{ color: 'var(--color-info)' }}>{stats.tasks.inProgress}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">Pending Status</span>
                      <span className="value" style={{ color: 'var(--color-warning)' }}>{stats.tasks.pending}</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </main>

      {/* Slide-Down / Pop-Up Modal for Task Creation/Editing */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            <div className="modal-header">
              <h3>{modalMode === 'create' ? 'Create New Task' : 'Modify Task'}</h3>
              <button
                className="action-btn"
                onClick={() => setIsModalOpen(false)}
                style={{ borderRadius: '50%' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleTaskSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Task Title</label>
                  <input
                    type="text"
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    className="form-control"
                    placeholder="E.g., Complete backend code review"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description (Optional)</label>
                  <textarea
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    className="form-control"
                    rows="4"
                    placeholder="Enter task details..."
                    style={{ resize: 'vertical' }}
                  ></textarea>
                </div>

                <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label className="form-label">Status</label>
                    <select
                      value={taskForm.status}
                      onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                      className="form-control"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">Priority</label>
                    <select
                      value={taskForm.priority}
                      onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                      className="form-control"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalMode === 'create' ? 'Create Task' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Toast System */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
