---
title: การใช้งาน Pi Subagents
description: ภาพรวม Pi Subagents วิธีมอบหมายงานให้ agent ย่อยด้วย context window แยกกัน
---

:white_check_mark: **ติดตั้งได้แล้ว:** Pi Subagent มีให้ใช้งานในรูปแบบ package ที่ [https://pi.dev/packages/pi-sub-agent](https://pi.dev/packages/pi-sub-agent) สามารถติดตั้งได้ทั้งแบบ global และ local ตามโปรเจกต์

# github   
- [https://github.com/nicobailon/pi-subagents](https://github.com/nicobailon/pi-subagents)

![](./images/pi-subagent.jpg)

# การใช้งาน Pi Subagents

Pi Subagents ช่วยให้คุณ **มอบหมายงานให้กับ agent ย่อย (subagent)** ที่มี context window แยกออกจากกัน แต่ละ subagent ทำงานใน process ของ Pi เอง ทำให้สามารถทำงานหลายอย่างพร้อมกัน หรือแบ่งงานซับซ้อนออกเป็นขั้นตอนได้

## :material-robot: ทำไมต้องใช้ Subagents

- **Context แยกกัน:** แต่ละ agent มีหน่วยความจำของตัวเอง ไม่กวน context หลัก
- **ทำงานขนานกัน (Parallel):** รัน agent หลายตัวพร้อมกันเพื่อความเร็ว
- **ลำดับงาน (Chain):** ให้ agent หนึ่งทำเสร็จ ส่งผลให้อีกตัวทำต่อ
- **เชี่ยวชาญเฉพาะด้าน:** แต่ละ agent ถูกออกแบบให้ทำงานเฉพาะ เช่น scout, planner, reviewer, worker

## โหมดการทำงาน

| โหมด | รูปแบบ | ใช้เมื่อ |
|---|---|---|
| **Single** | `{ agent, task }` | มอบงานเดียวให้ agent หนึ่งตัว |
| **Parallel** | `{ tasks: [...] }` | ต้องการทำงานหลายอย่างพร้อมกัน |
| **Chain** | `{ chain: [...] }` | งานต้องทำตามลำดับ โดยขั้นตอนหลังใช้ผลจากขั้นตอนก่อน |

## :material-code-block-tags: ตัวอย่าง Agent ที่มีให้

| Agent | หน้าที่ | โมเดลที่แนะนำ | Tools |
|---|---|---|---|
| `scout` | สำรวจโค้ดอย่างรวดเร็ว สรุป context | Haiku | read, grep, find, ls, bash |
| `planner` | วางแผนการ implement | Sonnet | read, grep, find, ls |
| `reviewer` | ตรวจสอบโค้ด | Sonnet | read, grep, find, ls, bash |
| `worker` | ทำงานทั่วไป | Sonnet | default ทั้งหมด |

---

## ขั้นตอนด่วน

1. [ติดตั้ง extension](installation.md)
2. [สร้าง agent definitions](agents.md)
3. [ใช้งานผ่าน tool / prompt templates](modes.md)
4. [ใช้ workflow prompts](workflows.md)

---

## :material-sitemap: ภาพรวม Workflow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   scout     │────▶│  planner    │────▶│   worker    │
│ (recon)     │     │ (plan)      │     │ (implement) │
└─────────────┘     └─────────────┘     └─────────────┘
```

หรือในโหมด Parallel:

```
┌─────────────┐
│   scout 1   │
└──────┬──────┘
       │
┌──────┴──────┐
│   scout 2   │  รันพร้อมกัน
└──────┬──────┘
       │
┌──────┴──────┐
│   scout 3   │
└─────────────┘
```

---

## คำสั่งเบื้องต้น

หลังติดตั้ง extension และ agent definitions แล้ว คุณสามารถใช้คำสั่งเหล่านี้ภายใน Pi:

```text
Use scout to find all authentication code
```

```text
Run 2 scouts in parallel: one to find models, one to find providers
```

```text
Use a chain: first have scout find the read tool, then have planner suggest improvements
```

หรือใช้ workflow prompts:

```text
/implement add Redis caching to the session store
```

```text
/scout-and-plan refactor auth to support OAuth
```

```text
/implement-and-review add input validation to API endpoints
```

---

## ข้อจำกัด

- รองรับสูงสุด **8 tasks** ใน parallel mode
- รันพร้อมกันได้สูงสุด **4 tasks**
- Output ใน collapsed view จะถูกตัดเหลือ 10 รายการสุดท้าย
- Output ของแต่ละ task ถูกจำกัดที่ **50 KB / 2,000 บรรทัด**
- ค่าใช้จ่ายของ subagent แสดงใน tool details แต่ไม่รวมใน session usage หลัก

---

## หัวข้อถัดไป

- [ติดตั้ง Subagent Extension](installation.md)
- [การสร้าง Agent Definitions](agents.md)
- [โหมดการใช้งาน: Single, Parallel, Chain](modes.md)
- [Workflow Prompts](workflows.md)
- [ความปลอดภัย](security.md)
