---
title: สร้าง React Frontend
description: วิธีสร้าง React TypeScript frontend ที่เรียก backend API และแสดงผล Pi agent แบบ streaming
---

# สร้าง React Frontend

Frontend รับ input จากผู้ใช้ ส่งไป backend และแสดงผลลัพธ์จาก Pi agent แบบ real-time

## สร้าง Project ด้วย Vite

```bash
npm create vite@latest frontend -- --template react-ts
```

## :material-keyboard: API Client

ไฟล์ `src/api.ts`:

```typescript
export interface SessionInfo {
  sessionId: string;
  model: string | null;
  thinkingLevel: string | null;
}

export async function createSession(): Promise<SessionInfo> {
  const response = await fetch('/api/sessions', { method: 'POST' });
  if (!response.ok) throw new Error('Failed to create session');
  return response.json();
}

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

  if (!response.ok) throw new Error('Failed to send prompt');

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data: ')) continue;
      const data = trimmed.slice(6);
      try {
        onEvent(JSON.parse(data));
      } catch {
        // ignore malformed
      }
    }
  }
}
```

## :material-web: React Component

```tsx
import { useState } from 'react';
import { createSession, sendPrompt } from './api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

function App() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');

  const startSession = async () => {
    const session = await createSession();
    setSessionId(session.sessionId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId || !input.trim()) return;

    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'user', content: input }]);
    setInput('');

    await sendPrompt(sessionId, input, (event) => {
      const ev = event as { type: string; assistantMessageEvent?: { type: string; delta?: string }; text?: string };

      if (ev.type === 'message_update' && ev.assistantMessageEvent?.type === 'text_delta') {
        const delta = ev.assistantMessageEvent.delta;
        if (delta) {
          setMessages((prev) => {
            const last = prev[prev.length - 1];
            if (last?.role === 'assistant') {
              return [...prev.slice(0, -1), { ...last, content: last.content + delta }];
            }
            return [...prev, { id: crypto.randomUUID(), role: 'assistant', content: delta }];
          });
        }
      } else if (ev.type === 'done') {
        // Final text handled
      }
    });
  };

  return (
    <div>
      {!sessionId && <button onClick={startSession}>Start Session</button>}
      <div>
        {messages.map((m) => (
          <div key={m.id} className={m.role}>
            {m.content}
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit}>
        <input value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}

export default App;
```

## Proxy สำหรับ Development

ใน `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
```

## ประเภทของ Events

| Event | คำอธิบาย |
|---|---|
| `message_update` | มีข้อความใหม่หรือข้อความเปลี่ยนแปลง |
| `text_delta` | ข้อความเพิ่มเติมที่ต้อง append |
| `message_end` | ข้อความสมบูรณ์ |
| `done` | เราส่งเองจาก backend |
| `error` | เกิด error |

## :material-alert: ข้อควรระวัง

- จัดการ state การ stream ให้ดี
- รองรับกรณี error
- ปิด connection ที่ไม่ได้ใช้
- ไม่แสดง sensitive data ใน UI
