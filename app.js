(() => {
  'use strict';

  const STORAGE_KEY = 'taskflow_tasks_v1';
  const PROJECTS_KEY = 'taskflow_projects_v1';
  const THEME_KEY = 'taskflow_theme_v1';
  const VIEW_MODE_KEY = 'taskflow_viewmode_v1';
  const USERS_KEY = 'taskflow_users_v1';
  const SESSION_KEY = 'taskflow_session_v1';
  const SIDEBAR_KEY = 'taskflow_sidebar_v1';
  const CATEGORIES = ['Work', 'Personal', 'Study', 'Health'];
  const PRIORITIES = ['High', 'Medium', 'Low'];
  const BOARD_STATUSES = ['todo', 'in_progress', 'completed'];
  const VIEW_TITLES = {
    all: 'All Tasks',
    today: 'Due Today',
    active: 'In Progress',
    completed: 'Completed Tasks',
    projects: 'Projects',
    reports: 'Completion Reports',
  };

  // Core state management array
  let tasks = [];
  let projects = [];
  let currentUser = null;
  let statusFilter = 'all';
  let categoryFilter = 'all';
  let quickFilter = 'none';
  let projectFilter = 'all';
  let reportPeriod = 'daily';
  let searchQuery = '';
  let viewMode = 'list';
  let editingTaskId = null;
  let drawerTaskId = null;
  let draggedTaskId = null;
  let toastTimer = null;

  // DOM Elements
  const htmlEl = document.documentElement;
  const dashboardLayout = document.getElementById('dashboard-layout');
  const workspaceEl = document.querySelector('.workspace');
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const sidebarCloseBtn = document.getElementById('sidebar-close');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeLabelEl = document.getElementById('theme-label');

  const viewTitleEl = document.getElementById('view-title');
  const todayDateLabelEl = document.getElementById('today-date-label');
  const viewNavItems = document.querySelectorAll('.nav-item[data-view]');
  const catNavItems = document.querySelectorAll('.nav-item[data-category]');

  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const categorySelect = document.getElementById('category-select');
  const prioritySelect = document.getElementById('priority-select');
  const dueDateInput = document.getElementById('due-date-input');
  const dueTimeInput = document.getElementById('due-time-input');
  const searchInput = document.getElementById('search-input');
  const taskListEl = document.getElementById('task-list');
  const boardViewEl = document.getElementById('board-view');
  const viewModeBtns = document.querySelectorAll('.view-btn[data-mode]');
  const boardColumns = document.querySelectorAll('.board-column[data-col-status]');
  const emptyStateEl = document.getElementById('empty-state');
  const emptyTitleEl = document.getElementById('empty-title');
  const emptySubtitleEl = document.getElementById('empty-subtitle');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');
  const dragHintEl = document.getElementById('drag-hint');
  const toastEl = document.getElementById('toast');

  const kpiSectionEl = document.getElementById('kpi-section');
  const bentoSectionEl = document.getElementById('bento-section');
  const viewBannerEl = document.getElementById('view-banner');
  const viewBannerIconEl = document.getElementById('view-banner-icon');
  const viewBannerTitleEl = document.getElementById('view-banner-title');
  const viewBannerSubEl = document.getElementById('view-banner-sub');
  const viewBannerBadgeEl = document.getElementById('view-banner-badge');
  const mainCardEl = document.querySelector('.main-card');

  // Reports Elements
  const reportsSectionEl = document.getElementById('reports-section');
  const reportTabs = document.querySelectorAll('.report-tab[data-period]');
  const reportRangeLabelEl = document.getElementById('report-range-label');
  const exportCsvBtn = document.getElementById('export-csv-btn');
  const exportPdfBtn = document.getElementById('export-pdf-btn');
  const repCompletedEl = document.getElementById('rep-completed');
  const repCompletedSubEl = document.getElementById('rep-completed-sub');
  const repRateEl = document.getElementById('rep-rate');
  const repRateSubEl = document.getElementById('rep-rate-sub');
  const repTopCatEl = document.getElementById('rep-top-cat');
  const repTopCatSubEl = document.getElementById('rep-top-cat-sub');
  const repHighDoneEl = document.getElementById('rep-high-done');
  const reportChartTitleEl = document.getElementById('report-chart-title');
  const reportChartCaptionEl = document.getElementById('report-chart-caption');
  const reportChartEl = document.getElementById('report-chart');
  const reportLogCountEl = document.getElementById('report-log-count');
  const reportLogListEl = document.getElementById('report-log-list');

  // Projects Elements
  const projectsSectionEl = document.getElementById('projects-section');
  const projectTabs = document.querySelectorAll('.project-tab[data-proj-filter]');
  const projCountAllEl = document.getElementById('proj-count-all');
  const projCountActiveEl = document.getElementById('proj-count-active');
  const projCountCompletedEl = document.getElementById('proj-count-completed');
  const projectsSummaryLabelEl = document.getElementById('projects-summary-label');
  const projectForm = document.getElementById('project-form');
  const projectTitleInput = document.getElementById('project-title-input');
  const projectCategorySelect = document.getElementById('project-category-select');
  const projectDueInput = document.getElementById('project-due-input');
  const projectsGridEl = document.getElementById('projects-grid');
  const projectsEmptyEl = document.getElementById('projects-empty');
  const navCountProjectsEl = document.getElementById('nav-count-projects');

  const kpiTotalEl = document.getElementById('kpi-total');
  const kpiActiveEl = document.getElementById('kpi-active');
  const kpiCompletedEl = document.getElementById('kpi-completed');
  const statsLabelEl = document.getElementById('stats-label');
  const statsPercentEl = document.getElementById('stats-percent');
  const progressFillEl = document.getElementById('progress-fill');
  const progressTrackEl = document.getElementById('progress-bar-track');

  const navCountAllEl = document.getElementById('nav-count-all');
  const navCountTodayEl = document.getElementById('nav-count-today');
  const navCountActiveEl = document.getElementById('nav-count-active');
  const navCountCompletedEl = document.getElementById('nav-count-completed');

  const ringFillEl = document.getElementById('ring-fill');
  const ringPercentEl = document.getElementById('ring-percent');
  const ringStatusEl = document.getElementById('ring-status');
  const focusOverdueEl = document.getElementById('focus-overdue');
  const focusHighEl = document.getElementById('focus-high');
  const catTotalLabelEl = document.getElementById('cat-total-label');

  // Drawer Elements
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const detailDrawer = document.getElementById('detail-drawer');
  const drawerCloseBtn = document.getElementById('drawer-close');
  const drawerDoneBtn = document.getElementById('drawer-done');
  const drawerDeleteBtn = document.getElementById('drawer-delete');
  const drawerTitleInput = document.getElementById('drawer-title');
  const drawerStatusSelect = document.getElementById('drawer-status');
  const drawerCategorySelect = document.getElementById('drawer-category');
  const drawerPrioritySelect = document.getElementById('drawer-priority');
  const drawerDueInput = document.getElementById('drawer-due');
  const drawerDueTimeInput = document.getElementById('drawer-due-time');
  const drawerNotesInput = document.getElementById('drawer-notes');
  const drawerSubtaskProgress = document.getElementById('drawer-subtask-progress');
  const subtaskForm = document.getElementById('subtask-form');
  const subtaskInput = document.getElementById('subtask-input');
  const subtaskListEl = document.getElementById('subtask-list');

  // Auth & Account Elements
  const authOverlay = document.getElementById('auth-overlay');
  const authTabs = document.querySelectorAll('.auth-tab[data-auth-tab]');
  const authErrorEl = document.getElementById('auth-error');
  const loginForm = document.getElementById('login-form');
  const loginEmailInput = document.getElementById('login-email');
  const loginPasswordInput = document.getElementById('login-password');
  const registerForm = document.getElementById('register-form');
  const regNameInput = document.getElementById('reg-name');
  const regEmailInput = document.getElementById('reg-email');
  const regPasswordInput = document.getElementById('reg-password');
  const forgotPwBtn = document.getElementById('forgot-pw-btn');
  const resetForm = document.getElementById('reset-form');
  const resetEmailInput = document.getElementById('reset-email');
  const resetNewPwInput = document.getElementById('reset-new-password');
  const resetConfirmPwInput = document.getElementById('reset-confirm-password');
  const backToLoginBtn = document.getElementById('back-to-login-btn');
  const guestBtn = document.getElementById('guest-btn');

  const userProfileBtn = document.getElementById('user-profile-btn');
  const userAvatarEl = document.getElementById('user-avatar');
  const userNameEl = document.getElementById('user-name');
  const userEmailEl = document.getElementById('user-email');
  const welcomeTitleEl = document.getElementById('welcome-title');
  const headerDateTextEl = document.getElementById('header-date-text');
  const notifBtn = document.getElementById('notif-btn');
  const notifBadgeEl = document.getElementById('notif-badge');
  const notifDropdownEl = document.getElementById('notif-dropdown');
  const notifSummaryEl = document.getElementById('notif-summary');
  const notifListEl = document.getElementById('notif-list');

  const accountModal = document.getElementById('account-modal');
  const accountCloseBtn = document.getElementById('account-close');
  const accountForm = document.getElementById('account-form');
  const modalAvatarEl = document.getElementById('modal-avatar');
  const modalUserNameEl = document.getElementById('modal-user-name');
  const modalUserEmailEl = document.getElementById('modal-user-email');
  const avatarUploadInput = document.getElementById('avatar-upload');
  const avatarActionsEl = document.getElementById('avatar-actions');
  const avatarRemoveBtn = document.getElementById('avatar-remove-btn');
  const accountErrorEl = document.getElementById('account-error');
  const accountFieldsEl = document.getElementById('account-fields');
  const accountNameInput = document.getElementById('account-name-input');
  const accountEmailInput = document.getElementById('account-email-input');
  const accountNewPwInput = document.getElementById('account-new-password');
  const accountConfirmPwInput = document.getElementById('account-confirm-password');
  const accountSaveBtn = document.getElementById('account-save-btn');
  const signoutBtn = document.getElementById('signout-btn');
  const deleteAccountBtn = document.getElementById('delete-account-btn');
  const deleteAccountConfirmEl = document.getElementById('delete-account-confirm');
  const cancelDeleteAccountBtn = document.getElementById('cancel-delete-account-btn');
  const confirmDeleteAccountBtn = document.getElementById('confirm-delete-account-btn');

  let pendingAvatar = null;

  // --- Theme ---
  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    themeLabelEl.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
  }

  function toggleTheme() {
    const current = htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  }

  // --- Mobile Sidebar ---
  function openSidebar() {
    sidebar.classList.add('open');
    sidebarBackdrop.classList.add('show');
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('show');
  }

  function initSidebarState() {
    if (localStorage.getItem(SIDEBAR_KEY) === 'collapsed') {
      dashboardLayout.classList.add('sidebar-collapsed');
    }
  }

  function toggleSidebar() {
    if (window.innerWidth <= 920) {
      if (sidebar.classList.contains('open')) {
        closeSidebar();
      } else {
        openSidebar();
      }
      return;
    }
    const collapsed = dashboardLayout.classList.toggle('sidebar-collapsed');
    localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'expanded');
  }

  // --- Toast ---
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2200);
  }

  // --- Persistence Helpers ---
  function getTaskStorageKey() {
    if (currentUser && !currentUser.isGuest) {
      return `${STORAGE_KEY}_${currentUser.id}`;
    }
    return STORAGE_KEY;
  }

  function saveToLocalStorage() {
    try {
      localStorage.setItem(getTaskStorageKey(), JSON.stringify(tasks));
    } catch (err) {
      console.error('Failed to save tasks to localStorage:', err);
    }
  }

  function loadFromLocalStorage() {
    try {
      const raw = localStorage.getItem(getTaskStorageKey());
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error('Failed to load tasks from localStorage:', err);
      return [];
    }
  }

  function getProjectsStorageKey() {
    if (currentUser && !currentUser.isGuest) {
      return `${PROJECTS_KEY}_${currentUser.id}`;
    }
    return PROJECTS_KEY;
  }

  function saveProjects() {
    try {
      localStorage.setItem(getProjectsStorageKey(), JSON.stringify(projects));
    } catch (err) {
      console.error('Failed to save projects:', err);
    }
  }

  function loadProjects() {
    try {
      const raw = localStorage.getItem(getProjectsStorageKey());
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  // --- Utilities ---
  function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatHeaderDate() {
    const now = new Date();
    todayDateLabelEl.textContent = now.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
    if (headerDateTextEl) {
      headerDateTextEl.textContent = now.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }

  function formatDueTimeLabel(timeStr) {
    if (!timeStr) return '';
    const [hh, mm] = timeStr.split(':').map(Number);
    if (Number.isNaN(hh) || Number.isNaN(mm)) return '';
    const d = new Date();
    d.setHours(hh, mm, 0, 0);
    return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }

  function formatDueDate(dateStr, timeStr = '') {
    if (!dateStr && !timeStr) return null;
    const today = getTodayISO();
    const effectiveDate = dateStr || today;
    const [y, m, d] = effectiveDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const formatted = dateObj.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    const timeSuffix = timeStr ? ` · ${formatDueTimeLabel(timeStr)}` : '';

    const targetMs = getDueTargetMs(dateStr, timeStr);
    const isPastNow = targetMs !== null && targetMs < Date.now();

    if (effectiveDate < today || (effectiveDate === today && timeStr && isPastNow)) {
      return { label: `Overdue · ${formatted}${timeSuffix}`, state: 'overdue' };
    }
    if (effectiveDate === today) {
      return { label: `Due Today${timeSuffix}`, state: 'today' };
    }
    return { label: `Due ${formatted}${timeSuffix}`, state: 'upcoming' };
  }

  // --- Deadline Countdown Helpers ---
  function getDueTargetMs(dateStr, timeStr = '') {
    if (!dateStr && !timeStr) return null;
    const effectiveDate = dateStr || getTodayISO();
    const [y, m, d] = effectiveDate.split('-').map(Number);
    if (!y || !m || !d) return null;

    if (timeStr) {
      const [hh, mm] = timeStr.split(':').map(Number);
      if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
        return new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
      }
    }
    return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
  }

  function formatDueCountdown(diffMs) {
    const absSec = Math.floor(Math.abs(diffMs) / 1000);
    const days = Math.floor(absSec / 86400);
    const hrs = Math.floor((absSec % 86400) / 3600);
    const mins = Math.floor((absSec % 3600) / 60);
    const secs = absSec % 60;

    let spanStr;
    if (days > 0) {
      spanStr = `${days}d ${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
    } else {
      spanStr = `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
    }
    return diffMs >= 0 ? `${spanStr} left` : `Overdue ${spanStr}`;
  }

  function computeCountdownDisplay(task) {
    if (task.completed) return null;
    const targetMs = getDueTargetMs(task.dueDate, task.dueTime);
    if (!targetMs) return null;

    const diff = targetMs - Date.now();
    return {
      text: formatDueCountdown(diff),
      isRunning: diff >= 0,
      isUrgent: diff >= 0 && diff <= 3600000 * 3,
      isExpired: diff < 0,
    };
  }

  function buildCountdownBadge(task) {
    const info = computeCountdownDisplay(task);
    if (!info) return null;

    const badge = document.createElement('span');
    badge.className = 'countdown-badge';
    badge.dataset.countdownTaskId = task.id;
    badge.title = 'Time remaining to complete this task';

    if (info.isRunning) badge.classList.add('is-running');
    if (info.isUrgent) badge.classList.add('is-urgent');
    if (info.isExpired) badge.classList.add('is-expired');

    const dot = document.createElement('span');
    dot.className = 'countdown-dot';
    dot.setAttribute('aria-hidden', 'true');

    const textEl = document.createElement('span');
    textEl.className = 'countdown-text';
    textEl.textContent = info.text;

    badge.append(dot, textEl);
    return badge;
  }

  function updateLiveCountdowns() {
    const badges = document.querySelectorAll('[data-countdown-task-id]');
    badges.forEach((badge) => {
      const task = tasks.find((t) => t.id === badge.dataset.countdownTaskId);
      if (!task) return;
      const info = computeCountdownDisplay(task);
      if (!info) return;

      const textEl = badge.querySelector('.countdown-text');
      if (textEl) textEl.textContent = info.text;

      badge.classList.toggle('is-running', info.isRunning);
      badge.classList.toggle('is-urgent', info.isUrgent);
      badge.classList.toggle('is-expired', info.isExpired);
    });
  }

  // --- CRUD Operations ---
  function createTask(title, category, priority, dueDate, dueTime) {
    const trimmed = title.trim();
    if (!trimmed) return;

    const resolvedDueDate = dueDate || (dueTime ? getTodayISO() : '');

    const newTask = {
      id: generateId(),
      title: trimmed,
      category: CATEGORIES.includes(category) ? category : 'Work',
      priority: PRIORITIES.includes(priority) ? priority : 'Medium',
      dueDate: resolvedDueDate,
      dueTime: dueTime || '',
      completed: false,
      status: 'todo',
      createdAt: Date.now(),
    };

    tasks.unshift(newTask);
    saveToLocalStorage();
    render();
    showToast('Task added');
  }

  function toggleTaskCompletion(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    task.completed = !task.completed;
    task.status = task.completed ? 'completed' : 'todo';
    task.completedAt = task.completed ? Date.now() : null;
    if (task.completed && task.countdownRunning) {
      task.countdownRemainingMs = getTaskTimerRemainingMs(task);
      task.countdownRunning = false;
      task.countdownEndAt = null;
    }
    saveToLocalStorage();
    render(task.completed ? id : null);
    showToast(task.completed ? 'Task completed' : 'Task reopened');
  }

  function getTaskBoardStatus(task) {
    if (task.completed) return 'completed';
    return task.status === 'in_progress' ? 'in_progress' : 'todo';
  }

  function moveTaskToStatus(id, newStatus) {
    const task = tasks.find((t) => t.id === id);
    if (!task || !BOARD_STATUSES.includes(newStatus)) return;

    task.status = newStatus;
    task.completed = newStatus === 'completed';
    task.completedAt = task.completed ? (task.completedAt || Date.now()) : null;
    if (task.completed && task.countdownRunning) {
      task.countdownRemainingMs = getTaskTimerRemainingMs(task);
      task.countdownRunning = false;
      task.countdownEndAt = null;
    }
    saveToLocalStorage();
    render(task.completed ? id : null);

    const labels = { todo: 'To Do', in_progress: 'In Progress', completed: 'Completed' };
    showToast(`Moved to ${labels[newStatus]}`);
  }

  function updateTask(id, updates) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const trimmedTitle = (updates.title ?? task.title).trim();
    if (!trimmedTitle) return;

    task.title = trimmedTitle;
    if (updates.category && CATEGORIES.includes(updates.category)) {
      task.category = updates.category;
    }
    if (updates.priority && PRIORITIES.includes(updates.priority)) {
      task.priority = updates.priority;
    }
    if (updates.dueDate !== undefined) {
      task.dueDate = updates.dueDate;
    }
    if (updates.dueTime !== undefined) {
      task.dueTime = updates.dueTime;
      if (task.dueTime && !task.dueDate) {
        task.dueDate = getTodayISO();
      }
    }

    editingTaskId = null;
    saveToLocalStorage();
    render();
    showToast('Task updated');
  }

  function cycleTaskPriority(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const order = ['Low', 'Medium', 'High'];
    const currentIdx = order.indexOf(task.priority);
    const nextPriority = order[(currentIdx + 1) % order.length];
    task.priority = nextPriority;
    saveToLocalStorage();
    render();
    showToast(`Priority set to ${nextPriority}`);
  }

  function selectView(viewName) {
    quickFilter = 'none';
    statusFilter = viewName;
    viewNavItems.forEach((el) => {
      el.classList.toggle('active', el.dataset.view === viewName);
    });
    if (statusFilter === 'today') {
      dueDateInput.value = getTodayISO();
    } else if (dueDateInput.value === getTodayISO()) {
      dueDateInput.value = '';
    }
    render();
  }

  function selectCategory(catName) {
    quickFilter = 'none';
    categoryFilter = catName;
    catNavItems.forEach((el) => {
      el.classList.toggle('active', el.dataset.category === catName);
    });
    if (categoryFilter !== 'all') {
      categorySelect.value = categoryFilter;
    }
    render();
  }

  function deleteTask(id, listItemEl) {
    const remove = () => {
      tasks = tasks.filter((t) => t.id !== id);
      if (editingTaskId === id) editingTaskId = null;
      saveToLocalStorage();
      render();
      showToast('Task deleted');
    };

    if (listItemEl) {
      listItemEl.classList.add('removing');
      setTimeout(remove, 210);
    } else {
      remove();
    }
  }

  function clearCompletedTasks() {
    const completedCount = tasks.filter((t) => t.completed).length;
    if (completedCount === 0) return;

    tasks = tasks.filter((t) => !t.completed);
    saveToLocalStorage();
    render();
    showToast(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}`);
  }

  // --- Filtering ---
  function getFilteredTasks() {
    const query = searchQuery.trim().toLowerCase();
    const today = getTodayISO();

    return tasks.filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (statusFilter === 'today' && (task.dueDate !== today || task.completed)) return false;
      if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
      if (quickFilter === 'overdue' && (task.completed || !task.dueDate || task.dueDate >= today)) return false;
      if (quickFilter === 'high' && (task.completed || task.priority !== 'High')) return false;
      if (query && !task.title.toLowerCase().includes(query)) return false;
      return true;
    });
  }

  // --- Rendering ---
  function updateStats() {
    const today = getTodayISO();
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const dueToday = tasks.filter((t) => t.dueDate === today && !t.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    kpiTotalEl.textContent = total;
    kpiActiveEl.textContent = active;
    kpiCompletedEl.textContent = completed;

    navCountAllEl.textContent = total;
    navCountTodayEl.textContent = dueToday;
    navCountActiveEl.textContent = active;
    navCountCompletedEl.textContent = completed;

    CATEGORIES.forEach((cat) => {
      const catCount = tasks.filter((t) => t.category === cat).length;
      const el = document.getElementById(`nav-cat-${cat}`);
      if (el) el.textContent = catCount;

      const barEl = document.getElementById(`bar-${cat}`);
      const barCountEl = document.getElementById(`bar-count-${cat}`);
      if (barEl) {
        const share = total === 0 ? 0 : Math.round((catCount / total) * 100);
        barEl.style.width = `${share}%`;
      }
      if (barCountEl) barCountEl.textContent = catCount;
    });

    const overdueCount = tasks.filter((t) => !t.completed && t.dueDate && t.dueDate < today).length;
    const highPriorityCount = tasks.filter((t) => !t.completed && t.priority === 'High').length;

    const ringCircumference = 226.2;
    ringFillEl.style.strokeDashoffset = String(ringCircumference - (ringCircumference * percent) / 100);
    ringPercentEl.textContent = `${percent}%`;
    focusOverdueEl.textContent = `${overdueCount} Overdue`;
    focusHighEl.textContent = `${highPriorityCount} High Priority`;
    catTotalLabelEl.textContent = `${total} task${total === 1 ? '' : 's'}`;

    if (total === 0) {
      ringStatusEl.textContent = 'Add tasks to get started';
    } else if (percent === 100) {
      ringStatusEl.textContent = 'All caught up! Great work';
    } else if (percent >= 60) {
      ringStatusEl.textContent = 'Strong momentum today';
    } else {
      ringStatusEl.textContent = `${active} task${active === 1 ? '' : 's'} remaining`;
    }

    statsLabelEl.textContent = `${completed} of ${total} done`;
    statsPercentEl.textContent = `${percent}%`;
    progressFillEl.style.width = `${percent}%`;
    progressTrackEl.setAttribute('aria-valuenow', String(percent));

    clearCompletedBtn.disabled = completed === 0;

    const baseTitle = VIEW_TITLES[statusFilter] || 'All Tasks';
    viewTitleEl.textContent = categoryFilter === 'all' ? baseTitle : `${baseTitle} · ${categoryFilter}`;
    renderNotifications();
  }

  function renderNotifications() {
    if (!notifListEl || !notifBadgeEl || !notifSummaryEl) return;
    const today = getTodayISO();
    const overdueTasks = tasks.filter((t) => !t.completed && t.dueDate && t.dueDate < today);
    const todayTasks = tasks.filter((t) => !t.completed && t.dueDate === today);
    const alerts = [
      ...overdueTasks.map((t) => ({ task: t, kind: 'overdue', sub: `Overdue · ${t.dueDate}` })),
      ...todayTasks.map((t) => ({ task: t, kind: 'today', sub: 'Due Today' })),
    ];

    notifBadgeEl.textContent = alerts.length;
    notifBadgeEl.classList.toggle('hidden', alerts.length === 0);
    notifSummaryEl.textContent = `${alerts.length} alert${alerts.length === 1 ? '' : 's'}`;

    notifListEl.innerHTML = '';
    if (alerts.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'notif-empty';
      empty.textContent = "You're all caught up! No urgent deadlines.";
      notifListEl.appendChild(empty);
      return;
    }

    alerts.forEach(({ task, kind, sub }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'notif-item';
      btn.innerHTML = `
        <span class="notif-dot ${kind}"></span>
        <span>
          <span class="notif-item-title"></span>
          <span class="notif-item-sub">${sub} · ${task.category}</span>
        </span>
      `;
      btn.querySelector('.notif-item-title').textContent = task.title;
      btn.addEventListener('click', () => {
        notifDropdownEl.classList.add('hidden');
        notifBtn.setAttribute('aria-expanded', 'false');
        openDrawer(task.id);
      });
      notifListEl.appendChild(btn);
    });
  }

  function createTaskElement(task, justCompletedId) {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
    li.draggable = editingTaskId !== task.id;

    if (task.completed) li.classList.add('completed');
    if (task.id === justCompletedId) li.classList.add('just-completed');

    if (editingTaskId === task.id) {
      li.appendChild(buildEditForm(task));
      return li;
    }

    const dragHandle = document.createElement('span');
    dragHandle.className = 'drag-handle';
    dragHandle.title = 'Drag to reorder';
    dragHandle.setAttribute('aria-hidden', 'true');
    dragHandle.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="9" cy="6" r="1.7" />
        <circle cx="15" cy="6" r="1.7" />
        <circle cx="9" cy="12" r="1.7" />
        <circle cx="15" cy="12" r="1.7" />
        <circle cx="9" cy="18" r="1.7" />
        <circle cx="15" cy="18" r="1.7" />
      </svg>
    `;

    const checkboxWrap = document.createElement('div');
    checkboxWrap.className = 'task-checkbox-wrap';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'active' : 'completed'}`);
    checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));

    const checkboxVisual = document.createElement('div');
    checkboxVisual.className = 'checkbox-visual';
    checkboxVisual.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    `;

    checkboxWrap.append(checkbox, checkboxVisual);

    const content = document.createElement('div');
    content.className = 'task-content';

    const titleEl = document.createElement('div');
    titleEl.className = 'task-title';
    titleEl.textContent = task.title;
    titleEl.title = 'Click to view details & subtasks';
    titleEl.addEventListener('click', () => openDrawer(task.id));

    const metaEl = document.createElement('div');
    metaEl.className = 'task-meta';

    const catPill = document.createElement('span');
    catPill.className = `category-pill cat-${task.category}`;
    catPill.textContent = task.category;
    catPill.title = `Filter by ${task.category}`;
    catPill.addEventListener('click', (e) => {
      e.stopPropagation();
      selectView('all');
      selectCategory(task.category);
    });
    metaEl.appendChild(catPill);

    const priority = PRIORITIES.includes(task.priority) ? task.priority : 'Medium';
    const prioPill = document.createElement('span');
    prioPill.className = `priority-pill prio-${priority}`;
    prioPill.title = 'Click to change priority';
    const prioDot = document.createElement('span');
    prioDot.className = 'priority-dot';
    const prioText = document.createElement('span');
    prioText.textContent = priority;
    prioPill.append(prioDot, prioText);
    prioPill.addEventListener('click', (e) => {
      e.stopPropagation();
      cycleTaskPriority(task.id);
    });
    metaEl.appendChild(prioPill);

    const dueInfo = formatDueDate(task.dueDate, task.dueTime);
    if (dueInfo) {
      const dueBadge = document.createElement('span');
      dueBadge.className = `due-badge ${task.completed ? '' : dueInfo.state}`.trim();
      dueBadge.innerHTML = `
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      `;
      const dueText = document.createElement('span');
      dueText.textContent = dueInfo.label;
      dueBadge.appendChild(dueText);
      metaEl.appendChild(dueBadge);
    }

    const countdownBadge = buildCountdownBadge(task);
    if (countdownBadge) {
      metaEl.appendChild(countdownBadge);
    }

    if (Array.isArray(task.subtasks) && task.subtasks.length > 0) {
      const doneSubs = task.subtasks.filter((s) => s.done).length;
      const subPill = document.createElement('span');
      subPill.className = 'subtask-pill';
      subPill.textContent = `${doneSubs}/${task.subtasks.length} subtasks`;
      metaEl.appendChild(subPill);
    }

    content.append(titleEl, metaEl);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn';
    editBtn.title = 'Edit task';
    editBtn.setAttribute('aria-label', `Edit "${task.title}"`);
    editBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    `;
    editBtn.addEventListener('click', () => {
      editingTaskId = task.id;
      render();
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'icon-btn delete';
    deleteBtn.title = 'Delete task';
    deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
    deleteBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      </svg>
    `;
    deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

    actions.append(editBtn, deleteBtn);
    li.append(dragHandle, checkboxWrap, content, actions);

    attachDragEvents(li, task.id);
    return li;
  }

  function buildEditForm(task) {
    const form = document.createElement('form');
    form.className = 'edit-form';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.className = 'edit-input';
    titleInput.value = task.title;
    titleInput.maxLength = 140;
    titleInput.required = true;

    const row = document.createElement('div');
    row.className = 'edit-row';

    const fields = document.createElement('div');
    fields.className = 'edit-fields';

    const catSelect = document.createElement('select');
    catSelect.className = 'select-control';
    CATEGORIES.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      if (cat === task.category) opt.selected = true;
      catSelect.appendChild(opt);
    });

    const prioSelect = document.createElement('select');
    prioSelect.className = 'select-control';
    const currentPrio = PRIORITIES.includes(task.priority) ? task.priority : 'Medium';
    PRIORITIES.forEach((prio) => {
      const opt = document.createElement('option');
      opt.value = prio;
      opt.textContent = prio;
      if (prio === currentPrio) opt.selected = true;
      prioSelect.appendChild(opt);
    });

    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.className = 'date-control';
    dateInput.value = task.dueDate || '';

    const timeInput = document.createElement('input');
    timeInput.type = 'time';
    timeInput.className = 'date-control';
    timeInput.value = task.dueTime || '';

    fields.append(catSelect, prioSelect, dateInput, timeInput);

    const buttons = document.createElement('div');
    buttons.className = 'edit-buttons';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn-cancel';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => {
      editingTaskId = null;
      render();
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'btn-save';
    saveBtn.textContent = 'Save';

    buttons.append(cancelBtn, saveBtn);
    row.append(fields, buttons);
    form.append(titleInput, row);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      updateTask(task.id, {
        title: titleInput.value,
        category: catSelect.value,
        priority: prioSelect.value,
        dueDate: dateInput.value,
        dueTime: timeInput.value,
      });
    });

    requestAnimationFrame(() => titleInput.focus());
    return form;
  }

  // --- Drag & Drop Reordering ---
  function attachDragEvents(li, taskId) {
    li.addEventListener('dragstart', (e) => {
      draggedTaskId = taskId;
      li.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', taskId);
    });

    li.addEventListener('dragend', () => {
      draggedTaskId = null;
      li.classList.remove('dragging');
      document.querySelectorAll('.task-item.drag-over').forEach((el) => {
        el.classList.remove('drag-over');
      });
    });

    li.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (!draggedTaskId || draggedTaskId === taskId) return;
      e.dataTransfer.dropEffect = 'move';
      li.classList.add('drag-over');
    });

    li.addEventListener('dragleave', () => {
      li.classList.remove('drag-over');
    });

    li.addEventListener('drop', (e) => {
      e.preventDefault();
      li.classList.remove('drag-over');
      if (!draggedTaskId || draggedTaskId === taskId) return;

      const fromIdx = tasks.findIndex((t) => t.id === draggedTaskId);
      const toIdx = tasks.findIndex((t) => t.id === taskId);
      if (fromIdx === -1 || toIdx === -1) return;

      const [moved] = tasks.splice(fromIdx, 1);
      tasks.splice(toIdx, 0, moved);
      saveToLocalStorage();
      render();
    });
  }

  function createBoardCardElement(task) {
    const card = document.createElement('div');
    card.className = 'board-card';
    card.dataset.id = task.id;
    card.draggable = true;
    if (task.completed) card.classList.add('completed');

    const top = document.createElement('div');
    top.className = 'board-card-top';

    const titleEl = document.createElement('div');
    titleEl.className = 'board-card-title';
    titleEl.textContent = task.title;
    titleEl.title = 'Click to view details & subtasks';
    titleEl.addEventListener('click', () => openDrawer(task.id));

    const actions = document.createElement('div');
    actions.className = 'board-card-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn';
    editBtn.title = 'Edit task';
    editBtn.setAttribute('aria-label', `Edit "${task.title}"`);
    editBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    `;
    editBtn.addEventListener('click', () => {
      setViewMode('list');
      editingTaskId = task.id;
      render();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn delete';
    delBtn.title = 'Delete task';
    delBtn.setAttribute('aria-label', `Delete "${task.title}"`);
    delBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      </svg>
    `;
    delBtn.addEventListener('click', () => deleteTask(task.id));

    actions.append(editBtn, delBtn);
    top.append(titleEl, actions);

    const meta = document.createElement('div');
    meta.className = 'board-card-meta';

    const catPill = document.createElement('span');
    catPill.className = `category-pill cat-${task.category}`;
    catPill.textContent = task.category;
    catPill.title = `Filter by ${task.category}`;
    catPill.addEventListener('click', (e) => {
      e.stopPropagation();
      selectView('all');
      selectCategory(task.category);
    });
    meta.appendChild(catPill);

    const priority = PRIORITIES.includes(task.priority) ? task.priority : 'Medium';
    const prioPill = document.createElement('span');
    prioPill.className = `priority-pill prio-${priority}`;
    prioPill.title = 'Click to change priority';
    const prioDot = document.createElement('span');
    prioDot.className = 'priority-dot';
    const prioText = document.createElement('span');
    prioText.textContent = priority;
    prioPill.append(prioDot, prioText);
    prioPill.addEventListener('click', (e) => {
      e.stopPropagation();
      cycleTaskPriority(task.id);
    });
    meta.appendChild(prioPill);

    const dueInfo = formatDueDate(task.dueDate, task.dueTime);
    if (dueInfo) {
      const dueBadge = document.createElement('span');
      dueBadge.className = `due-badge ${task.completed ? '' : dueInfo.state}`.trim();
      dueBadge.textContent = dueInfo.label;
      meta.appendChild(dueBadge);
    }

    const countdownBadge = buildCountdownBadge(task);
    if (countdownBadge) {
      meta.appendChild(countdownBadge);
    }

    if (Array.isArray(task.subtasks) && task.subtasks.length > 0) {
      const doneSubs = task.subtasks.filter((s) => s.done).length;
      const subPill = document.createElement('span');
      subPill.className = 'subtask-pill';
      subPill.textContent = `${doneSubs}/${task.subtasks.length} subtasks`;
      meta.appendChild(subPill);
    }

    card.append(top, meta);

    card.addEventListener('dragstart', (e) => {
      draggedTaskId = task.id;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', task.id);
    });

    card.addEventListener('dragend', () => {
      draggedTaskId = null;
      card.classList.remove('dragging');
      boardColumns.forEach((col) => col.classList.remove('col-drag-over'));
    });

    return card;
  }

  function renderBoardView(filtered) {
    BOARD_STATUSES.forEach((status) => {
      const listEl = document.getElementById(`board-list-${status}`);
      const countEl = document.getElementById(`board-count-${status}`);
      const colTasks = filtered.filter((t) => getTaskBoardStatus(t) === status);

      if (countEl) countEl.textContent = colTasks.length;
      if (!listEl) return;

      listEl.innerHTML = '';
      if (colTasks.length === 0) {
        const emptyCol = document.createElement('div');
        emptyCol.className = 'board-empty-col';
        emptyCol.textContent = 'Drop tasks here';
        listEl.appendChild(emptyCol);
      } else {
        const frag = document.createDocumentFragment();
        colTasks.forEach((task) => frag.appendChild(createBoardCardElement(task)));
        listEl.appendChild(frag);
      }
    });
  }

  function setViewMode(mode) {
    viewMode = mode === 'board' ? 'board' : 'list';
    localStorage.setItem(VIEW_MODE_KEY, viewMode);
    viewModeBtns.forEach((btn) => {
      const active = btn.dataset.mode === viewMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  const CATEGORY_META = {
    Work: {
      title: 'Work Workspace',
      sub: 'Projects, meetings, and professional deliverables.',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>`,
    },
    Personal: {
      title: 'Personal Life',
      sub: 'Errands, home goals, and everyday reminders.',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>`,
    },
    Study: {
      title: 'Study & Learning',
      sub: 'Courses, reading lists, and skill-building goals.',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>`,
    },
    Health: {
      title: 'Health & Wellness',
      sub: 'Workouts, habits, and self-care routines.',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>`,
    },
  };

  // --- Reports (Daily / Weekly / Monthly) ---
  function getCompletionTimestamp(task) {
    return task.completedAt || task.createdAt || Date.now();
  }

  function getPeriodWindow(period) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    if (period === 'daily') {
      return {
        start: startOfToday,
        end: startOfToday + 86400000,
        label: now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
        sub: 'completed today',
      };
    }

    if (period === 'weekly') {
      const start = startOfToday - 6 * 86400000;
      const startDate = new Date(start);
      return {
        start,
        end: startOfToday + 86400000,
        label: `${startDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
        sub: 'last 7 days',
      };
    }

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();
    return {
      start: startOfMonth,
      end: endOfMonth,
      label: now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
      sub: 'this month',
    };
  }

  function getReportData(period) {
    const win = getPeriodWindow(period);
    const completedInPeriod = tasks.filter((t) => {
      if (!t.completed) return false;
      const ts = getCompletionTimestamp(t);
      return ts >= win.start && ts < win.end;
    });

    const createdInPeriod = tasks.filter((t) => {
      const ts = t.createdAt || Date.now();
      return ts >= win.start && ts < win.end;
    });

    const denom = Math.max(createdInPeriod.length, completedInPeriod.length);
    const rate = denom === 0 ? 0 : Math.round((completedInPeriod.length / denom) * 100);
    const highDone = completedInPeriod.filter((t) => t.priority === 'High').length;

    const catCounts = {};
    CATEGORIES.forEach((c) => { catCounts[c] = 0; });
    completedInPeriod.forEach((t) => {
      if (catCounts[t.category] !== undefined) catCounts[t.category] += 1;
    });

    let topCat = '—';
    let topCatCount = 0;
    Object.entries(catCounts).forEach(([cat, count]) => {
      if (count > topCatCount) {
        topCat = cat;
        topCatCount = count;
      }
    });

    // Build multi-category chart buckets (4 lines: Work, Personal, Study, Health)
    const CATEGORY_COLORS = {
      Work: '#3b82f6',
      Personal: '#8b5cf6',
      Study: '#f59e0b',
      Health: '#10b981',
    };

    const countByCategoryInRange = (startTs, endTs) => {
      const counts = {};
      CATEGORIES.forEach((cat) => {
        counts[cat] = completedInPeriod.filter((t) => {
          if (t.category !== cat) return false;
          const ts = getCompletionTimestamp(t);
          return ts >= startTs && ts < endTs;
        }).length;
      });
      return counts;
    };

    let buckets = [];
    if (period === 'daily') {
      reportChartTitleEl.textContent = "Today's Completions by Category";
      reportChartCaptionEl.textContent = `${completedInPeriod.length} completed today`;
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const blocks = [
        { label: 'Night (0-6h)', startH: 0, endH: 6 },
        { label: 'Morning (6-12h)', startH: 6, endH: 12 },
        { label: 'Afternoon (12-18h)', startH: 12, endH: 18 },
        { label: 'Evening (18-24h)', startH: 18, endH: 24 },
      ];
      buckets = blocks.map((blk) => ({
        label: blk.label,
        counts: countByCategoryInRange(
          startOfToday + blk.startH * 3600000,
          startOfToday + blk.endH * 3600000
        ),
      }));
    } else if (period === 'weekly') {
      reportChartTitleEl.textContent = '7-Day Trend by Category';
      reportChartCaptionEl.textContent = `${completedInPeriod.length} completed this week`;
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      for (let i = 6; i >= 0; i -= 1) {
        const dayStart = startOfToday - i * 86400000;
        const dayEnd = dayStart + 86400000;
        const dayLabel = new Date(dayStart).toLocaleDateString(undefined, { weekday: 'short' });
        buckets.push({
          label: dayLabel,
          counts: countByCategoryInRange(dayStart, dayEnd),
        });
      }
    } else {
      reportChartTitleEl.textContent = 'Monthly Trend by Category';
      reportChartCaptionEl.textContent = `${completedInPeriod.length} completed this month`;
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      for (let w = 0; w < 5; w += 1) {
        const startDay = w * 7 + 1;
        if (startDay > daysInMonth) break;
        const endDay = Math.min(startDay + 6, daysInMonth);
        const wStart = new Date(year, month, startDay).getTime();
        const wEnd = new Date(year, month, endDay + 1).getTime();
        buckets.push({
          label: `W${w + 1} (${startDay}-${endDay})`,
          counts: countByCategoryInRange(wStart, wEnd),
        });
      }
    }

    return {
      win,
      completedInPeriod,
      rate,
      highDone,
      topCat,
      topCatCount,
      buckets,
      CATEGORY_COLORS,
    };
  }

  function renderReports() {
    const data = getReportData(reportPeriod);
    reportRangeLabelEl.textContent = data.win.label;
    repCompletedEl.textContent = data.completedInPeriod.length;
    repCompletedSubEl.textContent = data.win.sub;
    repRateEl.textContent = `${data.rate}%`;
    repRateSubEl.textContent = data.win.sub;
    repTopCatEl.textContent = data.topCat;
    repTopCatSubEl.textContent = data.topCatCount > 0 ? `${data.topCatCount} completed` : 'no completions yet';
    repHighDoneEl.textContent = data.highDone;

    // Render 4-Lane Colored Category Sparkline Chart (square-root global scaling so 1 < 4 is clear without flattening to 0)
    const buckets = data.buckets;
    const allValues = buckets.flatMap((b) => CATEGORIES.map((c) => b.counts[c] || 0));
    const maxVal = Math.max(1, ...allValues);

    const svgW = 420;
    const svgH = 44;
    const padX = 12;
    const padTop = 10;
    const padBot = 6;
    const plotW = svgW - padX * 2;
    const plotH = svgH - padTop - padBot;

    const getX = (i) => (buckets.length === 1 ? padX + plotW / 2 : padX + (i / (buckets.length - 1)) * plotW);
    const getRatio = (val) => (val <= 0 ? 0 : Math.max(0.22, Math.sqrt(val) / Math.sqrt(maxVal)));

    const buildSmoothPath = (pts) => {
      if (pts.length === 0) return '';
      if (pts.length === 1) return `M ${pts[0].x},${pts[0].y}`;
      let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i += 1) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = ((p0.x + p1.x) / 2).toFixed(1);
        d += ` C ${cx},${p0.y.toFixed(1)} ${cx},${p1.y.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
      }
      return d;
    };

    const lanesHtml = CATEGORIES.map((cat) => {
      const color = data.CATEGORY_COLORS[cat];
      const pts = buckets.map((b, i) => {
        const val = b.counts[cat] || 0;
        return {
          x: getX(i),
          y: padTop + plotH - getRatio(val) * plotH,
          val,
          label: b.label,
        };
      });
      const totalCat = pts.reduce((sum, p) => sum + p.val, 0);
      const lineD = buildSmoothPath(pts);
      const baseY = (padTop + plotH).toFixed(1);
      const areaD = pts.length > 0
        ? `${lineD} L ${pts[pts.length - 1].x.toFixed(1)},${baseY} L ${pts[0].x.toFixed(1)},${baseY} Z`
        : '';

      const dots = pts.map((pt) => `
        <g class="spline-node">
          <title>${cat} (${pt.label}): ${pt.val} completed</title>
          <circle class="spline-dot-halo" cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="6" style="fill: ${color}" />
          <circle class="spline-dot" cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="3.5" style="stroke: ${color}" />
        </g>
      `).join('');

      const gradId = `lane-grad-${cat}`;
      return `
        <div class="category-lane">
          <div class="lane-meta">
            <span class="lane-name"><span class="cat-dot dot-${cat}"></span>${cat}</span>
            <span class="lane-total">${totalCat}</span>
          </div>
          <svg class="lane-svg" viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="none" role="img" aria-label="${cat} completion trend">
            <defs>
              <linearGradient id="${gradId}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="${color}" stop-opacity="0.28" />
                <stop offset="100%" stop-color="${color}" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            <line class="spline-grid" x1="${padX}" y1="${baseY}" x2="${svgW - padX}" y2="${baseY}" />
            ${areaD ? `<path d="${areaD}" fill="url(#${gradId})" />` : ''}
            ${lineD ? `<path class="spline-line" d="${lineD}" style="stroke: ${color}; stroke-width: 2.4;" />` : ''}
            ${dots}
          </svg>
        </div>
      `;
    }).join('');

    const xAxisHtml = `
      <div class="lane-x-axis">
        <span></span>
        <div class="lane-x-labels">
          ${buckets.map((b) => `<span>${b.label}</span>`).join('')}
        </div>
      </div>
    `;

    reportChartEl.innerHTML = `<div class="category-lanes">${lanesHtml}</div>${xAxisHtml}`;

    // Render completed tasks log
    const sorted = [...data.completedInPeriod].sort(
      (a, b) => getCompletionTimestamp(b) - getCompletionTimestamp(a)
    );
    reportLogCountEl.textContent = `${sorted.length} item${sorted.length === 1 ? '' : 's'}`;
    reportLogListEl.innerHTML = '';

    if (sorted.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'report-empty';
      empty.textContent = `No tasks completed for this ${reportPeriod} period yet.`;
      reportLogListEl.appendChild(empty);
      return;
    }

    sorted.forEach((task) => {
      const item = document.createElement('div');
      item.className = 'report-log-item';

      const title = document.createElement('span');
      title.className = 'report-log-title';
      title.textContent = task.title;

      const meta = document.createElement('div');
      meta.className = 'report-log-meta';

      const cat = document.createElement('span');
      cat.className = `category-pill cat-${task.category}`;
      cat.textContent = task.category;

      const dateSpan = document.createElement('span');
      dateSpan.className = 'report-log-date';
      dateSpan.textContent = new Date(getCompletionTimestamp(task)).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });

      meta.append(cat, dateSpan);
      item.append(title, meta);
      reportLogListEl.appendChild(item);
    });
  }

  function exportReportsCsv() {
    const data = getReportData(reportPeriod);
    if (data.completedInPeriod.length === 0) {
      showToast('No completed tasks in this period to export');
      return;
    }

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = [['Title', 'Category', 'Priority', 'Due Date', 'Completed Date']];
    data.completedInPeriod.forEach((t) => {
      rows.push([
        t.title,
        t.category,
        t.priority || 'Medium',
        t.dueDate || '',
        new Date(getCompletionTimestamp(t)).toISOString().slice(0, 10),
      ]);
    });

    const csv = rows.map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `task-master-${reportPeriod}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${reportPeriod} report CSV`);
  }

  // --- Projects Management ---
  function createProject(title, category, dueDate) {
    const trimmed = title.trim();
    if (!trimmed) return;
    projects.unshift({
      id: generateId(),
      title: trimmed,
      category: CATEGORIES.includes(category) ? category : 'Work',
      dueDate: dueDate || '',
      completed: false,
      milestones: [],
      createdAt: Date.now(),
    });
    saveProjects();
    renderProjects();
    showToast('Project created');
  }

  function toggleProjectComplete(projectId) {
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;
    proj.completed = !proj.completed;
    saveProjects();
    renderProjects();
    showToast(proj.completed ? 'Project marked as completed!' : 'Project reopened');
  }

  function deleteProject(projectId) {
    projects = projects.filter((p) => p.id !== projectId);
    saveProjects();
    renderProjects();
    showToast('Project deleted');
  }

  function renderProjects() {
    const total = projects.length;
    const done = projects.filter((p) => p.completed).length;
    const active = total - done;

    if (navCountProjectsEl) navCountProjectsEl.textContent = total;
    if (projCountAllEl) projCountAllEl.textContent = total;
    if (projCountActiveEl) projCountActiveEl.textContent = active;
    if (projCountCompletedEl) projCountCompletedEl.textContent = done;
    if (projectsSummaryLabelEl) projectsSummaryLabelEl.textContent = `${done} of ${total} projects completed`;

    if (!projectsGridEl || !projectsEmptyEl) return;

    const query = searchQuery.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      if (projectFilter === 'active' && p.completed) return false;
      if (projectFilter === 'completed' && !p.completed) return false;
      if (query && !p.title.toLowerCase().includes(query)) return false;
      return true;
    });

    projectsGridEl.innerHTML = '';
    if (filtered.length === 0) {
      projectsEmptyEl.classList.remove('hidden');
      return;
    }

    projectsEmptyEl.classList.add('hidden');
    filtered.forEach((proj) => {
      const card = document.createElement('article');
      card.className = `project-card${proj.completed ? ' completed' : ''}`;

      const ms = Array.isArray(proj.milestones) ? proj.milestones : [];
      const msDone = ms.filter((m) => m.done).length;
      const pct = proj.completed ? 100 : (ms.length === 0 ? 0 : Math.round((msDone / ms.length) * 100));

      const dueInfo = formatDueDate(proj.dueDate);
      const dueHtml = dueInfo
        ? `<span class="due-badge ${proj.completed ? '' : dueInfo.state}">${dueInfo.label}</span>`
        : '';

      card.innerHTML = `
        <div class="project-card-head">
          <h3 class="project-card-title"></h3>
          <span class="project-status-pill">${proj.completed ? 'Completed' : 'In Progress'}</span>
        </div>
        <div class="project-card-meta">
          <span class="category-pill cat-${proj.category}">${proj.category}</span>
          ${dueHtml}
        </div>
        <div class="project-progress-wrap">
          <div class="project-progress-head">
            <span>${ms.length > 0 ? `${msDone}/${ms.length} milestones` : 'No milestones yet'}</span>
            <span>${pct}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
        </div>
        <div class="project-milestones">
          <form class="milestone-form" autocomplete="off">
            <input type="text" class="milestone-input" placeholder="Add milestone..." maxlength="80" />
            <button type="submit" class="btn-save">Add</button>
          </form>
          <ul class="milestone-list"></ul>
        </div>
        <div class="project-card-footer">
          <button type="button" class="icon-btn delete" title="Delete project" aria-label="Delete project">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            </svg>
          </button>
          <button type="button" class="btn-complete-project">
            ${proj.completed ? 'Reopen Project' : 'Complete Project'}
          </button>
        </div>
      `;

      card.querySelector('.project-card-title').textContent = proj.title;

      const msForm = card.querySelector('.milestone-form');
      const msInput = card.querySelector('.milestone-input');
      const msList = card.querySelector('.milestone-list');

      ms.forEach((m) => {
        const li = document.createElement('li');
        li.className = `milestone-item${m.done ? ' done' : ''}`;
        const label = document.createElement('label');
        label.className = 'milestone-label';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = m.done;
        cb.addEventListener('change', () => {
          m.done = cb.checked;
          if (ms.length > 0 && ms.every((item) => item.done)) {
            proj.completed = true;
            showToast('All milestones done — Project completed!');
          }
          saveProjects();
          renderProjects();
        });
        const span = document.createElement('span');
        span.textContent = m.title;
        label.append(cb, span);

        const delMs = document.createElement('button');
        delMs.type = 'button';
        delMs.className = 'icon-btn delete';
        delMs.innerHTML = '×';
        delMs.addEventListener('click', () => {
          proj.milestones = proj.milestones.filter((item) => item.id !== m.id);
          saveProjects();
          renderProjects();
        });

        li.append(label, delMs);
        msList.appendChild(li);
      });

      msForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = msInput.value.trim();
        if (!text) return;
        if (!Array.isArray(proj.milestones)) proj.milestones = [];
        proj.milestones.push({ id: generateId(), title: text, done: false });
        saveProjects();
        renderProjects();
      });

      card.querySelector('.btn-complete-project').addEventListener('click', () => toggleProjectComplete(proj.id));
      card.querySelector('.project-card-footer .delete').addEventListener('click', () => deleteProject(proj.id));

      projectsGridEl.appendChild(card);
    });
  }

  function updateViewChrome() {
    const today = getTodayISO();
    const isReportsView = statusFilter === 'reports';
    const isProjectsView = statusFilter === 'projects';
    const isSpecialView = isReportsView || isProjectsView;
    const isOverview = statusFilter === 'all' && categoryFilter === 'all';
    const isCompletedView = statusFilter === 'completed';

    if (workspaceEl) {
      workspaceEl.dataset.activeView =
        statusFilter === 'all' && categoryFilter !== 'all' ? 'category' : statusFilter;
      workspaceEl.dataset.activeCategory = categoryFilter;
    }

    if (reportsSectionEl) reportsSectionEl.classList.toggle('hidden', !isReportsView);
    if (projectsSectionEl) projectsSectionEl.classList.toggle('hidden', !isProjectsView);
    if (mainCardEl) mainCardEl.classList.toggle('hidden', isSpecialView);

    kpiSectionEl.classList.toggle('hidden', !isOverview || isSpecialView);
    bentoSectionEl.classList.toggle('hidden', !isOverview || isSpecialView);
    taskForm.classList.toggle('hidden', isCompletedView || isSpecialView);

    if (isOverview || isSpecialView) {
      viewBannerEl.classList.add('hidden');
      return;
    }

    if (statusFilter === 'all' && categoryFilter !== 'all') {
      const catTasks = tasks.filter((t) => t.category === categoryFilter);
      const catDone = catTasks.filter((t) => t.completed).length;
      const meta = CATEGORY_META[categoryFilter];
      viewBannerEl.className = `view-banner view-banner--${categoryFilter}`;
      viewBannerIconEl.innerHTML = meta ? meta.icon : '';
      viewBannerTitleEl.textContent = meta ? meta.title : categoryFilter;
      viewBannerSubEl.textContent = meta ? meta.sub : '';
      viewBannerBadgeEl.textContent = `${catDone}/${catTasks.length} completed`;
      return;
    }

    viewBannerEl.className = `view-banner view-banner--${statusFilter}`;

    if (statusFilter === 'today') {
      const dueTodayCount = tasks.filter((t) => t.dueDate === today && !t.completed).length;
      const overdueCount = tasks.filter((t) => t.dueDate && t.dueDate < today && !t.completed).length;
      viewBannerIconEl.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      `;
      viewBannerTitleEl.textContent = "Today's Focus";
      viewBannerSubEl.textContent = overdueCount > 0
        ? `You also have ${overdueCount} overdue task${overdueCount === 1 ? '' : 's'} to catch up on.`
        : 'Stay on track with tasks scheduled for today.';
      viewBannerBadgeEl.textContent = `${dueTodayCount} due today`;
    } else if (statusFilter === 'active') {
      const activeCount = tasks.filter((t) => !t.completed).length;
      const highCount = tasks.filter((t) => !t.completed && t.priority === 'High').length;
      viewBannerIconEl.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      `;
      viewBannerTitleEl.textContent = 'Active Sprint';
      viewBannerSubEl.textContent = highCount > 0
        ? `${highCount} high-priority task${highCount === 1 ? '' : 's'} need your attention.`
        : 'Focus on completing your active work.';
      viewBannerBadgeEl.textContent = `${activeCount} active`;
    } else if (statusFilter === 'completed') {
      const doneCount = tasks.filter((t) => t.completed).length;
      viewBannerIconEl.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      `;
      viewBannerTitleEl.textContent = 'Completed Archive';
      viewBannerSubEl.textContent = 'Review finished work or clear old items from your list.';
      viewBannerBadgeEl.textContent = `${doneCount} completed`;
    }
  }

  function render(justCompletedId = null) {
    updateStats();
    updateViewChrome();

    if (statusFilter === 'reports') {
      renderReports();
      return;
    }

    if (statusFilter === 'projects') {
      renderProjects();
      return;
    }

    const filtered = getFilteredTasks();
    taskListEl.innerHTML = '';

    if (viewMode === 'board') {
      taskListEl.classList.add('hidden');
      emptyStateEl.classList.add('hidden');
      boardViewEl.classList.remove('hidden');
      renderBoardView(filtered);
      dragHintEl.textContent = 'Drag cards across columns to update status';
      return;
    }

    boardViewEl.classList.add('hidden');

    if (filtered.length === 0) {
      taskListEl.classList.add('hidden');
      emptyStateEl.classList.remove('hidden');
      if (searchQuery.trim() !== '') {
        emptyTitleEl.textContent = 'No matching tasks';
        emptySubtitleEl.textContent = 'Try adjusting your search query.';
      } else if (categoryFilter !== 'all' && statusFilter === 'all') {
        emptyTitleEl.textContent = `No ${categoryFilter} tasks yet`;
        emptySubtitleEl.textContent = `Add a task above — it's preset to ${categoryFilter}.`;
      } else if (categoryFilter !== 'all') {
        emptyTitleEl.textContent = `No matching ${categoryFilter} tasks`;
        emptySubtitleEl.textContent = 'Try switching views or adding a new task.';
      } else if (statusFilter === 'today') {
        emptyTitleEl.textContent = 'Nothing due today';
        emptySubtitleEl.textContent = 'Add a task above — its due date is preset to today.';
      } else if (statusFilter === 'active') {
        emptyTitleEl.textContent = 'No active tasks';
        emptySubtitleEl.textContent = 'All caught up! Add a new task above to get moving.';
      } else if (statusFilter === 'completed') {
        emptyTitleEl.textContent = 'No completed tasks yet';
        emptySubtitleEl.textContent = 'Check off a task in All Tasks to see your wins here.';
      } else {
        emptyTitleEl.textContent = 'Your workspace is clear';
        emptySubtitleEl.textContent = 'Add a task above to start tracking your productivity.';
      }
    } else {
      taskListEl.classList.remove('hidden');
      emptyStateEl.classList.add('hidden');
      const fragment = document.createDocumentFragment();
      filtered.forEach((task) => {
        fragment.appendChild(createTaskElement(task, justCompletedId));
      });
      taskListEl.appendChild(fragment);
    }

    const isFiltered = statusFilter !== 'all' || categoryFilter !== 'all' || searchQuery.trim() !== '';
    dragHintEl.textContent = isFiltered
      ? 'Switch to All Tasks to reorder'
      : 'Drag handle to reorder tasks';
  }

  // --- Event Listeners ---
  themeToggleBtn.addEventListener('click', toggleTheme);
  mobileMenuBtn.addEventListener('click', toggleSidebar);
  sidebarCloseBtn.addEventListener('click', toggleSidebar);
  sidebarBackdrop.addEventListener('click', closeSidebar);

  // Interactive KPI Cards
  kpiTotalEl.closest('.kpi-card').addEventListener('click', () => selectView('all'));
  kpiActiveEl.closest('.kpi-card').addEventListener('click', () => selectView('active'));
  kpiCompletedEl.closest('.kpi-card').addEventListener('click', () => selectView('completed'));

  // Interactive Category Breakdown Bars
  document.querySelectorAll('.cat-bar-row[data-cat]').forEach((row) => {
    row.addEventListener('click', () => {
      selectView('all');
      selectCategory(row.dataset.cat);
    });
  });

  // Interactive Overdue & High Priority Pills
  focusOverdueEl.title = 'Click to filter overdue tasks';
  focusHighEl.title = 'Click to filter high-priority tasks';

  focusOverdueEl.addEventListener('click', () => {
    quickFilter = quickFilter === 'overdue' ? 'none' : 'overdue';
    focusOverdueEl.classList.toggle('active-filter', quickFilter === 'overdue');
    focusHighEl.classList.remove('active-filter');
    render();
  });

  focusHighEl.addEventListener('click', () => {
    quickFilter = quickFilter === 'high' ? 'none' : 'high';
    focusHighEl.classList.toggle('active-filter', quickFilter === 'high');
    focusOverdueEl.classList.remove('active-filter');
    render();
  });

  viewModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setViewMode(btn.dataset.mode);
      render();
    });
  });

  boardColumns.forEach((col) => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (!draggedTaskId) return;
      col.classList.add('col-drag-over');
    });

    col.addEventListener('dragleave', (e) => {
      if (!col.contains(e.relatedTarget)) {
        col.classList.remove('col-drag-over');
      }
    });

    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('col-drag-over');
      if (!draggedTaskId) return;
      moveTaskToStatus(draggedTaskId, col.dataset.colStatus);
    });
  });

  viewNavItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      viewNavItems.forEach((el) => el.classList.remove('active'));
      btn.classList.add('active');
      statusFilter = btn.dataset.view;
      if (statusFilter === 'today') {
        dueDateInput.value = getTodayISO();
      } else if (dueDateInput.value === getTodayISO()) {
        dueDateInput.value = '';
      }
      closeSidebar();
      render();
    });
  });

  catNavItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      catNavItems.forEach((el) => el.classList.remove('active'));
      btn.classList.add('active');
      categoryFilter = btn.dataset.category;
      if (categoryFilter !== 'all') {
        categorySelect.value = categoryFilter;
      }
      closeSidebar();
      render();
    });
  });

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    createTask(
      taskInput.value,
      categorySelect.value,
      prioritySelect.value,
      dueDateInput.value,
      dueTimeInput ? dueTimeInput.value : ''
    );
    taskInput.value = '';
    if (dueTimeInput) dueTimeInput.value = '';
    taskInput.focus();
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    render();
  });

  clearCompletedBtn.addEventListener('click', clearCompletedTasks);

  reportTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      reportTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      reportPeriod = tab.dataset.period;
      renderReports();
    });
  });

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', exportReportsCsv);
  }

  if (exportPdfBtn) {
    exportPdfBtn.addEventListener('click', () => {
      const originalTitle = document.title;
      const periodLabel = reportPeriod.charAt(0).toUpperCase() + reportPeriod.slice(1);
      document.title = `Task Master - ${periodLabel} Completion Report`;
      window.print();
      document.title = originalTitle;
    });
  }

  projectTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      projectTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      projectFilter = tab.dataset.projFilter;
      renderProjects();
    });
  });

  if (projectForm) {
    projectForm.addEventListener('submit', (e) => {
      e.preventDefault();
      createProject(projectTitleInput.value, projectCategorySelect.value, projectDueInput.value);
      projectTitleInput.value = '';
      projectTitleInput.focus();
    });
  }

  // --- Task Detail Drawer ---
  function openDrawer(taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    drawerTaskId = taskId;
    if (!Array.isArray(task.subtasks)) task.subtasks = [];

    drawerTitleInput.value = task.title;
    drawerStatusSelect.value = getTaskBoardStatus(task);
    drawerCategorySelect.value = task.category;
    drawerPrioritySelect.value = PRIORITIES.includes(task.priority) ? task.priority : 'Medium';
    drawerDueInput.value = task.dueDate || '';
    if (drawerDueTimeInput) {
      drawerDueTimeInput.value = task.dueTime || '';
    }
    drawerNotesInput.value = task.notes || '';

    renderSubtasks(task);

    detailDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
    detailDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    drawerTaskId = null;
    detailDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
    detailDrawer.setAttribute('aria-hidden', 'true');
  }

  function renderSubtasks(task) {
    const subs = Array.isArray(task.subtasks) ? task.subtasks : [];
    const doneCount = subs.filter((s) => s.done).length;
    drawerSubtaskProgress.textContent = `${doneCount}/${subs.length}`;

    subtaskListEl.innerHTML = '';
    subs.forEach((sub) => {
      const li = document.createElement('li');
      li.className = `subtask-item${sub.done ? ' done' : ''}`;

      const label = document.createElement('label');
      label.className = 'subtask-label';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = sub.done;
      cb.addEventListener('change', () => {
        sub.done = cb.checked;
        saveToLocalStorage();
        renderSubtasks(task);
        render();
      });

      const span = document.createElement('span');
      span.className = 'subtask-text';
      span.textContent = sub.title;

      label.append(cb, span);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-btn delete';
      delBtn.setAttribute('aria-label', `Remove subtask "${sub.title}"`);
      delBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      `;
      delBtn.addEventListener('click', () => {
        task.subtasks = task.subtasks.filter((s) => s.id !== sub.id);
        saveToLocalStorage();
        renderSubtasks(task);
        render();
      });

      li.append(label, delBtn);
      subtaskListEl.appendChild(li);
    });
  }

  drawerCloseBtn.addEventListener('click', closeDrawer);
  drawerDoneBtn.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);

  drawerTitleInput.addEventListener('change', () => {
    const task = tasks.find((t) => t.id === drawerTaskId);
    const val = drawerTitleInput.value.trim();
    if (!task || !val) return;
    task.title = val;
    saveToLocalStorage();
    render();
  });

  drawerStatusSelect.addEventListener('change', () => {
    if (!drawerTaskId) return;
    moveTaskToStatus(drawerTaskId, drawerStatusSelect.value);
  });

  drawerCategorySelect.addEventListener('change', () => {
    const task = tasks.find((t) => t.id === drawerTaskId);
    if (!task) return;
    task.category = drawerCategorySelect.value;
    saveToLocalStorage();
    render();
  });

  drawerPrioritySelect.addEventListener('change', () => {
    const task = tasks.find((t) => t.id === drawerTaskId);
    if (!task) return;
    task.priority = drawerPrioritySelect.value;
    saveToLocalStorage();
    render();
  });

  drawerDueInput.addEventListener('change', () => {
    const task = tasks.find((t) => t.id === drawerTaskId);
    if (!task) return;
    task.dueDate = drawerDueInput.value;
    saveToLocalStorage();
    render();
  });

  if (drawerDueTimeInput) {
    drawerDueTimeInput.addEventListener('change', () => {
      const task = tasks.find((t) => t.id === drawerTaskId);
      if (!task) return;
      task.dueTime = drawerDueTimeInput.value;
      if (task.dueTime && !task.dueDate) {
        task.dueDate = getTodayISO();
        drawerDueInput.value = task.dueDate;
      }
      saveToLocalStorage();
      render();
    });
  }

  drawerNotesInput.addEventListener('input', () => {
    const task = tasks.find((t) => t.id === drawerTaskId);
    if (!task) return;
    task.notes = drawerNotesInput.value;
    saveToLocalStorage();
  });

  subtaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const task = tasks.find((t) => t.id === drawerTaskId);
    const text = subtaskInput.value.trim();
    if (!task || !text) return;

    if (!Array.isArray(task.subtasks)) task.subtasks = [];
    task.subtasks.push({ id: generateId(), title: text, done: false });
    subtaskInput.value = '';
    saveToLocalStorage();
    renderSubtasks(task);
    render();
  });

  drawerDeleteBtn.addEventListener('click', () => {
    if (!drawerTaskId) return;
    const idToDelete = drawerTaskId;
    closeDrawer();
    deleteTask(idToDelete);
  });

  // --- Auth & Account Management ---
  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  async function hashPassword(password) {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    let hash = 0;
    for (let i = 0; i < password.length; i += 1) {
      hash = (hash << 5) - hash + password.charCodeAt(i);
      hash |= 0;
    }
    return String(hash);
  }

  function showAuthError(msg) {
    authErrorEl.textContent = msg;
    authErrorEl.classList.remove('hidden');
  }

  function clearAuthError() {
    authErrorEl.textContent = '';
    authErrorEl.classList.add('hidden');
  }

  function switchAuthTab(tab) {
    clearAuthError();
    authTabs.forEach((btn) => {
      const active = btn.dataset.authTab === tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    loginForm.classList.toggle('hidden', tab !== 'login');
    registerForm.classList.toggle('hidden', tab !== 'register');
    resetForm.classList.add('hidden');
  }

  function openResetForm() {
    clearAuthError();
    resetForm.reset();
    resetEmailInput.value = loginEmailInput.value.trim();

    loginForm.classList.add('hidden');
    registerForm.classList.add('hidden');
    resetForm.classList.remove('hidden');
    if (resetEmailInput.value) {
      resetNewPwInput.focus();
    } else {
      resetEmailInput.focus();
    }
  }

  function getInitials(name) {
    const parts = (name || 'G').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0][0].toUpperCase();
  }

  function renderAvatarEl(el, name, avatarUrl) {
    el.innerHTML = '';
    if (avatarUrl) {
      const img = document.createElement('img');
      img.src = avatarUrl;
      img.alt = `${name || 'User'} avatar`;
      el.appendChild(img);
    } else {
      el.textContent = getInitials(name);
    }
  }

  function renderUserProfile() {
    if (!currentUser) return;
    renderAvatarEl(userAvatarEl, currentUser.name, currentUser.avatar);
    userNameEl.textContent = currentUser.name;
    userEmailEl.textContent = currentUser.isGuest ? 'Guest workspace' : currentUser.email;
    if (welcomeTitleEl) {
      const firstName = (currentUser.name || 'Guest').trim().split(/\s+/)[0];
      welcomeTitleEl.textContent = `Welcome ${firstName}`;
    }
  }

  function enterWorkspace(user) {
    currentUser = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    authOverlay.classList.add('hidden');
    renderUserProfile();
    tasks = loadFromLocalStorage();
    projects = loadProjects();
    if (navCountProjectsEl) navCountProjectsEl.textContent = projects.length;
    render();
  }

  function signOut() {
    closeAccountModal();
    closeDrawer();
    currentUser = null;
    tasks = [];
    projects = [];
    localStorage.removeItem(SESSION_KEY);
    authOverlay.classList.remove('hidden');
    loginForm.reset();
    registerForm.reset();
    switchAuthTab('login');
  }

  function showAccountError(msg) {
    accountErrorEl.textContent = msg;
    accountErrorEl.classList.remove('hidden');
  }

  function clearAccountError() {
    accountErrorEl.textContent = '';
    accountErrorEl.classList.add('hidden');
  }

  function resizeImageToDataUrl(file, size = 160) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function openAccountModal() {
    if (!currentUser) return;
    clearAccountError();
    const isGuest = Boolean(currentUser.isGuest);
    pendingAvatar = currentUser.avatar || '';

    renderAvatarEl(modalAvatarEl, currentUser.name, pendingAvatar);
    modalUserNameEl.textContent = currentUser.name;
    modalUserEmailEl.textContent = isGuest ? 'Guest workspace (local only)' : currentUser.email;

    accountNameInput.value = currentUser.name;
    accountEmailInput.value = isGuest ? '' : currentUser.email;
    accountNewPwInput.value = '';
    accountConfirmPwInput.value = '';
    avatarUploadInput.value = '';

    avatarActionsEl.classList.toggle('hidden', isGuest);
    avatarRemoveBtn.classList.toggle('hidden', !pendingAvatar);
    accountFieldsEl.classList.toggle('hidden', isGuest);
    accountSaveBtn.classList.toggle('hidden', isGuest);
    if (deleteAccountBtn) deleteAccountBtn.classList.toggle('hidden', isGuest);
    if (deleteAccountConfirmEl) deleteAccountConfirmEl.classList.add('hidden');
    accountModal.classList.remove('hidden');
  }

  function closeAccountModal() {
    if (deleteAccountConfirmEl) deleteAccountConfirmEl.classList.add('hidden');
    accountModal.classList.add('hidden');
  }

  authTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab));
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAuthError();
    const email = loginEmailInput.value.trim().toLowerCase();
    const password = loginPasswordInput.value;
    const users = loadUsers();
    const user = users.find((u) => u.email === email);

    if (!user) {
      showAuthError('No account found with this email.');
      return;
    }

    const pwHash = await hashPassword(password);
    if (user.passwordHash !== pwHash) {
      showAuthError('Incorrect password. Please try again.');
      return;
    }

    enterWorkspace({ id: user.id, name: user.name, email: user.email, avatar: user.avatar || '', isGuest: false });
    showToast(`Welcome back, ${user.name}`);
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAuthError();
    const name = regNameInput.value.trim();
    const email = regEmailInput.value.trim().toLowerCase();
    const password = regPasswordInput.value;

    if (!name || !email || password.length < 4) {
      showAuthError('Please fill in all fields (password min 4 characters).');
      return;
    }

    const users = loadUsers();
    if (users.some((u) => u.email === email)) {
      showAuthError('An account with this email already exists.');
      return;
    }

    const newUser = {
      id: generateId(),
      name,
      email,
      passwordHash: await hashPassword(password),
      createdAt: Date.now(),
    };

    users.push(newUser);
    saveUsers(users);
    enterWorkspace({ id: newUser.id, name: newUser.name, email: newUser.email, isGuest: false });
    showToast(`Account created for ${newUser.name}`);
  });

  guestBtn.addEventListener('click', () => {
    enterWorkspace({ id: 'guest', name: 'Guest', email: 'guest@local', isGuest: true });
    showToast('Signed in as Guest');
  });

  forgotPwBtn.addEventListener('click', openResetForm);
  backToLoginBtn.addEventListener('click', () => switchAuthTab('login'));

  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAuthError();

    const email = resetEmailInput.value.trim().toLowerCase();
    const newPw = resetNewPwInput.value;
    const confirmPw = resetConfirmPwInput.value;
    const users = loadUsers();
    const idx = users.findIndex((u) => u.email === email);

    if (idx === -1) {
      showAuthError('No account found with this email.');
      return;
    }

    if (newPw.length < 4) {
      showAuthError('New password must be at least 4 characters.');
      return;
    }

    if (newPw !== confirmPw) {
      showAuthError('Passwords do not match.');
      return;
    }

    users[idx].passwordHash = await hashPassword(newPw);
    saveUsers(users);

    switchAuthTab('login');
    loginEmailInput.value = email;
    loginPasswordInput.value = '';
    loginPasswordInput.focus();
    showToast('Password reset! You can now sign in.');
  });

  userProfileBtn.addEventListener('click', openAccountModal);
  accountCloseBtn.addEventListener('click', closeAccountModal);
  accountModal.addEventListener('click', (e) => {
    if (e.target === accountModal) closeAccountModal();
  });

  avatarUploadInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      pendingAvatar = await resizeImageToDataUrl(file);
      renderAvatarEl(modalAvatarEl, accountNameInput.value || currentUser.name, pendingAvatar);
      avatarRemoveBtn.classList.remove('hidden');
    } catch {
      showAccountError('Could not process the selected image.');
    }
  });

  avatarRemoveBtn.addEventListener('click', () => {
    pendingAvatar = '';
    avatarUploadInput.value = '';
    renderAvatarEl(modalAvatarEl, accountNameInput.value || currentUser.name, '');
    avatarRemoveBtn.classList.add('hidden');
  });

  accountForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser || currentUser.isGuest) return;
    clearAccountError();

    const newName = accountNameInput.value.trim();
    const newEmail = accountEmailInput.value.trim().toLowerCase();
    const newPw = accountNewPwInput.value;
    const confirmPw = accountConfirmPwInput.value;

    if (!newName || !newEmail) {
      showAccountError('Name and email are required.');
      return;
    }

    if (newPw || confirmPw) {
      if (newPw.length < 4) {
        showAccountError('New password must be at least 4 characters.');
        return;
      }
      if (newPw !== confirmPw) {
        showAccountError('New passwords do not match.');
        return;
      }
    }

    const users = loadUsers();
    const emailTaken = users.some((u) => u.email === newEmail && u.id !== currentUser.id);
    if (emailTaken) {
      showAccountError('That email is already used by another account.');
      return;
    }

    currentUser.name = newName;
    currentUser.email = newEmail;
    currentUser.avatar = pendingAvatar || '';
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));

    const idx = users.findIndex((u) => u.id === currentUser.id);
    if (idx !== -1) {
      users[idx].name = newName;
      users[idx].email = newEmail;
      users[idx].avatar = currentUser.avatar;
      if (newPw) {
        users[idx].passwordHash = await hashPassword(newPw);
      }
      saveUsers(users);
    }

    renderUserProfile();
    closeAccountModal();
    showToast('Profile updated');
  });

  signoutBtn.addEventListener('click', signOut);

  if (deleteAccountBtn && deleteAccountConfirmEl) {
    deleteAccountBtn.addEventListener('click', () => {
      if (!currentUser || currentUser.isGuest) return;
      deleteAccountConfirmEl.classList.remove('hidden');
    });
  }

  if (cancelDeleteAccountBtn && deleteAccountConfirmEl) {
    cancelDeleteAccountBtn.addEventListener('click', () => {
      deleteAccountConfirmEl.classList.add('hidden');
    });
  }

  if (confirmDeleteAccountBtn) {
    confirmDeleteAccountBtn.addEventListener('click', () => {
      if (!currentUser || currentUser.isGuest) return;
      const deletedId = currentUser.id;
      localStorage.removeItem(getTaskStorageKey());
      localStorage.removeItem(getProjectsStorageKey());
      const remainingUsers = loadUsers().filter((u) => u.id !== deletedId);
      saveUsers(remainingUsers);
      signOut();
      showToast('Account deleted');
    });
  }

  function initAuth() {
    try {
      const rawSession = localStorage.getItem(SESSION_KEY);
      if (rawSession) {
        const sessionUser = JSON.parse(rawSession);
        if (sessionUser && sessionUser.id) {
          enterWorkspace(sessionUser);
          return;
        }
      }
    } catch {
      // ignore corrupted session
    }
    authOverlay.classList.remove('hidden');
  }

  if (notifBtn && notifDropdownEl) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = notifDropdownEl.classList.contains('hidden');
      notifDropdownEl.classList.toggle('hidden', !willOpen);
      notifBtn.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('click', (e) => {
      if (!notifDropdownEl.classList.contains('hidden') && !notifDropdownEl.contains(e.target) && e.target !== notifBtn) {
        notifDropdownEl.classList.add('hidden');
        notifBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && notifDropdownEl && !notifDropdownEl.classList.contains('hidden')) {
      notifDropdownEl.classList.add('hidden');
      notifBtn.setAttribute('aria-expanded', 'false');
      return;
    }
    if (e.key === 'Escape' && !accountModal.classList.contains('hidden')) {
      closeAccountModal();
      return;
    }
    if (e.key === 'Escape' && drawerTaskId) {
      closeDrawer();
      return;
    }
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  // --- Initialize ---
  initTheme();
  initSidebarState();
  formatHeaderDate();
  setViewMode(localStorage.getItem(VIEW_MODE_KEY) || 'list');
  setInterval(updateLiveCountdowns, 1000);
  initAuth();
})();
