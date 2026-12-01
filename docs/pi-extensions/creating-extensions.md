---
title: การสร้าง Pi Extension ของตัวเอง
description: วิธีสร้าง Pi Extension ด้วย TypeScript เพื่อเพิ่ม tools commands และ custom UI
---

# การสร้าง Pi Extension ของตัวเอง

Pi Extension คือ TypeScript/JavaScript module ที่ใช้ ExtensionAPI เพื่อลงทะเบียน tools, commands, event handlers และ UI components

---

## โครงสร้างพื้นฐาน

```
my-extension/
├── package.json
├── tsconfig.json
└── src/
    └── index.ts
```

## ตัวอย่าง Extension ง่าย ๆ

ไฟล์ `src/index.ts`:

```typescript
import type { ExtensionAPI } from '@earendil-works/pi-coding-agent';

export default function (pi: ExtensionAPI) {
  pi.registerTool({
    name: 'hello',
    label: 'Hello',
    description: 'Say hello from my extension',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
      required: ['name'],
    },
    async execute(_toolCallId, params) {
      return {
        content: [{ type: 'text', text: `Hello, ${params.name}!` }],
      };
    },
  });

  pi.registerCommand({
    name: 'greet',
    description: 'Greet the user',
    execute: async () => {
      return {
        content: [{ type: 'text', text: 'Hello from my extension!' }],
      };
    },
  });
}
```

## package.json

```json
{
  "name": "my-pi-extension",
  "version": "1.0.0",
  "keywords": ["pi-extension"],
  "main": "dist/index.js",
  "peerDependencies": {
    "@earendil-works/pi-coding-agent": "*"
  }
}
```

## ติดตั้ง Extension ของตัวเอง

```bash
# จาก local path
pi install ./my-extension

# หรือโหลดชั่วคราว
pi -e ./my-extension/src/index.ts
```

## Event Hooks ที่ใช้บ่อย

| Hook | คำอธิบาย |
|---|---|
| `on("session_start")` | เรียกเมื่อ session เริ่ม |
| `on("tool_result")` | เรียกหลัง tool ทำงาน |
| `on("user_bash")` | เรียกเมื่อผู้ใช้รันคำสั่ง bash |

## ข้อควรระวัง

- Extensions รันด้วยสิทธิ์ของ Pi process
- ตรวจสอบโค้ดก่อนแจกจ่าย
- ระบุ peerDependencies ให้ถูกต้อง
