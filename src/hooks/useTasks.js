import { useState, useEffect, useCallback } from 'react';
import {
  loadTasks,
  saveTasks,
  loadActiveTaskId,
  saveActiveTaskId,
} from '../lib/storage';

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `t_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
}

// จัดการ task list + งานที่กำลังทำ (active task)
// แต่ละ task เก็บจำนวน work session ที่ทำสำเร็จตอนเป็น active อยู่
export function useTasks() {
  const [tasks, setTasks] = useState(() => loadTasks());
  const [activeTaskId, setActiveTaskId] = useState(() => loadActiveTaskId());

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveActiveTaskId(activeTaskId);
  }, [activeTaskId]);

  const addTask = useCallback((title) => {
    const trimmed = (title ?? '').trim();
    if (!trimmed) return;
    setTasks((prev) => [
      ...prev,
      { id: makeId(), title: trimmed, sessions: 0 },
    ]);
  }, []);

  const removeTask = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setActiveTaskId((current) => (current === id ? null : current));
  }, []);

  const selectTask = useCallback((id) => {
    // กดงานเดิมซ้ำ = ยกเลิกการเลือก
    setActiveTaskId((current) => (current === id ? null : id));
  }, []);

  // เพิ่ม session ให้งานที่กำลังทำ — เรียกเมื่อ work pomodoro จบ
  const incrementActiveTaskSessions = useCallback(() => {
    if (!activeTaskId) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === activeTaskId ? { ...t, sessions: t.sessions + 1 } : t
      )
    );
  }, [activeTaskId]);

  return {
    tasks,
    activeTaskId,
    addTask,
    removeTask,
    selectTask,
    incrementActiveTaskSessions,
  };
}
