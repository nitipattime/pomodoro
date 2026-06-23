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

  // เสียง "ติ๊ง" สามจังหวะ
  const playChime = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const start = ctx.currentTime;
    const beeps = [
      { at: 0, freq: 880 },
      { at: 0.18, freq: 1046 },
      { at: 0.36, freq: 1318 },
    ];

    beeps.forEach(({ at, freq }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const t = start + at;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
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
