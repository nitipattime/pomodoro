import { useEffect, useCallback } from 'react';
import { MODES, formatTime } from '../lib/timer';
import { useTimer } from '../hooks/useTimer';
import { useSound } from '../hooks/useSound';
import { useTasks } from '../hooks/useTasks';
import ProgressRing from './ProgressRing';
import TaskList from './TaskList';

export default function PomodoroTimer() {
  const { playChime, unlock } = useSound();
  const {
    tasks,
    activeTaskId,
    addTask,
    removeTask,
    selectTask,
    incrementActiveTaskSessions,
  } = useTasks();

  // หมดเวลา: เล่นเสียงเสมอ + ถ้าเป็นรอบ work ให้ +1 session ให้งานที่กำลังทำ
  const handleComplete = useCallback(
    (completedMode) => {
      playChime();
      if (completedMode === 'work') {
        incrementActiveTaskSessions();
      }
    },
    [playChime, incrementActiveTaskSessions]
  );

  const {
    mode,
    secondsLeft,
    isRunning,
    completedSessions,
    progress,
    start,
    pause,
    reset,
    switchMode,
  } = useTimer({ onComplete: handleComplete });

  const activeColor = MODES[mode].color;
  const activeTask = tasks.find((t) => t.id === activeTaskId) ?? null;

  // เปลี่ยนสี accent ตาม mode
  useEffect(() => {
    document.body.style.setProperty('--accent', activeColor);
  }, [activeColor]);

  const handleStart = () => {
    unlock(); // ปลดล็อกเสียงตอนกดปุ่มครั้งแรก
    start();
  };

  return (
    <div className="app">
      <main className="pomodoro">
        <h1 className="pomodoro__title">🍅 Pomodoro</h1>

        <div className="mode-tabs" role="tablist">
          {Object.entries(MODES).map(([key, { label }]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              className={`mode-tab ${mode === key ? 'is-active' : ''}`}
              onClick={() => switchMode(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <ProgressRing progress={progress} color={activeColor}>
          <div className="timer-display">
            <span className="timer-display__time">{formatTime(secondsLeft)}</span>
            <span className="timer-display__label">{MODES[mode].label}</span>
          </div>
        </ProgressRing>

        <div className="controls">
          {isRunning ? (
            <button type="button" className="btn btn--primary" onClick={pause}>
              Pause
            </button>
          ) : (
            <button type="button" className="btn btn--primary" onClick={handleStart}>
              Start
            </button>
          )}
          <button type="button" className="btn btn--ghost" onClick={reset}>
            Reset
          </button>
        </div>

        <p className="active-task">
          {activeTask ? (
            <>กำลังทำ: <strong>{activeTask.title}</strong></>
          ) : (
            <span className="active-task--none">เลือกงานด้านล่างเพื่อนับ session</span>
          )}
        </p>

        <p className="session-count">
          Sessions completed: <strong>{completedSessions}</strong>
        </p>
      </main>

      <TaskList
        tasks={tasks}
        activeTaskId={activeTaskId}
        onAdd={addTask}
        onRemove={removeTask}
        onSelect={selectTask}
      />
    </div>
  );
}
