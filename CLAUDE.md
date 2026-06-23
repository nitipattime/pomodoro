# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Pomodoro Timer

## Stack
- React 18 + Vite (JavaScript — ไม่ใช้ TypeScript)
- Vanilla CSS ไม่ใช้ CSS framework
- Vitest + React Testing Library สำหรับ testing

## Commands
- `npm run dev`    — start dev server (localhost:5173)
- `npm test`       — run tests (watch mode)
- `npm run test:run` — run tests once (CI mode)
- `npm test -- src/lib/timer.test.js` — run a single test file
- `npm test -- -t "ชื่อ test"` — run tests matching a name
- `npm run build`  — production build
- `npm run preview` — preview production build

## Actual file structure (as built)
```
src/
  lib/
    timer.js          — pure logic: MODES, getDuration, getNextMode, formatTime, getProgress
    timer.test.js
    storage.js        — localStorage wrapper (กัน error) — keys: pomodoro-state, pomodoro-tasks, pomodoro-active-task
    storage.test.js
  hooks/
    useTimer.js       — timer state machine ทั้งหมด: tick, auto-switch mode, persist, นับ completedSessions
    useTasks.js       — task CRUD + active task + incrementActiveTaskSessions
    useTasks.test.js
    useSound.js       — Web Audio API chime (3 beeps) ไม่ต้องโหลดไฟล์
  components/
    PomodoroTimer.jsx — root UI component: รวม useTimer + useTasks + TaskList + ProgressRing
    PomodoroTimer.test.jsx
    ProgressRing.jsx  — SVG progress circle (stroke-dashoffset)
    TaskList.jsx      — controlled component รับ props จาก useTasks ผ่าน PomodoroTimer
    TaskList.test.jsx
  App.jsx             — entry point เท่านั้น (<PomodoroTimer />)
  main.jsx
  index.css
  test/setup.js
```

## Architecture decisions
- **useTimer** รับ `onComplete(mode)` callback — PomodoroTimer ใช้ตรงนี้เพื่อเล่นเสียงและ increment session ของ active task พร้อมกัน
- **useTasks** แยกออกจาก useTimer อย่างสมบูรณ์ — ทั้งสองไม่รู้จักกัน ถูกต่อกันใน PomodoroTimer เท่านั้น
- **Auto-switch mode**: work → shortBreak ทุกรอบ, work → longBreak ทุก 4 work sessions (`SESSIONS_BEFORE_LONG_BREAK`)
- **Task–session link**: เมื่อ work pomodoro จบ ระบบเรียก `incrementActiveTaskSessions()` เฉพาะ mode `'work'` เท่านั้น (break ไม่นับ)
- **useSound** unlock AudioContext ตอน user interaction แรก (นโยบาย autoplay ของ browser) — `unlock()` เรียกตอนกด Start
- **Storage**: timer state, tasks[], activeTaskId เก็บแยก key ใน localStorage ทุกอย่าง persist อัตโนมัติ

## Conventions
- functional components + hooks เท่านั้น ห้ามใช้ class components
- timer logic ต้องอยู่ใน `src/hooks/useTimer.js` ไม่ใช่ใน component โดยตรง
- storage logic (localStorage) ต้องอยู่ใน `src/lib/storage.js`
- ไฟล์ใหม่ทุกไฟล์ต้องมี test คู่กัน (`*.test.js` หรือ `*.test.jsx`)
- test file วาง side-by-side กับ source file (ไม่ใช้ `__tests__/` folder)

## Current test coverage (34 tests, all passing)
- `timer.test.js` — 10 tests: getDuration, getNextMode, formatTime, getProgress
- `storage.test.js` — 4 tests: load/save/clear/parse-error
- `useTasks.test.js` — 9 tests: CRUD, active selection, session increment, persist
- `TaskList.test.jsx` — 6 tests: render, add, select, remove, aria-pressed
- `PomodoroTimer.test.jsx` — 5 tests: initial render, countdown, pause/start toggle, reset, mode switch

## Features implemented
- [x] Timer 25/5/15 นาที สลับ mode อัตโนมัติ (long break ทุก 4 work sessions)
- [x] Start / Pause / Reset
- [x] เสียงแจ้งเตือน (Web Audio API, 3-beep chime)
- [x] Progress ring (SVG)
- [x] นับ completedSessions รวม
- [x] Task list — add / remove
- [x] Active task — เลือกงาน, คลิกซ้ำยกเลิก, badge 🍅 N ต่อท้าย
- [x] Link task ↔ session — +1 session เฉพาะงาน active ตอน work pomodoro จบ
- [x] Persist ทุกอย่างใน localStorage

## Planned / not yet built
- [ ] Stats / history view (ดู session per day, per task)
- [ ] Custom durations (ตั้งเวลาเองต่อ mode)
- [ ] Notification API (browser notification เมื่อ tab ไม่ active)
- [ ] Drag-to-reorder tasks
- [ ] Mark task as done / archive

## Do not
- อย่าติดตั้ง library เพิ่มโดยไม่ถามก่อน
- อย่าแก้ .env โดยตรง บอก user ให้แก้เอง
- อย่าใช้ implicit global state
- อย่าสร้างไฟล์ใน root folder นอกจากที่มีอยู่แล้ว
- อย่าใส่ logic ใน App.jsx — ของทุกอย่างอยู่ใน PomodoroTimer.jsx ลงไป
