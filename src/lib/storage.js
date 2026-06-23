// localStorage wrapper — กันพังเมื่อ storage ใช้ไม่ได้ (private mode / SSR)

const STATE_KEY = 'pomodoro-state';
const TASKS_KEY = 'pomodoro-tasks';
const ACTIVE_TASK_KEY = 'pomodoro-active-task';

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // เงียบไว้ — การเซฟไม่ควรทำให้แอปพัง
  }
}

function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // เงียบไว้
  }
}

// ---- timer state ----
export function loadState() {
  return read(STATE_KEY);
}

export function saveState(state) {
  write(STATE_KEY, state);
}

export function clearState() {
  remove(STATE_KEY);
}

// ---- tasks ----
export function loadTasks() {
  const tasks = read(TASKS_KEY);
  return Array.isArray(tasks) ? tasks : [];
}

export function saveTasks(tasks) {
  write(TASKS_KEY, tasks);
}

export function loadActiveTaskId() {
  return read(ACTIVE_TASK_KEY);
}

export function saveActiveTaskId(id) {
  write(ACTIVE_TASK_KEY, id);
}
