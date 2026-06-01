const storageKey = "time-management-system-state-v2";
const legacyStorageKey = "time-management-system-state";
const authStorageKey = "time-management-system-auth-v1";
const sessionStorageKey = "time-management-system-current-user";
const licenseSecret = "TIME_MANAGER_2026";

const sampleState = {
  tasks: [
    {
      id: makeId(),
      title: "整理本周工作目标",
      description: "梳理本周关键事项，拆分成可执行任务。",
      owner: "张三",
      parentId: "",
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
      parentId: "",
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
      parentId: "",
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
  focusSessions: 0,
  theme: "light"
};

let state = loadState();
let editingTaskId = null;
let editingBlockId = null;
let timerSeconds = 25 * 60;
let timerId = null;

const elements = {
  authScreen: document.getElementById("authScreen"),
  authTitle: document.getElementById("authTitle"),
  authMessage: document.getElementById("authMessage"),
  licenseForm: document.getElementById("licenseForm"),
  licenseOwner: document.getElementById("licenseOwner"),
  licenseKey: document.getElementById("licenseKey"),
  registerForm: document.getElementById("registerForm"),
  registerUsername: document.getElementById("registerUsername"),
  registerPassword: document.getElementById("registerPassword"),
  registerPasswordConfirm: document.getElementById("registerPasswordConfirm"),
  loginForm: document.getElementById("loginForm"),
  loginUsername: document.getElementById("loginUsername"),
  loginPassword: document.getElementById("loginPassword"),
  showRegister: document.getElementById("showRegister"),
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
  sidebarRate: document.getElementById("sidebarRate"),
  sidebarProgress: document.getElementById("sidebarProgress"),
  priorityList: document.getElementById("priorityList"),
  timelinePreview: document.getElementById("timelinePreview"),
  priorityChart: document.getElementById("priorityChart"),
  taskForm: document.getElementById("taskForm"),
  taskTitle: document.getElementById("taskTitle"),
  taskOwner: document.getElementById("taskOwner"),
  taskParent: document.getElementById("taskParent"),
  taskPriority: document.getElementById("taskPriority"),
  taskDate: document.getElementById("taskDate"),
  taskMinutes: document.getElementById("taskMinutes"),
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
  focus: "专注",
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
    return { license: null, users: [] };
  }

  try {
    const parsed = JSON.parse(saved);
    return {
      license: parsed.license || null,
      users: Array.isArray(parsed.users) ? parsed.users : []
    };
  } catch {
    return { license: null, users: [] };
  }
}

function saveAuth(auth) {
  localStorage.setItem(authStorageKey, JSON.stringify(auth));
}

function normalizeLicense(value) {
  return String(value).replace(/[^a-fA-F0-9]/g, "").toUpperCase();
}

function createLicense(owner) {
  return md5(`${licenseSecret}:${owner.trim().toLowerCase()}`).toUpperCase();
}

function hashPassword(username, password) {
  return md5(`${username.trim().toLowerCase()}:${password}`);
}

function getCurrentUser() {
  return sessionStorage.getItem(sessionStorageKey);
}

function setAuthMessage(message, type = "error") {
  elements.authMessage.textContent = message;
  elements.authMessage.dataset.type = type;
}

function showAuthForm(mode) {
  elements.licenseForm.classList.toggle("hidden", mode !== "license");
  elements.registerForm.classList.toggle("hidden", mode !== "register");
  elements.loginForm.classList.toggle("hidden", mode !== "login");
  elements.authTitle.textContent = {
    license: "系统激活",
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

  if (!auth.license) {
    showAuthForm("license");
  } else if (!auth.users.length) {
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
        parentId: task.parentId || "",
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

  return {
    tasks: normalizedTasks,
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

function renderStats() {
  const total = state.tasks.length;
  const done = state.tasks.filter((task) => task.done).length;
  const rate = total ? Math.round((done / total) * 100) : 0;
  const plannedMinutes = state.blocks.reduce((sum, block) => sum + minutesBetween(block.start, block.end), 0);

  elements.totalTasks.textContent = total;
  elements.doneTasks.textContent = done;
  elements.plannedHours.textContent = formatHours(plannedMinutes);
  elements.focusCount.textContent = state.focusSessions;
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
      const searchable = `${task.title} ${task.description || ""} ${task.owner || ""} ${parentTitle}`.toLowerCase();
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
  const parentText = parentTask ? ` · 上级：${escapeHtml(parentTask.title)}` : "";
  const description = task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : "";
  const levelStyle = `style="--task-level: ${Math.min(level, 6)}"`;

  return `
    <li class="task-item ${task.done ? "done" : ""}${overdueClass}" data-task-id="${task.id}" ${levelStyle}>
      <input type="checkbox" ${task.done ? "checked" : ""} aria-label="切换完成状态" />
      <div>
        <div class="task-title">${escapeHtml(task.title)}</div>
        ${description}
        <div class="task-meta">${ownerText}${parentText} · 预计 ${task.minutes} 分钟 · ${dateText}</div>
      </div>
      <span class="priority ${task.priority}">${priorityLabel(task.priority)}</span>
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
  const header = ["任务名称", "上级任务", "任务描述", "责任人", "优先级", "预计分钟", "截止日期", "是否完成"];
  const rows = state.tasks.map((task) => [
    task.title,
    getTaskById(task.parentId)?.title || "",
    task.description || "",
    task.owner || "",
    priorityName(task.priority),
    task.minutes,
    task.dueDate || "",
    task.done ? "是" : "否"
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

elements.licenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const owner = elements.licenseOwner.value.trim();
  const inputKey = normalizeLicense(elements.licenseKey.value);
  const expectedKey = createLicense(owner);

  if (!owner) {
    setAuthMessage("请输入授权对象");
    return;
  }

  if (inputKey !== expectedKey) {
    setAuthMessage("License 不正确，请检查授权对象和 license 是否匹配");
    return;
  }

  const auth = loadAuth();
  auth.license = {
    owner,
    key: formatLicenseKey(expectedKey),
    activatedAt: new Date().toISOString()
  };
  saveAuth(auth);
  showAuthForm("register");
  setAuthMessage("激活成功，请注册第一个账号", "success");
});

elements.registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = elements.registerUsername.value.trim();
  const password = elements.registerPassword.value;
  const confirmPassword = elements.registerPasswordConfirm.value;
  const auth = loadAuth();

  if (!auth.license) {
    showAuthForm("license");
    setAuthMessage("请先激活系统");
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
    username,
    passwordHash: hashPassword(username, password),
    createdAt: new Date().toISOString()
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

elements.showRegister.addEventListener("click", () => {
  showAuthForm("register");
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
    parentId: elements.taskParent.value,
    priority: elements.taskPriority.value,
    minutes: Number(elements.taskMinutes.value),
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
    renderTaskParentOptions(task.parentId || "", task.id);
    elements.taskPriority.value = task.priority;
    elements.taskDate.value = task.dueDate || todayIso();
    elements.taskMinutes.value = task.minutes;
    elements.taskSubmit.textContent = "保存任务";
    elements.taskCancel.classList.remove("hidden");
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
