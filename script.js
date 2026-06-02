const storageKey = "time-management-system-state-v2";
const legacyStorageKey = "time-management-system-state";
const authStorageKey = "time-management-system-auth-v1";
const sessionStorageKey = "time-management-system-current-user";
const superAdminUsername = "admin";
const superAdminPassword = "123456";

const sampleState = {
  tasks: [
    {
      id: makeId(),
      title: "整理本周工作目标",
      description: "梳理本周关键事项，拆分成可执行任务。",
      owner: "张三",
      projectId: "",
      parentId: "",
      tags: ["计划"],
      actualMinutes: 20,
      priority: "high",
      minutes: 45,
      dueDate: todayIso(),
      done: false
    },
    {
      id: makeId(),
      title: "回复重要邮件",
      description: "优先处理客户和团队协作相关邮件。",
      owner: "李四",
      projectId: "",
      parentId: "",
      tags: ["沟通"],
      actualMinutes: 35,
      priority: "medium",
      minutes: 30,
      dueDate: todayIso(),
      done: true
    },
    {
      id: makeId(),
      title: "阅读行业资料",
      description: "记录 3 条可复用的观点或案例。",
      owner: "王五",
      projectId: "",
      parentId: "",
      tags: ["学习"],
      actualMinutes: 0,
      priority: "low",
      minutes: 25,
      dueDate: addDaysIso(1),
      done: false
    }
  ],
  blocks: [
    { id: makeId(), title: "深度工作", start: "09:00", end: "10:30" },
    { id: makeId(), title: "会议与沟通", start: "11:00", end: "12:00" },
    { id: makeId(), title: "复盘与计划", start: "17:00", end: "17:30" }
  ],
  projects: [
    { id: makeId(), name: "个人效率提升", client: "内部" },
    { id: makeId(), name: "客户交付计划", client: "客户 A" }
  ],
  members: [
    { id: makeId(), name: "张三", role: "owner" },
    { id: makeId(), name: "李四", role: "member" },
    { id: makeId(), name: "王五", role: "viewer" }
  ],
  goals: [
    { id: makeId(), title: "本月完成 20 个重点任务", target: 20, progress: 8 }
  ],
  habits: [
    { id: makeId(), name: "每日复盘", streak: 3, lastCheckDate: "" }
  ],
  activeTimer: null,
  focusSessions: 0,
  theme: "light"
};

let state = loadState();
let editingTaskId = null;
let editingBlockId = null;
let editingUserId = null;
let timerSeconds = 25 * 60;
let timerId = null;

const elements = {
  authScreen: document.getElementById("authScreen"),
  authTitle: document.getElementById("authTitle"),
  authMessage: document.getElementById("authMessage"),
  registerForm: document.getElementById("registerForm"),
  registerName: document.getElementById("registerName"),
  registerUsername: document.getElementById("registerUsername"),
  registerPassword: document.getElementById("registerPassword"),
  registerPasswordConfirm: document.getElementById("registerPasswordConfirm"),
  registerDepartment: document.getElementById("registerDepartment"),
  registerPosition: document.getElementById("registerPosition"),
  registerPhone: document.getElementById("registerPhone"),
  loginForm: document.getElementById("loginForm"),
  loginUsername: document.getElementById("loginUsername"),
  loginPassword: document.getElementById("loginPassword"),
  navTabs: document.querySelectorAll(".nav-tab"),
  views: document.querySelectorAll(".view"),
  viewTitle: document.getElementById("viewTitle"),
  todayLabel: document.getElementById("todayLabel"),
  currentUser: document.getElementById("currentUser"),
  themeToggle: document.getElementById("themeToggle"),
  resetDemo: document.getElementById("resetDemo"),
  logoutButton: document.getElementById("logoutButton"),
  totalTasks: document.getElementById("totalTasks"),
  doneTasks: document.getElementById("doneTasks"),
  plannedHours: document.getElementById("plannedHours"),
  focusCount: document.getElementById("focusCount"),
  actualHours: document.getElementById("actualHours"),
  sidebarRate: document.getElementById("sidebarRate"),
  sidebarProgress: document.getElementById("sidebarProgress"),
  priorityList: document.getElementById("priorityList"),
  timelinePreview: document.getElementById("timelinePreview"),
  priorityChart: document.getElementById("priorityChart"),
  taskForm: document.getElementById("taskForm"),
  taskTitle: document.getElementById("taskTitle"),
  taskOwner: document.getElementById("taskOwner"),
  taskProject: document.getElementById("taskProject"),
  taskParent: document.getElementById("taskParent"),
  taskPriority: document.getElementById("taskPriority"),
  taskDate: document.getElementById("taskDate"),
  taskMinutes: document.getElementById("taskMinutes"),
  taskActualMinutes: document.getElementById("taskActualMinutes"),
  taskTags: document.getElementById("taskTags"),
  taskDescription: document.getElementById("taskDescription"),
  taskSubmit: document.getElementById("taskSubmit"),
  taskCancel: document.getElementById("taskCancel"),
  taskSearch: document.getElementById("taskSearch"),
  taskFilter: document.getElementById("taskFilter"),
  taskList: document.getElementById("taskList"),
  blockForm: document.getElementById("blockForm"),
  blockTitle: document.getElementById("blockTitle"),
  blockStart: document.getElementById("blockStart"),
  blockEnd: document.getElementById("blockEnd"),
  blockSubmit: document.getElementById("blockSubmit"),
  blockCancel: document.getElementById("blockCancel"),
  scheduleTimeline: document.getElementById("scheduleTimeline"),
  weekCalendar: document.getElementById("weekCalendar"),
  projectForm: document.getElementById("projectForm"),
  projectName: document.getElementById("projectName"),
  projectClient: document.getElementById("projectClient"),
  projectList: document.getElementById("projectList"),
  memberForm: document.getElementById("memberForm"),
  memberName: document.getElementById("memberName"),
  memberRole: document.getElementById("memberRole"),
  memberList: document.getElementById("memberList"),
  goalForm: document.getElementById("goalForm"),
  goalTitle: document.getElementById("goalTitle"),
  goalTarget: document.getElementById("goalTarget"),
  goalProgress: document.getElementById("goalProgress"),
  goalList: document.getElementById("goalList"),
  habitForm: document.getElementById("habitForm"),
  habitName: document.getElementById("habitName"),
  habitList: document.getElementById("habitList"),
  accountUserForm: document.getElementById("accountUserForm"),
  accountName: document.getElementById("accountName"),
  accountUsername: document.getElementById("accountUsername"),
  accountPassword: document.getElementById("accountPassword"),
  accountDepartment: document.getElementById("accountDepartment"),
  accountPosition: document.getElementById("accountPosition"),
  accountPhone: document.getElementById("accountPhone"),
  accountPermissionNotice: document.getElementById("accountPermissionNotice"),
  accountSubmit: document.getElementById("accountSubmit"),
  accountCancel: document.getElementById("accountCancel"),
  userList: document.getElementById("userList"),
  focusTask: document.getElementById("focusTask"),
  timerDisplay: document.getElementById("timerDisplay"),
  startTimer: document.getElementById("startTimer"),
  pauseTimer: document.getElementById("pauseTimer"),
  resetTimer: document.getElementById("resetTimer"),
  focusMinutes: document.getElementById("focusMinutes"),
  focusMinutesLabel: document.getElementById("focusMinutesLabel"),
  exportJson: document.getElementById("exportJson"),
  exportCsv: document.getElementById("exportCsv"),
  importJson: document.getElementById("importJson"),
  dataPreview: document.getElementById("dataPreview")
};

const viewNames = {
  dashboard: "总览",
  tasks: "任务",
  schedule: "日程",
  projects: "项目",
  goals: "目标",
  focus: "专注",
  account: "账号",
  data: "数据"
};

function makeId() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysIso(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function loadAuth() {
  const saved = localStorage.getItem(authStorageKey);
  if (!saved) {
    return ensureSuperAdmin({ users: [] });
  }

  try {
    const parsed = JSON.parse(saved);
    return ensureSuperAdmin({
      users: Array.isArray(parsed.users) ? parsed.users.map(normalizeUser) : []
    });
  } catch {
    return ensureSuperAdmin({ users: [] });
  }
}

function saveAuth(auth) {
  localStorage.setItem(authStorageKey, JSON.stringify(ensureSuperAdmin({ users: auth.users.map(normalizeUser) })));
}

function hashPassword(username, password) {
  return md5(`${username.trim().toLowerCase()}:${password}`);
}

function normalizeUser(user) {
  return {
    id: user.id || makeId(),
    name: user.name || user.username || "未命名用户",
    username: user.username || "",
    passwordHash: user.passwordHash || "",
    department: user.department || "",
    position: user.position || "",
    phone: user.phone || "",
    createdAt: user.createdAt || new Date().toISOString(),
    updatedAt: user.updatedAt || user.createdAt || new Date().toISOString()
  };
}

function ensureSuperAdmin(auth) {
  const users = Array.isArray(auth.users) ? auth.users.map(normalizeUser) : [];
  const admin = users.find((user) => user.username.toLowerCase() === superAdminUsername);
  if (admin) {
    admin.name = admin.name || "超级管理员";
    admin.department = admin.department || "系统管理";
    admin.position = admin.position || "超级管理员";
    admin.role = "super_admin";
    if (!admin.passwordHash) {
      admin.passwordHash = hashPassword(superAdminUsername, superAdminPassword);
    }
  } else {
    users.unshift({
      id: "super-admin",
      name: "超级管理员",
      username: superAdminUsername,
      passwordHash: hashPassword(superAdminUsername, superAdminPassword),
      department: "系统管理",
      position: "超级管理员",
      phone: "",
      role: "super_admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
  return { users };
}

function isSuperAdmin() {
  return getCurrentUser() === superAdminUsername;
}

function getCurrentUser() {
  return sessionStorage.getItem(sessionStorageKey);
}

function setAuthMessage(message, type = "error") {
  elements.authMessage.textContent = message;
  elements.authMessage.dataset.type = type;
}

function showAuthForm(mode) {
  elements.registerForm.classList.toggle("hidden", mode !== "register");
  elements.loginForm.classList.toggle("hidden", mode !== "login");
  elements.authTitle.textContent = {
    register: "注册账号",
    login: "用户登录"
  }[mode];
  setAuthMessage("");
}

function updateAuthGate() {
  const auth = loadAuth();
  const currentUser = getCurrentUser();
  const isLoggedIn = Boolean(currentUser && auth.users.some((user) => user.username === currentUser));

  document.body.classList.toggle("auth-locked", !isLoggedIn);
  elements.authScreen.classList.toggle("hidden", isLoggedIn);
  elements.currentUser.textContent = isLoggedIn ? `当前用户：${currentUser}` : "";

  if (isLoggedIn) {
    return;
  }

  if (!auth.users.length) {
    showAuthForm("register");
  } else {
    showAuthForm("login");
  }
}

function loadState() {
  const saved = localStorage.getItem(storageKey) || localStorage.getItem(legacyStorageKey);
  if (!saved) {
    return structuredClone(sampleState);
  }

  try {
    return normalizeState(JSON.parse(saved));
  } catch {
    return structuredClone(sampleState);
  }
}

function normalizeState(value) {
  const normalizedTasks = Array.isArray(value.tasks)
    ? value.tasks.map((task) => ({
        id: task.id || makeId(),
        title: task.title || "未命名任务",
        description: task.description || "",
        owner: task.owner || "",
        projectId: task.projectId || "",
        parentId: task.parentId || "",
        tags: Array.isArray(task.tags) ? task.tags : String(task.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean),
        actualMinutes: Number(task.actualMinutes) || 0,
        priority: task.priority || "medium",
        minutes: Number(task.minutes) || 30,
        dueDate: task.dueDate || todayIso(),
        done: Boolean(task.done)
      }))
    : [];
  const taskIds = new Set(normalizedTasks.map((task) => task.id));
  normalizedTasks.forEach((task) => {
    if (task.parentId === task.id || !taskIds.has(task.parentId)) {
      task.parentId = "";
    }
  });
  const normalizedProjects = Array.isArray(value.projects)
    ? value.projects.map((project) => ({
        id: project.id || makeId(),
        name: project.name || "未命名项目",
        client: project.client || ""
      }))
    : [];
  const normalizedMembers = Array.isArray(value.members)
    ? value.members.map((member) => ({
        id: member.id || makeId(),
        name: member.name || "未命名成员",
        role: member.role || "member"
      }))
    : [];
  const normalizedGoals = Array.isArray(value.goals)
    ? value.goals.map((goal) => ({
        id: goal.id || makeId(),
        title: goal.title || "未命名目标",
        target: Math.max(1, Number(goal.target) || 1),
        progress: Math.max(0, Number(goal.progress) || 0)
      }))
    : [];
  const normalizedHabits = Array.isArray(value.habits)
    ? value.habits.map((habit) => ({
        id: habit.id || makeId(),
        name: habit.name || "未命名习惯",
        streak: Number(habit.streak) || 0,
        lastCheckDate: habit.lastCheckDate || ""
      }))
    : [];
  const projectIds = new Set(normalizedProjects.map((project) => project.id));
  normalizedTasks.forEach((task) => {
    if (!projectIds.has(task.projectId)) {
      task.projectId = "";
    }
  });

  return {
    tasks: normalizedTasks,
    projects: normalizedProjects,
    members: normalizedMembers,
    goals: normalizedGoals,
    habits: normalizedHabits,
    activeTimer: value.activeTimer || null,
    blocks: Array.isArray(value.blocks)
      ? value.blocks.map((block) => ({
          id: block.id || makeId(),
          title: block.title || "未命名时间块",
          start: block.start || "09:00",
          end: block.end || "10:00"
        }))
      : [],
    focusSessions: Number(value.focusSessions) || 0,
    theme: value.theme === "dark" ? "dark" : "light"
  };
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function applyTheme() {
  document.body.dataset.theme = state.theme;
  elements.themeToggle.textContent = state.theme === "dark" ? "浅色模式" : "深色模式";
}

function switchView(viewId) {
  elements.navTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.view === viewId));
  elements.views.forEach((view) => view.classList.toggle("active", view.id === viewId));
  elements.viewTitle.textContent = viewNames[viewId];
  if (viewId === "data") {
    renderDataPreview();
  }
}

function priorityLabel(priority) {
  return { high: "高", medium: "中", low: "低" }[priority] || "中";
}

function priorityName(priority) {
  return { high: "高优先级", medium: "中优先级", low: "低优先级" }[priority] || "中优先级";
}

function priorityRank(priority) {
  return { high: 0, medium: 1, low: 2 }[priority] ?? 1;
}

function minutesBetween(start, end) {
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);
  return Math.max(0, endHour * 60 + endMinute - (startHour * 60 + startMinute));
}

function formatHours(minutes) {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function isOverdue(task) {
  return !task.done && task.dueDate && task.dueDate < todayIso();
}

function getTaskById(id) {
  return state.tasks.find((task) => task.id === id);
}

function getProjectById(id) {
  return state.projects.find((project) => project.id === id);
}

function roleName(role) {
  return { owner: "负责人", member: "成员", viewer: "观察者", admin: "管理员" }[role] || "成员";
}

function parseTags(value) {
  return String(value || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function getDescendantIds(taskId) {
  const descendants = new Set();
  const collect = (parentId) => {
    state.tasks
      .filter((task) => task.parentId === parentId)
      .forEach((task) => {
        descendants.add(task.id);
        collect(task.id);
      });
  };
  collect(taskId);
  return descendants;
}

function sortTasksForDisplay(tasks) {
  const filteredIds = new Set(tasks.map((task) => task.id));
  const byParent = new Map();
  tasks.forEach((task) => {
    const parentKey = filteredIds.has(task.parentId) ? task.parentId : "";
    byParent.set(parentKey, [...(byParent.get(parentKey) || []), task]);
  });

  const sortGroup = (items) =>
    items.sort((a, b) => Number(a.done) - Number(b.done) || priorityRank(a.priority) - priorityRank(b.priority) || a.title.localeCompare(b.title, "zh-CN"));

  const output = [];
  const walk = (parentId, level) => {
    sortGroup(byParent.get(parentId) || []).forEach((task) => {
      output.push({ task, level });
      walk(task.id, level + 1);
    });
  };
  walk("", 0);
  return output;
}

function renderTaskParentOptions(selectedParentId = "", currentTaskId = "") {
  const excluded = currentTaskId ? getDescendantIds(currentTaskId) : new Set();
  if (currentTaskId) {
    excluded.add(currentTaskId);
  }

  const options = state.tasks
    .filter((task) => !excluded.has(task.id))
    .sort((a, b) => a.title.localeCompare(b.title, "zh-CN"))
    .map((task) => `<option value="${task.id}" ${task.id === selectedParentId ? "selected" : ""}>${escapeHtml(task.title)}</option>`)
    .join("");

  elements.taskParent.innerHTML = `<option value="">无上级任务</option>${options}`;
  elements.taskParent.value = selectedParentId && !excluded.has(selectedParentId) ? selectedParentId : "";
}

function renderProjectOptions(selectedProjectId = "") {
  const options = state.projects
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))
    .map((project) => `<option value="${project.id}" ${project.id === selectedProjectId ? "selected" : ""}>${escapeHtml(project.name)}</option>`)
    .join("");
  elements.taskProject.innerHTML = `<option value="">无项目</option>${options}`;
  elements.taskProject.value = selectedProjectId || "";
}

function renderStats() {
  const total = state.tasks.length;
  const done = state.tasks.filter((task) => task.done).length;
  const rate = total ? Math.round((done / total) * 100) : 0;
  const plannedMinutes = state.blocks.reduce((sum, block) => sum + minutesBetween(block.start, block.end), 0);
  const actualMinutes = state.tasks.reduce((sum, task) => sum + (Number(task.actualMinutes) || 0), 0);

  elements.totalTasks.textContent = total;
  elements.doneTasks.textContent = done;
  elements.plannedHours.textContent = formatHours(plannedMinutes);
  elements.focusCount.textContent = state.focusSessions;
  elements.actualHours.textContent = formatHours(actualMinutes);
  elements.sidebarRate.textContent = `${rate}%`;
  elements.sidebarProgress.style.width = `${rate}%`;
}

function renderTasks() {
  const filter = elements.taskFilter.value;
  const search = elements.taskSearch.value.trim().toLowerCase();
  const tasks = state.tasks
    .filter((task) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "done" && task.done) ||
        (filter === "todo" && !task.done) ||
        (filter === "overdue" && isOverdue(task));
      const parentTitle = getTaskById(task.parentId)?.title || "";
      const projectName = getProjectById(task.projectId)?.name || "";
      const searchable = `${task.title} ${task.description || ""} ${task.owner || ""} ${parentTitle} ${projectName} ${(task.tags || []).join(" ")}`.toLowerCase();
      return matchesFilter && searchable.includes(search);
    });

  elements.taskList.innerHTML = tasks.length ? sortTasksForDisplay(tasks).map(({ task, level }) => taskTemplate(task, level)).join("") : emptyTemplate("暂无匹配任务");

  const priorityTasks = state.tasks
    .filter((task) => !task.done)
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority))
    .slice(0, 5);
  elements.priorityList.innerHTML = priorityTasks.length ? priorityTasks.map((task) => taskTemplate(task, 0)).join("") : emptyTemplate("当前没有未完成任务");

  elements.focusTask.innerHTML = state.tasks
    .filter((task) => !task.done)
    .map((task) => `<option value="${task.id}">${escapeHtml(task.title)}</option>`)
    .join("");

  if (!elements.focusTask.innerHTML) {
    elements.focusTask.innerHTML = `<option value="">暂无可专注任务</option>`;
  }

  renderTaskParentOptions(editingTaskId ? elements.taskParent.value : "", editingTaskId || "");
}

function taskTemplate(task, level = 0) {
  const overdueClass = isOverdue(task) ? " overdue" : "";
  const dateText = task.dueDate ? `截止 ${task.dueDate}` : "无截止日期";
  const ownerText = task.owner ? `责任人：${escapeHtml(task.owner)}` : "责任人：未指定";
  const parentTask = getTaskById(task.parentId);
  const project = getProjectById(task.projectId);
  const parentText = parentTask ? ` · 上级：${escapeHtml(parentTask.title)}` : "";
  const projectText = project ? ` · 项目：${escapeHtml(project.name)}` : "";
  const tags = task.tags?.length ? `<div class="tag-row">${task.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>` : "";
  const description = task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : "";
  const levelStyle = `style="--task-level: ${Math.min(level, 6)}"`;
  const timerText = state.activeTimer?.taskId === task.id ? "停止计时" : "开始计时";

  return `
    <li class="task-item ${task.done ? "done" : ""}${overdueClass}" data-task-id="${task.id}" ${levelStyle}>
      <input type="checkbox" ${task.done ? "checked" : ""} aria-label="切换完成状态" />
      <div>
        <div class="task-title">${escapeHtml(task.title)}</div>
        ${description}
        ${tags}
        <div class="task-meta">${ownerText}${projectText}${parentText} · 预计 ${task.minutes} 分钟 · 实际 ${task.actualMinutes || 0} 分钟 · ${dateText}</div>
      </div>
      <span class="priority ${task.priority}">${priorityLabel(task.priority)}</span>
      <button class="small-button" data-action="toggle-task-timer" type="button">${timerText}</button>
      <button class="small-button" data-action="edit-task" type="button">编辑</button>
      <button class="icon-button" data-action="delete-task" type="button" aria-label="删除任务">×</button>
    </li>
  `;
}

function renderBlocks() {
  const blocks = [...state.blocks].sort((a, b) => a.start.localeCompare(b.start));
  const html = blocks.length ? blocks.map(blockTemplate).join("") : emptyTemplate("暂无时间块");
  elements.scheduleTimeline.innerHTML = html;
  elements.timelinePreview.innerHTML = html;
  renderWeekCalendar();
}

function blockTemplate(block) {
  const minutes = minutesBetween(block.start, block.end);
  return `
    <div class="time-block" data-block-id="${block.id}">
      <span>${block.start} - ${block.end}</span>
      <div>
        <strong>${escapeHtml(block.title)}</strong>
        <span>${formatHours(minutes)}</span>
      </div>
      <button class="small-button" data-action="edit-block" type="button">编辑</button>
      <button class="icon-button" data-action="delete-block" type="button" aria-label="删除时间块">×</button>
    </div>
  `;
}

function renderChart() {
  const counts = {
    high: state.tasks.filter((task) => task.priority === "high").length,
    medium: state.tasks.filter((task) => task.priority === "medium").length,
    low: state.tasks.filter((task) => task.priority === "low").length
  };
  const max = Math.max(1, ...Object.values(counts));

  elements.priorityChart.innerHTML = Object.entries(counts)
    .map(([priority, count]) => {
      const width = Math.max(4, Math.round((count / max) * 100));
      return `
        <div class="bar-row">
          <span>${priorityName(priority)}</span>
          <div class="bar-track"><div class="bar-fill ${priority}" style="width: ${width}%"></div></div>
          <strong>${count}</strong>
        </div>
      `;
    })
    .join("");
}

function renderWeekCalendar() {
  const today = new Date();
  const day = today.getDay() || 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - day + 1);
  const blocks = [...state.blocks].sort((a, b) => a.start.localeCompare(b.start));

  elements.weekCalendar.innerHTML = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const dateText = date.toISOString().slice(0, 10);
    return `
      <div class="day-column">
        <strong>${["周一", "周二", "周三", "周四", "周五", "周六", "周日"][index]}</strong>
        <span>${dateText}</span>
        ${blocks.map((block) => `<small>${block.start} ${escapeHtml(block.title)}</small>`).join("")}
      </div>
    `;
  }).join("");
}

function renderProjects() {
  elements.projectList.innerHTML = state.projects.length
    ? state.projects.map((project) => {
        const taskCount = state.tasks.filter((task) => task.projectId === project.id).length;
        return `
          <article class="mini-card" data-project-id="${project.id}">
            <strong>${escapeHtml(project.name)}</strong>
            <span>${escapeHtml(project.client || "未设置客户/部门")} · ${taskCount} 个任务</span>
            <button class="icon-button" data-action="delete-project" type="button" aria-label="删除项目">×</button>
          </article>
        `;
      }).join("")
    : emptyTemplate("暂无项目");

  elements.memberList.innerHTML = state.members.length
    ? state.members.map((member) => `
        <article class="mini-card" data-member-id="${member.id}">
          <strong>${escapeHtml(member.name)}</strong>
          <span>${roleName(member.role)}</span>
          <button class="icon-button" data-action="delete-member" type="button" aria-label="删除成员">×</button>
        </article>
      `).join("")
    : emptyTemplate("暂无团队成员");
}

function renderGoals() {
  elements.goalList.innerHTML = state.goals.length
    ? state.goals.map((goal) => {
        const rate = Math.min(100, Math.round((goal.progress / goal.target) * 100));
        return `
          <article class="mini-card" data-goal-id="${goal.id}">
            <strong>${escapeHtml(goal.title)}</strong>
            <span>${goal.progress} / ${goal.target} · ${rate}%</span>
            <div class="progress-track subtle"><div class="progress-fill" style="width: ${rate}%"></div></div>
            <button class="small-button" data-action="goal-plus" type="button">+1</button>
            <button class="icon-button" data-action="delete-goal" type="button" aria-label="删除目标">×</button>
          </article>
        `;
      }).join("")
    : emptyTemplate("暂无目标");

  elements.habitList.innerHTML = state.habits.length
    ? state.habits.map((habit) => `
        <article class="mini-card" data-habit-id="${habit.id}">
          <strong>${escapeHtml(habit.name)}</strong>
          <span>连续 ${habit.streak || 0} 天 · ${habit.lastCheckDate || "今日未打卡"}</span>
          <button class="small-button" data-action="check-habit" type="button">今日打卡</button>
          <button class="icon-button" data-action="delete-habit" type="button" aria-label="删除习惯">×</button>
        </article>
      `).join("")
    : emptyTemplate("暂无习惯");
}

function renderAccount() {
  const auth = loadAuth();
  const canManageUsers = isSuperAdmin();
  elements.accountUserForm.classList.toggle("hidden", !canManageUsers);
  elements.accountPermissionNotice.classList.toggle("hidden", canManageUsers);
  elements.accountPermissionNotice.textContent = canManageUsers
    ? ""
    : "当前账号没有用户管理权限。请使用超级管理员 admin 登录后新增、编辑或删除用户。";
  elements.userList.innerHTML = auth.users.length
    ? auth.users.map((user) => `
      <article class="mini-card user-card" data-user-id="${user.id}">
        <strong>${escapeHtml(user.name)}</strong>
        <span>用户名：${escapeHtml(user.username)}</span>
        <span>部门：${escapeHtml(user.department || "未设置")} · 岗位：${escapeHtml(user.position || "未设置")}</span>
        <span>手机号：${escapeHtml(user.phone || "未设置")}</span>
        <span>${user.role === "super_admin" ? "超级管理员" : "普通用户"} · 创建：${new Date(user.createdAt).toLocaleString("zh-CN")}</span>
        ${canManageUsers ? `<button class="small-button" data-action="edit-user" type="button">编辑</button>` : ""}
        ${canManageUsers && user.username !== superAdminUsername ? `<button class="icon-button" data-action="delete-user" type="button" aria-label="删除用户">×</button>` : ""}
      </article>
    `).join("")
    : emptyTemplate("暂无用户");
}

function resetUserForm() {
  editingUserId = null;
  elements.accountUserForm.reset();
  elements.accountSubmit.textContent = "添加用户";
  elements.accountCancel.classList.add("hidden");
}

function emptyTemplate(text) {
  return `<div class="empty">${text}</div>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderTimer() {
  const minutes = Math.floor(timerSeconds / 60).toString().padStart(2, "0");
  const seconds = (timerSeconds % 60).toString().padStart(2, "0");
  elements.timerDisplay.textContent = `${minutes}:${seconds}`;
}

function resetTimerFromInput() {
  clearInterval(timerId);
  timerId = null;
  timerSeconds = Number(elements.focusMinutes.value) * 60;
  renderTimer();
}

function resetTaskForm() {
  editingTaskId = null;
  elements.taskForm.reset();
  elements.taskDate.value = todayIso();
  elements.taskMinutes.value = 30;
  elements.taskDescription.value = "";
  elements.taskOwner.value = "";
  elements.taskActualMinutes.value = 0;
  elements.taskTags.value = "";
  renderProjectOptions("");
  renderTaskParentOptions("", "");
  elements.taskSubmit.textContent = "添加任务";
  elements.taskCancel.classList.add("hidden");
}

function resetBlockForm() {
  editingBlockId = null;
  elements.blockForm.reset();
  elements.blockStart.value = "09:00";
  elements.blockEnd.value = "10:00";
  elements.blockSubmit.textContent = "添加时间块";
  elements.blockCancel.classList.add("hidden");
}

function renderDataPreview() {
  elements.dataPreview.value = JSON.stringify(state, null, 2);
}

function renderAll() {
  elements.todayLabel.textContent = new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "full"
  }).format(new Date());
  applyTheme();
  renderStats();
  renderTasks();
  renderBlocks();
  renderChart();
  renderProjects();
  renderGoals();
  renderAccount();
  renderTimer();
  renderDataPreview();
}

function downloadText(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function tasksToCsv() {
  const header = ["任务名称", "项目", "上级任务", "任务描述", "责任人", "标签", "优先级", "预计分钟", "实际分钟", "截止日期", "是否完成"];
  const rows = state.tasks.map((task) => [
    task.title,
    getProjectById(task.projectId)?.name || "",
    getTaskById(task.parentId)?.title || "",
    task.description || "",
    task.owner || "",
    (task.tags || []).join(";"),
    priorityName(task.priority),
    task.minutes,
    task.actualMinutes || 0,
    task.dueDate || "",
    task.done ? "是" : "否"
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

elements.registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = elements.registerName.value.trim();
  const username = elements.registerUsername.value.trim();
  const password = elements.registerPassword.value;
  const confirmPassword = elements.registerPasswordConfirm.value;
  const auth = loadAuth();

  if (!name) {
    setAuthMessage("请输入姓名");
    return;
  }

  if (username.length < 3) {
    setAuthMessage("用户名至少需要 3 个字符");
    return;
  }

  if (password.length < 6) {
    setAuthMessage("密码至少需要 6 个字符");
    return;
  }

  if (password !== confirmPassword) {
    setAuthMessage("两次输入的密码不一致");
    return;
  }

  if (auth.users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
    setAuthMessage("该用户名已存在");
    return;
  }

  auth.users.push({
    id: makeId(),
    name,
    username,
    passwordHash: hashPassword(username, password),
    department: elements.registerDepartment.value.trim(),
    position: elements.registerPosition.value.trim(),
    phone: elements.registerPhone.value.trim(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
  saveAuth(auth);
  sessionStorage.setItem(sessionStorageKey, username);
  elements.registerForm.reset();
  updateAuthGate();
});

elements.loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = elements.loginUsername.value.trim();
  const password = elements.loginPassword.value;
  const auth = loadAuth();
  const user = auth.users.find((item) => item.username.toLowerCase() === username.toLowerCase());

  if (!user || user.passwordHash !== hashPassword(user.username, password)) {
    setAuthMessage("用户名或密码错误");
    return;
  }

  sessionStorage.setItem(sessionStorageKey, user.username);
  elements.loginForm.reset();
  updateAuthGate();
});

elements.logoutButton.addEventListener("click", () => {
  sessionStorage.removeItem(sessionStorageKey);
  updateAuthGate();
});

elements.navTabs.forEach((tab) => {
  tab.addEventListener("click", () => switchView(tab.dataset.view));
});

document.querySelectorAll("[data-jump]").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.jump));
});

elements.taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const payload = {
    title: elements.taskTitle.value.trim(),
    description: elements.taskDescription.value.trim(),
    owner: elements.taskOwner.value.trim(),
    projectId: elements.taskProject.value,
    parentId: elements.taskParent.value,
    tags: parseTags(elements.taskTags.value),
    priority: elements.taskPriority.value,
    minutes: Number(elements.taskMinutes.value),
    actualMinutes: Number(elements.taskActualMinutes.value) || 0,
    dueDate: elements.taskDate.value || todayIso()
  };

  if (editingTaskId) {
    const task = state.tasks.find((item) => item.id === editingTaskId);
    Object.assign(task, payload);
  } else {
    state.tasks.push({ id: makeId(), ...payload, done: false });
  }

  saveState();
  resetTaskForm();
  renderAll();
});

elements.taskCancel.addEventListener("click", resetTaskForm);
elements.taskFilter.addEventListener("change", renderTasks);
elements.taskSearch.addEventListener("input", renderTasks);

document.addEventListener("click", (event) => {
  const taskItem = event.target.closest("[data-task-id]");
  const blockItem = event.target.closest("[data-block-id]");
  const projectItem = event.target.closest("[data-project-id]");
  const memberItem = event.target.closest("[data-member-id]");
  const goalItem = event.target.closest("[data-goal-id]");
  const habitItem = event.target.closest("[data-habit-id]");
  const userItem = event.target.closest("[data-user-id]");
  const action = event.target.dataset.action;

  if (taskItem && event.target.matches('input[type="checkbox"]')) {
    const task = state.tasks.find((item) => item.id === taskItem.dataset.taskId);
    task.done = event.target.checked;
    saveState();
    renderAll();
  }

  if (taskItem && action === "edit-task") {
    const task = state.tasks.find((item) => item.id === taskItem.dataset.taskId);
    editingTaskId = task.id;
    elements.taskTitle.value = task.title;
    elements.taskDescription.value = task.description || "";
    elements.taskOwner.value = task.owner || "";
    renderProjectOptions(task.projectId || "");
    renderTaskParentOptions(task.parentId || "", task.id);
    elements.taskTags.value = (task.tags || []).join(", ");
    elements.taskPriority.value = task.priority;
    elements.taskDate.value = task.dueDate || todayIso();
    elements.taskMinutes.value = task.minutes;
    elements.taskActualMinutes.value = task.actualMinutes || 0;
    elements.taskSubmit.textContent = "保存任务";
    elements.taskCancel.classList.remove("hidden");
  }

  if (taskItem && action === "toggle-task-timer") {
    const task = state.tasks.find((item) => item.id === taskItem.dataset.taskId);
    const now = Date.now();
    if (state.activeTimer?.taskId === task.id) {
      const elapsed = Math.max(1, Math.round((now - state.activeTimer.startedAt) / 60000));
      task.actualMinutes = (Number(task.actualMinutes) || 0) + elapsed;
      state.activeTimer = null;
    } else {
      state.activeTimer = { taskId: task.id, startedAt: now };
    }
    saveState();
    renderAll();
  }

  if (taskItem && action === "delete-task") {
    const deletedTaskId = taskItem.dataset.taskId;
    state.tasks = state.tasks
      .filter((task) => task.id !== deletedTaskId)
      .map((task) => (task.parentId === deletedTaskId ? { ...task, parentId: "" } : task));
    saveState();
    renderAll();
  }

  if (blockItem && action === "edit-block") {
    const block = state.blocks.find((item) => item.id === blockItem.dataset.blockId);
    editingBlockId = block.id;
    elements.blockTitle.value = block.title;
    elements.blockStart.value = block.start;
    elements.blockEnd.value = block.end;
    elements.blockSubmit.textContent = "保存时间块";
    elements.blockCancel.classList.remove("hidden");
  }

  if (blockItem && action === "delete-block") {
    state.blocks = state.blocks.filter((block) => block.id !== blockItem.dataset.blockId);
    saveState();
    renderAll();
  }

  if (projectItem && action === "delete-project") {
    const deletedProjectId = projectItem.dataset.projectId;
    state.projects = state.projects.filter((project) => project.id !== deletedProjectId);
    state.tasks = state.tasks.map((task) => (task.projectId === deletedProjectId ? { ...task, projectId: "" } : task));
    saveState();
    renderAll();
  }

  if (memberItem && action === "delete-member") {
    state.members = state.members.filter((member) => member.id !== memberItem.dataset.memberId);
    saveState();
    renderAll();
  }

  if (goalItem && action === "goal-plus") {
    const goal = state.goals.find((item) => item.id === goalItem.dataset.goalId);
    goal.progress = Math.min(goal.target, goal.progress + 1);
    saveState();
    renderAll();
  }

  if (goalItem && action === "delete-goal") {
    state.goals = state.goals.filter((goal) => goal.id !== goalItem.dataset.goalId);
    saveState();
    renderAll();
  }

  if (habitItem && action === "check-habit") {
    const habit = state.habits.find((item) => item.id === habitItem.dataset.habitId);
    if (habit.lastCheckDate !== todayIso()) {
      habit.streak = (Number(habit.streak) || 0) + 1;
      habit.lastCheckDate = todayIso();
      saveState();
      renderAll();
    }
  }

  if (habitItem && action === "delete-habit") {
    state.habits = state.habits.filter((habit) => habit.id !== habitItem.dataset.habitId);
    saveState();
    renderAll();
  }

  if (userItem && action === "edit-user") {
    if (!isSuperAdmin()) {
      alert("只有超级管理员可以编辑用户");
      return;
    }
    const auth = loadAuth();
    const user = auth.users.find((item) => item.id === userItem.dataset.userId);
    editingUserId = user.id;
    elements.accountName.value = user.name;
    elements.accountUsername.value = user.username;
    elements.accountPassword.value = "";
    elements.accountDepartment.value = user.department || "";
    elements.accountPosition.value = user.position || "";
    elements.accountPhone.value = user.phone || "";
    elements.accountSubmit.textContent = "保存用户";
    elements.accountCancel.classList.remove("hidden");
  }

  if (userItem && action === "delete-user") {
    if (!isSuperAdmin()) {
      alert("只有超级管理员可以删除用户");
      return;
    }
    const auth = loadAuth();
    const user = auth.users.find((item) => item.id === userItem.dataset.userId);
    if (user.username === superAdminUsername) {
      alert("不能删除超级管理员");
      return;
    }
    if (auth.users.length <= 1) {
      alert("至少需要保留一个用户");
      return;
    }
    if (getCurrentUser() === user.username) {
      alert("不能删除当前登录用户");
      return;
    }
    auth.users = auth.users.filter((item) => item.id !== user.id);
    saveAuth(auth);
    resetUserForm();
    renderAll();
  }
});

elements.blockForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (elements.blockEnd.value <= elements.blockStart.value) {
    alert("结束时间必须晚于开始时间");
    return;
  }

  const payload = {
    title: elements.blockTitle.value.trim(),
    start: elements.blockStart.value,
    end: elements.blockEnd.value
  };

  if (editingBlockId) {
    const block = state.blocks.find((item) => item.id === editingBlockId);
    Object.assign(block, payload);
  } else {
    state.blocks.push({ id: makeId(), ...payload });
  }

  saveState();
  resetBlockForm();
  renderAll();
});

elements.blockCancel.addEventListener("click", resetBlockForm);

elements.projectForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.projects.push({
    id: makeId(),
    name: elements.projectName.value.trim(),
    client: elements.projectClient.value.trim()
  });
  elements.projectForm.reset();
  saveState();
  renderAll();
});

elements.memberForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.members.push({
    id: makeId(),
    name: elements.memberName.value.trim(),
    role: elements.memberRole.value
  });
  elements.memberForm.reset();
  saveState();
  renderAll();
});

elements.goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.goals.push({
    id: makeId(),
    title: elements.goalTitle.value.trim(),
    target: Math.max(1, Number(elements.goalTarget.value) || 1),
    progress: Math.max(0, Number(elements.goalProgress.value) || 0)
  });
  elements.goalForm.reset();
  elements.goalTarget.value = 10;
  elements.goalProgress.value = 0;
  saveState();
  renderAll();
});

elements.habitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.habits.push({
    id: makeId(),
    name: elements.habitName.value.trim(),
    streak: 0,
    lastCheckDate: ""
  });
  elements.habitForm.reset();
  saveState();
  renderAll();
});

elements.accountUserForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isSuperAdmin()) {
    alert("只有超级管理员可以新建或编辑用户");
    return;
  }
  const auth = loadAuth();
  const payload = {
    name: elements.accountName.value.trim(),
    username: elements.accountUsername.value.trim(),
    department: elements.accountDepartment.value.trim(),
    position: elements.accountPosition.value.trim(),
    phone: elements.accountPhone.value.trim(),
    updatedAt: new Date().toISOString()
  };
  const password = elements.accountPassword.value;

  if (!payload.name || !payload.username) {
    alert("姓名和用户名不能为空");
    return;
  }

  if (editingUserId) {
    const user = auth.users.find((item) => item.id === editingUserId);
    if (user.username === superAdminUsername && payload.username !== superAdminUsername) {
      alert("不能修改超级管理员用户名");
      return;
    }
    const duplicate = auth.users.some((item) => item.id !== editingUserId && item.username.toLowerCase() === payload.username.toLowerCase());
    if (duplicate) {
      alert("该用户名已存在");
      return;
    }
    const oldUsername = user.username;
    Object.assign(user, payload);
    if (password) {
      if (password.length < 6) {
        alert("密码至少需要 6 个字符");
        return;
      }
      user.passwordHash = hashPassword(payload.username, password);
    } else if (oldUsername.toLowerCase() !== payload.username.toLowerCase()) {
      alert("修改用户名时需要重新设置密码");
      return;
    }
    if (getCurrentUser() === oldUsername) {
      sessionStorage.setItem(sessionStorageKey, user.username);
    }
  } else {
    if (password.length < 6) {
      alert("新增用户密码至少需要 6 个字符");
      return;
    }
    if (auth.users.some((item) => item.username.toLowerCase() === payload.username.toLowerCase())) {
      alert("该用户名已存在");
      return;
    }
    auth.users.push({
      id: makeId(),
      ...payload,
      passwordHash: hashPassword(payload.username, password),
      createdAt: new Date().toISOString()
    });
  }

  saveAuth(auth);
  resetUserForm();
  renderAll();
  updateAuthGate();
});

elements.accountCancel.addEventListener("click", resetUserForm);

elements.focusMinutes.addEventListener("input", () => {
  elements.focusMinutesLabel.textContent = `${elements.focusMinutes.value} 分钟`;
  if (!timerId) {
    resetTimerFromInput();
  }
});

elements.startTimer.addEventListener("click", () => {
  if (timerId) {
    return;
  }

  timerId = setInterval(() => {
    timerSeconds -= 1;
    renderTimer();

    if (timerSeconds <= 0) {
      clearInterval(timerId);
      timerId = null;
      state.focusSessions += 1;
      saveState();
      renderAll();
      alert("本轮专注完成");
    }
  }, 1000);
});

elements.pauseTimer.addEventListener("click", () => {
  clearInterval(timerId);
  timerId = null;
});

elements.resetTimer.addEventListener("click", resetTimerFromInput);

elements.themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState();
  renderAll();
});

elements.resetDemo.addEventListener("click", () => {
  state = structuredClone(sampleState);
  saveState();
  resetTaskForm();
  resetBlockForm();
  resetTimerFromInput();
  renderAll();
});

elements.exportJson.addEventListener("click", () => {
  downloadText("time-management-data.json", JSON.stringify(state, null, 2), "application/json;charset=utf-8");
});

elements.exportCsv.addEventListener("click", () => {
  downloadText("time-management-tasks.csv", tasksToCsv(), "text/csv;charset=utf-8");
});

elements.importJson.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) {
    return;
  }

  try {
    const imported = JSON.parse(await file.text());
    state = normalizeState(imported);
    saveState();
    renderAll();
    alert("数据导入成功");
  } catch {
    alert("导入失败，请选择正确的 JSON 文件");
  } finally {
    elements.importJson.value = "";
  }
});

resetTaskForm();
resetBlockForm();
renderAll();
updateAuthGate();
