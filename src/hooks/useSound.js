import { useRef, useCallback, useEffect } from 'react';

// เสียงแจ้งเตือนด้วย Web Audio API — ไม่ต้องโหลดไฟล์เสียง
export function useSound() {
  const ctxRef = useRef(null);

  const getContext = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    return ctxRef.current;
  };

  // เล่นโน้ตระฆังหนึ่งตัว — fundamental + overtone ให้มีเนื้อเสียงแบบระฆังจริง
  const playBell = (ctx, freq, at, duration, peak) => {
    const t = ctx.currentTime + at;
    // overtone partials ของระฆัง (ความถี่สัมพัทธ์ + ความดังสัมพัทธ์)
    const partials = [
      { mult: 1, gain: 1 },
      { mult: 2.0, gain: 0.5 },
      { mult: 3.0, gain: 0.25 },
      { mult: 4.2, gain: 0.12 },
    ];

    partials.forEach(({ mult, gain: g }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;

      const level = peak * g;
      // attack เร็วมาก แล้ว decay แบบ exponential เหมือนระฆังจริง
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.05);
    });
  };

  // เสียงแจ้งเตือน "หมดเวลา" — โมทีฟ ding-dong ของระฆัง เล่นซ้ำ 2 รอบ
  const playChime = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    // ding (สูง) -> dong (ต่ำ) สองรอบ แบบออดแจ้งเตือน
    const E5 = 659.25;
    const C5 = 523.25;
    const pattern = [
      { freq: E5, at: 0.0, dur: 0.7, peak: 0.3 },
      { freq: C5, at: 0.28, dur: 1.1, peak: 0.32 },
      { freq: E5, at: 0.95, dur: 0.7, peak: 0.3 },
      { freq: C5, at: 1.23, dur: 1.4, peak: 0.32 },
    ];

    pattern.forEach(({ freq, at, dur, peak }) => {
      playBell(ctx, freq, at, dur, peak);
    });
  }, []);

  // ปลดล็อก AudioContext หลัง user interaction แรก (นโยบาย autoplay ของ browser)
  const unlock = useCallback(() => {
    const ctx = getContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }, []);

  // ปิด context ตอน unmount
  useEffect(() => {
    return () => {
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close();
      }
    };
  }, []);

  return { playChime, unlock };
}
