import { describe, it, expect, beforeEach } from 'vitest';
import { loadState, saveState, clearState } from './storage';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('คืน null เมื่อยังไม่มีอะไรเก็บไว้', () => {
    expect(loadState()).toBeNull();
  });

  it('save แล้ว load ได้ค่าเดิม', () => {
    const state = { mode: 'work', secondsLeft: 1200, completedSessions: 3 };
    saveState(state);
    expect(loadState()).toEqual(state);
  });

  it('clear ลบ state', () => {
    saveState({ mode: 'work', secondsLeft: 10, completedSessions: 0 });
    clearState();
    expect(loadState()).toBeNull();
  });

  it('คืน null เมื่อข้อมูลเสีย (parse ไม่ได้)', () => {
    localStorage.setItem('pomodoro-state', '{not valid json');
    expect(loadState()).toBeNull();
  });
});
