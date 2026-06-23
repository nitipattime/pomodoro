import { describe, it, expect } from 'vitest';
import {
  MODES,
  getDuration,
  getNextMode,
  formatTime,
  getProgress,
} from './timer';

describe('getDuration', () => {
  it('คืนค่าตาม mode', () => {
    expect(getDuration('work')).toBe(25 * 60);
    expect(getDuration('shortBreak')).toBe(5 * 60);
    expect(getDuration('longBreak')).toBe(15 * 60);
  });

  it('fallback เป็น work เมื่อ mode ไม่รู้จัก', () => {
    expect(getDuration('???')).toBe(MODES.work.duration);
  });
});

describe('getNextMode', () => {
  it('work -> shortBreak เมื่อยังไม่ครบ 4 รอบ', () => {
    expect(getNextMode('work', 1)).toBe('shortBreak');
    expect(getNextMode('work', 2)).toBe('shortBreak');
    expect(getNextMode('work', 3)).toBe('shortBreak');
  });

  it('work -> longBreak ทุก ๆ 4 รอบ', () => {
    expect(getNextMode('work', 4)).toBe('longBreak');
    expect(getNextMode('work', 8)).toBe('longBreak');
  });

  it('break -> work เสมอ', () => {
    expect(getNextMode('shortBreak', 2)).toBe('work');
    expect(getNextMode('longBreak', 4)).toBe('work');
  });
});

describe('formatTime', () => {
  it('จัดรูปแบบ MM:SS', () => {
    expect(formatTime(1500)).toBe('25:00');
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(0)).toBe('00:00');
  });

  it('กันค่าติดลบ', () => {
    expect(formatTime(-10)).toBe('00:00');
  });
});

describe('getProgress', () => {
  it('0 เมื่อยังไม่เริ่ม', () => {
    expect(getProgress(1500, 'work')).toBe(0);
  });

  it('0.5 เมื่อผ่านไปครึ่งทาง', () => {
    expect(getProgress(750, 'work')).toBeCloseTo(0.5);
  });

  it('1 เมื่อหมดเวลา', () => {
    expect(getProgress(0, 'work')).toBe(1);
  });
});
