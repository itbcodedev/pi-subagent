---
title: Workflow Prompts
description: ใช้งาน workflow prompts เช่น implement scout-and-plan และ implement-and-review กับ Pi Subagents
---

# Workflow Prompts

Workflow prompts เป็นตัวช่วยให้คุณรันโหมดต่าง ๆ ของ subagent ได้ง่ายขึ้นผ่าน slash commands เช่น `/implement`, `/scout-and-plan`, `/implement-and-review`

## :material-sitemap: Workflow ที่มีให้

| คำสั่ง | ลำดับงาน | ใช้เมื่อ |
|---|---|---|
| `/implement <query>` | scout → planner → worker | ต้องการ implement ฟีเจอร์ใหม่ |
| `/scout-and-plan <query>` | scout → planner | ต้องการวางแผนก่อนลงมือ |
| `/implement-and-review <query>` | worker → reviewer → worker | ต้องการ implement พร้อม review |

## :material-sitemap: การทำงานของแต่ละ Workflow

### `/implement`

```markdown
---
description: Full implementation workflow - scout gathers context, planner creates plan, worker implements
---
Use the subagent tool with the chain parameter to execute this workflow:

1. First, use the "scout" agent to find all code relevant to: $@
2. Then, use the "planner" agent to create an implementation plan for "$@" using the context from the previous step (use {previous} placeholder)
3. Finally, use the "worker" agent to implement the plan from the previous step (use {previous} placeholder)

Execute this as a chain, passing output between steps via {previous}.
```

ตัวอย่างการใช้งาน:

```text
/implement add Redis caching to the session store
```

Pi จะ:
1. ให้ scout ค้นหาโค้ดที่เกี่ยวข้องกับ session store
2. ให้ planner สร้างแผนการ implement จาก context ที่ scout หามา
3. ให้ worker implement ตามแผน

---

### `/scout-and-plan`

```text
/scout-and-plan refactor auth to support OAuth
```

เหมาะกับงานที่คุณต้องการวิเคราะห์และวางแผนก่อน แต่ยังไม่ต้องการแก้ไขโค้ดทันที

---

### `/implement-and-review`

```text
/implement-and-review add input validation to API endpoints
```

Workflow นี้จะ:
1. ให้ worker implement
2. ให้ reviewer ตรวจสอบ
3. ให้ worker แก้ไขตาม feedback

---

## การสร้าง Workflow Prompt ของตัวเอง

คุณสามารถสร้าง workflow prompt ใหม่ใน `~/.pi/agent/prompts/` หรือ `.pi/prompts/`

### ตัวอย่าง: Workflow สำหรับ Security Audit

สร้างไฟล์ `~/.pi/agent/prompts/security-audit.md`:

```markdown
---
description: Security audit workflow - scout finds sensitive code, reviewer checks for vulnerabilities
---
Use the subagent tool with the chain parameter:

1. Use the "scout" agent to find all code related to "$@" that handles authentication, authorization, or sensitive data
2. Use the "reviewer" agent to identify security vulnerabilities in the code found (use {previous})

Execute as a chain.
```

จากนั้นคุณจะใช้ได้ด้วย:

```text
/security-audit user authentication
```

---

## :material-alert: ข้อควรระวัง

- `$@` ใน prompt template จะถูกแทนที่ด้วยข้อความที่ผู้ใช้พิมพ์หลัง slash command
- ต้องรีโหลด Pi ด้วย `/reload` หลังจากเพิ่มหรือแก้ไข prompt template
- Prompt templates ที่อยู่ใน project scope ต้องได้รับ project trust ก่อนจึงใช้ได้
