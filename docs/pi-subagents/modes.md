---
title: โหมดการทำงานของ Subagent
description: อธิบายโหมด Single Parallel และ Chain ของ Pi Subagent tool
---

# โหมดการทำงานของ Subagent

Subagent tool รองรับ 3 โหมด: **Single**, **Parallel**, และ **Chain** แต่ละโหมดเหมาะกับสถานการณ์ที่แตกต่างกัน

---

## Single Mode

มอบงานหนึ่งงานให้ agent หนึ่งตัว

### รูปแบบพารามิเตอร์

```json
{
  "agent": "scout",
  "task": "Find all authentication code in this repository"
}
```

### ตัวอย่างการใช้งานภายใน Pi

```text
Use scout to find all authentication code
```

```text
Use worker to implement input validation for the API endpoints
```

### ตัวเลือกเพิ่มเติม

```json
{
  "agent": "worker",
  "task": "Fix the bug in src/utils.ts",
  "cwd": "./backend"
}
```

- `cwd` กำหนด working directory สำหรับ subagent process นั้น

---

## Parallel Mode

รันงานหลายงานพร้อมกัน รองรับสูงสุด 8 tasks และรันพร้อมกันได้สูงสุด 4 tasks

### รูปแบบพารามิเตอร์

```json
{
  "tasks": [
    { "agent": "scout", "task": "Find all model definitions" },
    { "agent": "scout", "task": "Find all provider configurations" },
    { "agent": "scout", "task": "Find all tool registrations" }
  ]
}
```

### :material-code-block-tags: ตัวอย่างการใช้งานภายใน Pi

```text
Run 2 scouts in parallel: one to find models, one to find providers
```

```text
Run parallel review: review auth.ts, review api.ts, and review utils.ts
```

### :material-text: Output

Pi จะแสดงสถานะของแต่ละ task แบบ real-time:

```
Parallel: 2/3 done, 1 running, 0 pending
─── scout ✓
Files retrieved...
─── scout ✓
Provider configs found...
─── scout ⏳
(running...)
```

---

## Chain Mode

รันงานตามลำดับ โดยผลลัพธ์ของขั้นตอนก่อนหน้าจะถูกส่งต่อให้ขั้นตอนถัดไปผ่าน placeholder `{previous}`

### รูปแบบพารามิเตอร์

```json
{
  "chain": [
    { "agent": "scout", "task": "Find all code related to session management" },
    { "agent": "planner", "task": "Create a plan to add Redis caching based on: {previous}" },
    { "agent": "worker", "task": "Implement the following plan: {previous}" }
  ]
}
```

### ตัวอย่างการใช้งานภายใน Pi

```text
Use a chain: first have scout find the read tool, then have planner suggest improvements
```

```text
Chain: scout the auth module, then planner designs OAuth support, then worker implements it
```

### การหยุดของ Chain

หากขั้นตอนใดขั้นตอนหนึ่งล้มเหลว chain จะหยุดทันที และรายงานว่าขั้นตอนที่เท่าไหร่ล้มเหลว

---

## ตัวเลือกทั่วไป

| ตัวเลือก | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `agentScope` | `"user"` | `"user"`, `"project"`, หรือ `"both"` |
| `confirmProjectAgents` | `true` | ถามก่อนรัน project-local agents |
| `cwd` | `.` | working directory สำหรับ single mode |

### :material-code-block-tags: ตัวอย่างการใช้งานร่วมกับ Project Agents

```text
Use project agents to audit this codebase (agentScope: both, confirmProjectAgents: true)
```

---

## เปรียบเทียบโหมด

| คุณสมบัติ | Single | Parallel | Chain |
|---|---|---|---|
| จำนวน agent | 1 | หลายตัว | หลายตัว |
| ลำดับ | ไม่มี | พร้อมกัน | ตามลำดับ |
| ส่งต่อผลลัพธ์ | ไม่ | ไม่ | ใช้ `{previous}` |
| เหมาะกับ | งานเดียว | งานอิสระหลายงาน | Workflow หลายขั้นตอน |
| จำกัด | ไม่มี | 8 tasks, 4 concurrent | ไม่มี |
