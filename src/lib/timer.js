// Pure timer logic — ไม่มี React dependency

export const MODES = {
  work: { label: 'Focus', duration: 25 * 60, color: '#e8554e' },
  shortBreak: { label: 'Short Break', duration: 5 * 60, color: '#4a9d8f' },
  longBreak: { label: 'Long Break', duration: 15 * 60, color: '#4a6fa5' },
};

// ทำงานครบกี่ work session ถึงจะได้ long break
export const SESSIONS_BEFORE_LONG_BREAK = 4;

export function getDuration(mode) {
  return MODES[mode]?.duration ?? MODES.work.duration;
}

// หา mode ถัดไปแบบอัตโนมัติ
// work -> break (long ทุก ๆ SESSIONS_BEFORE_LONG_BREAK ครั้ง), break -> work
// completedWorkSessions = จำนวน work ที่ทำเสร็จแล้ว "รวม" รอบที่เพิ่งจบ
export function getNextMode(currentMode, completedWorkSessions) {
  if (currentMode === 'work') {
    const earnedLongBreak =
      completedWorkSessions > 0 &&
      completedWorkSessions % SESSIONS_BEFORE_LONG_BREAK === 0;
    return earnedLongBreak ? 'longBreak' : 'shortBreak';
  }
  return 'work';
}

// แปลงวินาทีเป็น "MM:SS"
export function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// ความคืบหน้า 0..1 (เวลาที่ผ่านไปแล้ว)
export function getProgress(secondsLeft, mode) {
  const total = getDuration(mode);
  if (total <= 0) return 0;
  const elapsed = total - secondsLeft;
  return Math.min(1, Math.max(0, elapsed / total));
}
