---
title: ตั้งค่าโปรเจกต์ React + Pi Agent
description: ขั้นตอนการสร้างโปรเจกต์ React TypeScript พร้อม Node.js backend สำหรับ Pi agent
---

# ตั้งค่าโปรเจกต์ React + Pi Agent

## :material-sitemap: โครงสร้างโปรเจกต์

```
my-pi-react-app/
├── backend/                 # Node.js + Pi SDK
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       └── server.ts
├── frontend/                # React + TypeScript
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── App.tsx
│       └── api.ts
└── package.json             # root package สำหรับรันทั้งสองฝั่ง
```

## 1. สร้าง Root Project

```bash
mkdir my-pi-react-app
cd my-pi-react-app
npm init -y
```

## :material-web: 2. สร้าง React Frontend

```bash
npm create vite@latest frontend -- --template react-ts
```

หรือใช้:

```bash
npx create-react-app frontend --template typescript
```

## :material-web: 3. สร้าง Node.js Backend

```bash
mkdir backend
cd backend
npm init -y
npm install express cors @earendil-works/pi-coding-agent
npm install -D typescript tsx @types/express @types/cors @types/node
```

สร้างไฟล์ `backend/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "esModuleInterop": true,
    "strict": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

## 4. เพิ่ม Scripts ใน Root package.json

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "dev:backend": "cd backend && npm run dev",
    "dev:frontend": "cd frontend && npm run dev"
  },
  "devDependencies": {
    "concurrently": "^8.2.0"
  }
}
```

ติดตั้ง concurrently:

```bash
npm install -D concurrently
```

เพิ่ม scripts ใน `backend/package.json`:

```json
{
  "scripts": {
    "dev": "tsx src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

เพิ่ม scripts ใน `frontend/package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}
```

## :material-cog: 5. ตั้งค่า Proxy (สำหรับ Development)

ใน `frontend/vite.config.ts` เพิ่ม proxy:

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

## :material-cog: 6. ตั้งค่า Credentials

Pi SDK จะใช้ credentials จาก:
- `~/.pi/agent/auth.json` (ถ้ามี)
- Environment variables เช่น `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`
- `backend/models.json`

สร้างไฟล์ `backend/.env`:

```bash
OPENAI_API_KEY=your-api-key
# หรือ
ANTHROPIC_API_KEY=your-api-key
```

> อย่า commit ไฟล์ `.env` ขึ้น repo

## 7. รัน Development Server

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

---

ขั้นตอนถัดไป: [สร้าง Backend ด้วย Pi SDK](backend.md)
