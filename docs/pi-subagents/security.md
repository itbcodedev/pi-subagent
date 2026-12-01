---
title: ความปลอดภัยของ Subagents
description: แนวทางความปลอดภัยในการใช้ Pi Subagents agent scope และ project trust
---

# ความปลอดภัยของ Subagents

Subagent extension รัน process ของ Pi แยกออกจาก session หลัก โดยมี system prompt และ tool/model configuration ที่ถูก delegate ไป คุณต้องเข้าใจ security model ก่อนใช้งาน

## :material-alert: ข้อควรระวังหลัก

1. **Subagent เป็น process แยก** - แต่ยังคงทำงานด้วยสิทธิ์ของ user ที่รัน Pi
2. **Project-local agents เป็น repo-controlled prompts** - ใครก็ตามที่ควบคุม repo สามารถสั่งให้ agent อ่านไฟล์ รันคำสั่ง หรือแก้ไขไฟล์ได้
3. **Agent system prompts มีอำนาจสูง** - สามารถเปลี่ยนพฤติกรรมของ subagent ได้มาก

## :material-robot: Agent Scope

| Scope | โหลด agent จาก | ความปลอดภัย |
|---|---|---|
| `"user"` | `~/.pi/agent/agents/` | คุณควบคุมเอง ปลอดภัยที่สุด |
| `"project"` | `.pi/agents/` | มาจาก repo ต้อง trust repo ก่อน |
| `"both"` | ทั้งสองที่ | project agents จะ override user agents ที่ชื่อซ้ำ |

> ค่าเริ่มต้นคือ `"user"` เพื่อความปลอดภัย

## :material-robot: การยืนยันก่อนรัน Project Agents

เมื่อใช้ `agentScope: "both"` หรือ `"project"` ระบบจะถามก่อนรัน project-local agents เสมอ (เมื่อ `confirmProjectAgents: true`)

```
Run project-local agents?
Sources:
- worker: /path/to/project/.pi/agents/worker.md

Project agents are repo-controlled. Only continue for trusted repositories.
```

กด `Y` เพื่อดำเนินการ หรือ `N` เพื่อยกเลิก

## กรณีที่ไม่ต้องถาม

Pi จะไม่ถามในกรณีเหล่านี้:
- ใช้ `confirmProjectAgents: false`
- Project ได้รับ trust แล้ว **และ** agent มาจาก `.pi/agents` ของ project นั้นเอง

## แนวทางปฏิบัติที่ปลอดภัย

1. **อย่าเปิด `agentScope: "both"` กับ repo ที่ไม่น่าเชื่อถือ**
2. **ตรวจสอบ agent definitions ใน `.pi/agents/` ก่อน trust project**
3. **อย่าตั้ง `confirmProjectAgents: false` ยกเว้นใน environment ที่ควบคุมได้**
4. **ใช้ user-level agents เป็นค่าเริ่มต้น**
5. **Review ผลลัพธ์จาก subagent ก่อนนำไปใช้**

## :material-robot: การจำกัดสิทธิ์ของ Agent

คุณสามารถจำกัด tools ที่ agent ใช้ได้ผ่าน frontmatter:

```yaml
---
name: reviewer
description: Read-only code reviewer
tools: read, grep, find, ls
---
```

> หมายเหตุ: ข้อจำกัดนี้พึ่งพา model ที่ปฏิบัติตาม system prompt ควรใช้ร่วมกับการตรวจสอบโค้ด

## Abort และ Cleanup

กด `Ctrl+C` ขณะ subagent กำลังทำงานจะ:
- ส่ง SIGTERM ไปยัง subagent process
- หากไม่หยุดภายใน 5 วินาที จะส่ง SIGKILL
- เก็บรักษา partial details และ usage ไว้

## :material-book-open: สรุป

- ใช้ `agentScope: "user"` เป็นค่าเริ่มต้น
- เปิด `agentScope: "both"` เฉพาะกับ repo ที่ไว้ใจได้
- เปิด `confirmProjectAgents: true` เสมอใน interactive mode
- ตรวจสอบ agent definitions ก่อน trust project
