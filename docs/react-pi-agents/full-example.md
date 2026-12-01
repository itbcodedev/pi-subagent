---
title: ตัวอย่างโค้ดเต็ม React + Pi Agent
description: โครงสร้างและตัวอย่างโค้ดเต็มของ React TypeScript app ที่เชื่อมต่อกับ Pi agent
---

# ตัวอย่างโค้ดเต็ม

เราได้สร้างโปรเจกต์ตัวอย่างไว้ที่ `react-pi-agents/` ใน repo นี้แล้ว

📁 **ดูโค้ดต้นฉบับทั้งหมด:** [react-pi-agents/](https://github.com/itbcodedev/pi-subagent/tree/main/react-pi-agents)

> ลิงก์นี้จะใช้งานได้หลังจาก push repo ขึ้น GitHub

## :material-sitemap: โครงสร้างโปรเจกต์

```
react-pi-agents/
├── backend/
│   ├── src/
│   │   └── server.ts          # Express + Pi SDK
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx            # Chat UI
│   │   ├── api.ts             # API client
│   │   ├── main.tsx           # Entry point
│   │   ├── App.css            # Styles
│   │   └── index.css
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── package.json               # Root scripts
└── README.md
```

## วิธีรัน

```bash
cd react-pi-agents

# ติดตั้ง dependencies ทั้งหมด
npm run install:all

# ตั้งค่า credentials
cp backend/.env.example backend/.env
# แก้ไข backend/.env ใส่ API key

# รันทั้ง frontend และ backend
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## :material-web: Backend ที่สำคัญ

ไฟล์ `backend/src/server.ts`:

```typescript
import { createAgentSession, SessionManager } from '@earendil-works/pi-coding-agent';

const { session } = await createAgentSession({
  sessionManager: SessionManager.inMemory(),
});

await session.prompt(prompt);
```

## :material-web: Frontend ที่สำคัญ

ไฟล์ `frontend/src/api.ts`:

```typescript
export async function sendPrompt(
  sessionId: string,
  prompt: string,
  onEvent: (event: unknown) => void,
): Promise<void> {
  const response = await fetch(`/api/sessions/${sessionId}/prompt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  const reader = response.body?.getReader();
  // อ่าน SSE stream...
}
```

## จุดที่ควรปรับแต่ง

1. **Model selection**: เปลี่ยน model ใน backend
2. **Session persistence**: ใช้ `SessionManager` ที่บันทึกลง disk แทน in-memory
3. **Authentication**: เพิ่ม auth ก่อนเรียก API
4. **Custom tools**: เพิ่ม tools เฉพาะของแอป
5. **Project resources**: ตั้ง `cwd` เพื่อโหลด context ของโปรเจกต์

## :material-alert: ข้อควรระวัง

- อย่า expose API key ไปยัง frontend
- ควรมี rate limiting บน backend
- ตรวจสอบ input จากผู้ใช้ก่อนส่งไปยัง Pi
