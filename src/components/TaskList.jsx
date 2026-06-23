import { useState } from 'react';

// controlled component — state ทั้งหมดมาจาก useTasks ผ่าน props
export default function TaskList({
  tasks,
  activeTaskId,
  onAdd,
  onRemove,
  onSelect,
}) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(draft);
    setDraft('');
  };

  return (
    <section className="tasklist">
      <h2 className="tasklist__title">Tasks</h2>

      <form className="tasklist__form" onSubmit={handleSubmit}>
        <input
          className="tasklist__input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="เพิ่มงานใหม่…"
          aria-label="New task"
        />
        <button type="submit" className="btn btn--primary tasklist__add">
          Add
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="tasklist__empty">ยังไม่มีงาน — เพิ่มงานเพื่อเริ่มจับเวลา</p>
      ) : (
        <ul className="tasklist__items">
          {tasks.map((task) => (
            <li
              key={task.id}
              className={`task ${task.id === activeTaskId ? 'is-active' : ''}`}
            >
              <button
                type="button"
                className="task__select"
                aria-pressed={task.id === activeTaskId}
                onClick={() => onSelect(task.id)}
                title="เลือกเป็นงานที่กำลังทำ"
              >
                <span className="task__title">{task.title}</span>
                <span className="task__sessions" title="จำนวน pomodoro ที่ทำกับงานนี้">
                  🍅 {task.sessions}
                </span>
              </button>
              <button
                type="button"
                className="task__remove"
                aria-label={`ลบ ${task.title}`}
                onClick={() => onRemove(task.id)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
