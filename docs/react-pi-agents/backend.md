---
title: สร้าง Backend ด้วย Pi SDK
description: วิธีสร้าง Node.js backend ที่เชื่อมต่อกับ Pi SDK และ expose API ให้ React frontend เรียกใช้
---

# สร้าง Backend ด้วย Pi SDK

Backend ทำหน้าที่เป็นตัวกลางระหว่าง React frontend และ Pi agent เนื่องจาก Pi SDK ทำงานบน Node.js/Bun เท่านั้น

## Dependencies หลัก

```json
{
  "dependencies": {
    "@earendil-works/pi-coding-agent": "^1.6.1",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2"
  }
}
```

## สร้าง Express Server พื้นฐาน

```typescript
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createAgentSession, SessionManager } from '@earendil-works/pi-coding-agent';

const app = express();
app.use(cors());
app.use(express.json());
```

## :material-database: สร้าง Session

```typescript
const sessions = new Map<string, AgentSession>();

app.post('/api/sessions', async (_req, res) => {
  try {
    const { session } = await createAgentSession({
      sessionManager: SessionManager.inMemory(),
    });

    const sessionId = crypto.randomUUID();
    sessions.set(sessionId, session);

    res.json({
      sessionId,
      model: session.model ? `${session.model.provider}/${session.model.id}` : null,
      thinkingLevel: session.thinkingLevel,
    });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});
```

## ส่ง Prompt และ Stream ผลลัพธ์

```typescript
app.post('/api/sessions/:sessionId/prompt', async (req, res) => {
  const { sessionId } = req.params;
  const { prompt } = req.body;
  const session = sessions.get(sessionId);

  if (!session) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const unsubscribe = session.subscribe((event) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  });

  try {
    await session.prompt(prompt);
    res.write(`data: ${JSON.stringify({ type: 'done', text: session.getLastAssistantText() })}\n\n`);
  } catch (error) {
    res.write(`data: ${JSON.stringify({ type: 'error', message: String(error) })}\n\n`);
  } finally {
    unsubscribe();
    res.end();
  }
});
```

## :material-brain: เลือก Model

```typescript
const { session } = await createAgentSession({
  model: 'anthropic/claude-sonnet-4-6',
  thinkingLevel: 'medium',
  sessionManager: SessionManager.inMemory(),
});
```

## :material-database: ใช้ Persistent Session

```typescript
import { createAgentSession } from '@earendil-works/pi-coding-agent';

// ใช้ session ที่บันทึกอัตโนมัติ
const { session } = await createAgentSession();
```

## :material-cog: ตั้งค่า Working Directory

```typescript
const { session } = await createAgentSession({
  cwd: '/path/to/project',
});
```

ทำให้ Pi โหลด context files, settings, และ project resources จากโปรเจกต์นั้น

## :material-database: ปิด Session อย่างถูกต้อง

```typescript
process.on('SIGINT', async () => {
  for (const session of sessions.values()) {
    session.dispose();
  }
  process.exit(0);
});
```

## :material-alert: ข้อควรระวัง

- อย่า expose credentials ไปยัง frontend
- ควร validate sessionId และ prompt
- ควรมี error handling ทุก endpoint
- ควร cleanup session ที่ไม่ได้ใช้งาน
