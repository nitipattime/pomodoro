import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTasks } from './useTasks';

beforeEach(() => {
  localStorage.clear();
});

describe('useTasks', () => {
  it('เริ่มต้นด้วย list ว่าง', () => {
    const { result } = renderHook(() => useTasks());
    expect(result.current.tasks).toEqual([]);
    expect(result.current.activeTaskId).toBeNull();
  });

  it('addTask เพิ่มงานพร้อม sessions = 0', () => {
    const { result } = renderHook(() => useTasks());
    act(() => result.current.addTask('อ่านหนังสือ'));
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0]).toMatchObject({
      title: 'อ่านหนังสือ',
      sessions: 0,
    });
  });

  it('addTask ไม่เพิ่มงานว่าง / ช่องว่างล้วน', () => {
    const { result } = renderHook(() => useTasks());
    act(() => result.current.addTask('   '));
    act(() => result.current.addTask(''));
    expect(result.current.tasks).toHaveLength(0);
  });

  it('removeTask ลบงานออก', () => {
    const { result } = renderHook(() => useTasks());
    act(() => result.current.addTask('งาน A'));
    const id = result.current.tasks[0].id;
    act(() => result.current.removeTask(id));
    expect(result.current.tasks).toHaveLength(0);
  });

  it('selectTask ตั้ง active และกดซ้ำเพื่อยกเลิก', () => {
    const { result } = renderHook(() => useTasks());
    act(() => result.current.addTask('งาน A'));
    const id = result.current.tasks[0].id;

    act(() => result.current.selectTask(id));
    expect(result.current.activeTaskId).toBe(id);

    act(() => result.current.selectTask(id));
    expect(result.current.activeTaskId).toBeNull();
  });

  it('removeTask ที่เป็น active เคลียร์ activeTaskId', () => {
    const { result } = renderHook(() => useTasks());
    act(() => result.current.addTask('งาน A'));
    const id = result.current.tasks[0].id;
    act(() => result.current.selectTask(id));
    act(() => result.current.removeTask(id));
    expect(result.current.activeTaskId).toBeNull();
  });

  it('incrementActiveTaskSessions เพิ่ม session ให้เฉพาะงานที่ active', () => {
    const { result } = renderHook(() => useTasks());
    act(() => {
      result.current.addTask('งาน A');
      result.current.addTask('งาน B');
    });
    const idA = result.current.tasks[0].id;
    act(() => result.current.selectTask(idA));
    act(() => result.current.incrementActiveTaskSessions());

    expect(result.current.tasks[0].sessions).toBe(1);
    expect(result.current.tasks[1].sessions).toBe(0);
  });

  it('incrementActiveTaskSessions ไม่ทำอะไรเมื่อไม่มี active task', () => {
    const { result } = renderHook(() => useTasks());
    act(() => result.current.addTask('งาน A'));
    act(() => result.current.incrementActiveTaskSessions());
    expect(result.current.tasks[0].sessions).toBe(0);
  });

  it('persist ลง localStorage แล้วโหลดกลับได้', () => {
    const first = renderHook(() => useTasks());
    act(() => first.result.current.addTask('งานที่เซฟไว้'));
    first.unmount();

    const second = renderHook(() => useTasks());
    expect(second.result.current.tasks).toHaveLength(1);
    expect(second.result.current.tasks[0].title).toBe('งานที่เซฟไว้');
  });
});
