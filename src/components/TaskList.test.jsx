import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TaskList from './TaskList';

const sampleTasks = [
  { id: '1', title: 'งาน A', sessions: 2 },
  { id: '2', title: 'งาน B', sessions: 0 },
];

function setup(props = {}) {
  const handlers = {
    onAdd: vi.fn(),
    onRemove: vi.fn(),
    onSelect: vi.fn(),
  };
  render(
    <TaskList
      tasks={sampleTasks}
      activeTaskId={null}
      {...handlers}
      {...props}
    />
  );
  return handlers;
}

describe('TaskList', () => {
  it('แสดงข้อความว่างเมื่อไม่มีงาน', () => {
    render(
      <TaskList tasks={[]} activeTaskId={null} onAdd={() => {}} onRemove={() => {}} onSelect={() => {}} />
    );
    expect(screen.getByText(/ยังไม่มีงาน/)).toBeInTheDocument();
  });

  it('แสดงรายการงานพร้อมจำนวน session', () => {
    setup();
    expect(screen.getByText('งาน A')).toBeInTheDocument();
    expect(screen.getByText('🍅 2')).toBeInTheDocument();
  });

  it('พิมพ์แล้วกด Add เรียก onAdd ด้วยข้อความที่กรอก', () => {
    const { onAdd } = setup();
    fireEvent.change(screen.getByLabelText('New task'), {
      target: { value: 'งานใหม่' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(onAdd).toHaveBeenCalledWith('งานใหม่');
  });

  it('กดงานเรียก onSelect ด้วย id', () => {
    const { onSelect } = setup();
    fireEvent.click(screen.getByText('งาน A'));
    expect(onSelect).toHaveBeenCalledWith('1');
  });

  it('กดปุ่มลบเรียก onRemove ด้วย id', () => {
    const { onRemove } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'ลบ งาน A' }));
    expect(onRemove).toHaveBeenCalledWith('1');
  });

  it('งานที่ active มี aria-pressed = true', () => {
    setup({ activeTaskId: '1' });
    const selectBtn = screen.getByText('งาน A').closest('button');
    expect(selectBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
