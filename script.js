const storageKey = "time-management-system-state";

const sampleState = {
  tasks: [
    { id: crypto.randomUUID(), title: "整理本周工作目标", priority: "high", minutes: 45, done: false },
    { id: crypto.randomUUID(), title: "回复重要邮件", priority: "medium", minutes: 30, done: true },
    { id: crypto.randomUUID(), title: "阅读行业资料", priority: "low", minutes: 25, done: false }
  ],
  blocks: [
    { id: crypto.randomUUID(), title: "深度工作", start: "09:00", end: "10:30" },
    { id: crypto.randomUUID(), title: "会议与沟通", start: "11:00", end: "12:00" },
    { id: crypto.randomUUID(), title: "复盘与计划", start: "17:00", end: "17:30" }
  ],
  focusSessions: 0
};

let state = loadState();
let timerSeconds = 25 * 60;
let timerId = null;

const elements = {
  navTabs: document.querySelectorAll(".nav-tab"),
  views: document.querySelectorAll(".view"),
  viewTitle: document.getElementById("viewTitle"),
  todayLabel: document.getElementById("todayLabel"),
  resetDemo: document.getElementById("resetDemo"),
  totalTasks: document.getElementById("totalTasks"),
  doneTasks: document.getElementById("doneTasks"),
  plannedHours: document.getElementById("plannedHours"),
  focusCount: document.getElementById("focusCount"),
  sidebarRate: document.getElementById("sidebarRate"),
  sidebarProgress: document.getElementById("sidebarProgress"),
  priorityList: document.getElementById("priorityList"),
  timelinePreview: document.getElementById("timelinePreview"),
  taskForm: document.getElementById("taskForm"),
  taskTitle: document.getElementById("taskTitle"),
  taskPriority: document.getElementById("taskPriority"),
  taskMinutes: document.getElementById("taskMinutes"),
  taskFilter: document.getElementById("taskFilter"),
  taskList: document.getElementById("taskList"),
  blockForm: document.getElementById("blockForm"),
  blockTitle: document.getElementById("blockTitle"),
  blockStart: document.getElementById("blockStart"),
  blockEnd: document.getElementById("blockEnd"),
  scheduleTimeline: document.getElementById("scheduleTimeline"),
  focusTask: document.getElementById("focusTask"),
  timerDisplay: document.getElementById("timerDisplay"),
  startTimer: document.getElementById("startTimer"),
  pauseTimer: document.getElementById("pauseTimer"),
  resetTimer: document.getElementById("resetTimer"),
  focusMinutes: document.getElementById("focusMinutes"),
  focusMinutesLabel: document.getElementById("focusMinutesLabel")
};

const viewNames = {
  dashboard: "总览",
  tasks: "任务",
  schedule: "日程",
  focus: "专注"
};

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    return structuredClone(sampleState);
  }

  try {
    return JSON.parse(saved);
  } catch {
    return structuredClone(sampleState);
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function switchView(viewId) {
  elements.navTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.view === viewId));
  elements.views.forEach((view) => view.classList.toggle("active", view.id === viewId));
  elements.viewTitle.textContent = viewNames[viewId];
}

function priorityLabel(priority) {
  return { high: "高", medium: "中", low: "低" }[priority] || "中";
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
  const tasks = state.tasks
    .filter((task) => filter === "all" || (filter === "done" ? task.done : !task.done))
    .sort((a, b) => Number(a.done) - Number(b.done) || priorityRank(a.priority) - priorityRank(b.priority));

  elements.taskList.innerHTML = tasks.length ? tasks.map(taskTemplate).join("") : emptyTemplate("暂无任务");

  const priorityTasks = state.tasks
    .filter((task) => !task.done)
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority))
    .slice(0, 5);
  elements.priorityList.innerHTML = priorityTasks.length ? priorityTasks.map(taskTemplate).join("") : emptyTemplate("当前没有未完成任务");

  elements.focusTask.innerHTML = state.tasks
    .filter((task) => !task.done)
    .map((task) => `<option value="${task.id}">${escapeHtml(task.title)}</option>`)
    .join("");

  if (!elements.focusTask.innerHTML) {
    elements.focusTask.innerHTML = `<option value="">暂无可专注任务</option>`;
  }
}

function taskTemplate(task) {
  return `
    <li class="task-item ${task.done ? "done" : ""}" data-task-id="${task.id}">
      <input type="checkbox" ${task.done ? "checked" : ""} aria-label="切换完成状态" />
      <div>
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="task-meta">预计 ${task.minutes} 分钟</div>
      </div>
      <span class="priority ${task.priority}">${priorityLabel(task.priority)}</span>
      <button class="icon-button" type="button" aria-label="删除任务">×</button>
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
      <button class="icon-button" type="button" aria-label="删除时间块">×</button>
    </div>
  `;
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

function renderAll() {
  elements.todayLabel.textContent = new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "full"
  }).format(new Date());
  renderStats();
  renderTasks();
  renderBlocks();
  renderTimer();
}

elements.navTabs.forEach((tab) => {
  tab.addEventListener("click", () => switchView(tab.dataset.view));
});

document.querySelectorAll("[data-jump]").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.jump));
});

elements.taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.tasks.push({
    id: crypto.randomUUID(),
    title: elements.taskTitle.value.trim(),
    priority: elements.taskPriority.value,
    minutes: Number(elements.taskMinutes.value),
    done: false
  });
  elements.taskForm.reset();
  elements.taskMinutes.value = 30;
  saveState();
  renderAll();
});

elements.taskFilter.addEventListener("change", renderTasks);

document.addEventListener("click", (event) => {
  const taskItem = event.target.closest("[data-task-id]");
  const blockItem = event.target.closest("[data-block-id]");

  if (taskItem && event.target.matches('input[type="checkbox"]')) {
    const task = state.tasks.find((item) => item.id === taskItem.dataset.taskId);
    task.done = event.target.checked;
    saveState();
    renderAll();
  }

  if (taskItem && event.target.matches(".icon-button")) {
    state.tasks = state.tasks.filter((task) => task.id !== taskItem.dataset.taskId);
    saveState();
    renderAll();
  }

  if (blockItem && event.target.matches(".icon-button")) {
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

  state.blocks.push({
    id: crypto.randomUUID(),
    title: elements.blockTitle.value.trim(),
    start: elements.blockStart.value,
    end: elements.blockEnd.value
  });
  elements.blockForm.reset();
  elements.blockStart.value = "09:00";
  elements.blockEnd.value = "10:00";
  saveState();
  renderAll();
});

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

elements.resetDemo.addEventListener("click", () => {
  state = structuredClone(sampleState);
  saveState();
  resetTimerFromInput();
  renderAll();
});

renderAll();
