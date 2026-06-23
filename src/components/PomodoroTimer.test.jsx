import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import PomodoroTimer from './PomodoroTimer';

// Web Audio API ไม่มีใน jsdom — mock ไว้
beforeEach(() => {
  const oscillator = {
    type: '',
    frequency: { value: 0 },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const gain = {
    gain: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  };
  class FakeAudioContext {
    state = 'running';
    currentTime = 0;
    destination = {};
    createOscillator = () => oscillator;
    createGain = () => gain;
    resume = vi.fn();
    close = vi.fn();
  }
  window.AudioContext = FakeAudioContext;
});

describe('PomodoroTimer', () => {
  it('แสดงเวลาเริ่มต้น 25:00 และ mode Focus เป็น active', () => {
    render(<PomodoroTimer />);
    expect(screen.getByText('25:00')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Focus' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('นับถอยหลังเมื่อกด Start', () => {
    vi.useFakeTimers();
    render(<PomodoroTimer />);

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText('24:57')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('ปุ่มเปลี่ยนเป็น Pause หลังกด Start', () => {
    render(<PomodoroTimer />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
  });

  it('Reset คืนเวลากลับไปจุดเริ่ม', () => {
    vi.useFakeTimers();
    render(<PomodoroTimer />);

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));

    expect(screen.getByText('25:00')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('สลับไป Short Break ได้เมื่อกด tab', () => {
    render(<PomodoroTimer />);
    fireEvent.click(screen.getByRole('tab', { name: 'Short Break' }));
    expect(screen.getByText('05:00')).toBeInTheDocument();
  });
});
