import { useState, useEffect, useRef, useCallback } from 'react';
import { getDuration, getNextMode, getProgress } from '../lib/timer';
import { loadState, saveState } from '../lib/storage';

// state machine ของ timer ทั้งหมดอยู่ที่นี่ — component ไม่ต้องรู้เรื่องเวลา
export function useTimer({ onComplete } = {}) {
  const persisted = loadState();
  const initialMode = persisted?.mode ?? 'work';

  const [mode, setMode] = useState(initialMode);
  const [secondsLeft, setSecondsLeft] = useState(
    persisted?.secondsLeft ?? getDuration(initialMode)
  );
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(
    persisted?.completedSessions ?? 0
  );

  // เก็บ onComplete ไว้ใน ref กัน effect re-run เวลา callback เปลี่ยน reference
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // persist ทุกครั้งที่ state สำคัญเปลี่ยน
  useEffect(() => {
    saveState({ mode, secondsLeft, completedSessions });
  }, [mode, secondsLeft, completedSessions]);

  // เดินนาฬิกา
  useEffect(() => {
    if (!isRunning) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  // หมดเวลา -> เด้ง mode ถัดไปอัตโนมัติ
  useEffect(() => {
    if (secondsLeft > 0) return;

    setIsRunning(false);
    onCompleteRef.current?.(mode);

    const nextCompleted =
      mode === 'work' ? completedSessions + 1 : completedSessions;
    const next = getNextMode(mode, nextCompleted);

    setCompletedSessions(nextCompleted);
    setMode(next);
    setSecondsLeft(getDuration(next));
  }, [secondsLeft, mode, completedSessions]);

  const start = useCallback(() => setIsRunning(true), []);

  const pause = useCallback(() => setIsRunning(false), []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(getDuration(mode));
  }, [mode]);

  // สลับ mode เอง (ผู้ใช้กดเลือก)
  const switchMode = useCallback((nextMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(getDuration(nextMode));
  }, []);

  return {
    mode,
    secondsLeft,
    isRunning,
    completedSessions,
    progress: getProgress(secondsLeft, mode),
    start,
    pause,
    reset,
    switchMode,
  };
}
