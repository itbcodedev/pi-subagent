---
title: การใช้งาน Skills
description: วิธีเรียกใช้ Pi Skills ทั้งแบบอัตโนมัติและแบบบังคับผ่าน slash command
---

# การใช้งาน Skills

Pi จะโหลด skill อัตโนมัติเมื่องานตรงกับ description ของ skill หรือคุณสามารถบังคับโหลดด้วย slash command

## การโหลดอัตโนมัติ

เมื่อคุณสั่งงานที่ตรงกับ description ของ skill Pi จะอ่าน `SKILL.md` และนำคำสั่งไปใช้

ตัวอย่าง:

```text
Extract text from this PDF file
```

หากมี skill `pdf-tools` ด้วย description ที่บอกว่าใช้กับ PDF Pi อาจโหลด skill นั้นโดยอัตโนมัติ

## :material-lightbulb: การบังคับโหลด Skill

ใช้ slash command:

```text
/skill:pdf-tools extract report.pdf
```

คำสั่งหลังชื่อ skill จะถูก append เข้าไปเป็น user request

## การซ่อนจากการเลือกอัตโนมัติ

หากต้องการให้ skill ใช้ได้เฉพาะผ่าน `/skill:name` ให้เพิ่ม:

```yaml
---
name: internal-skill
description: Internal skill for advanced users
disable-model-invocation: true
---
```

## :material-keyboard: การควบคุม Skill Commands

การตั้งค่า `enableSkillCommands` ใน `settings.json` ควบคุมว่า `/skill:name` จะปรากฏใน command discovery หรือไม่

```json
{
  "enableSkillCommands": true
}
```

> แม้ปิด command discovery คุณยังพิมพ์ `/skill:name` เองได้

## การจัดการ Name Collision

หากมี skill ชื่อซ้ำกัน Pi จะเก็บ skill ที่ค้นพบก่อนและแสดง warning ตัวที่ซ้ำจะถูกข้าม

## :material-lightbulb: การ Reload Skills

หลังจากแก้ไข skill ให้รัน:

```text
/reload
```

## :material-code-block-tags: ตัวอย่างการใช้งาน

```text
/skill:pdf-tools extract tables from report.pdf
```

```text
/skill:code-review review src/main.ts
```

```text
Use the pdf-tools skill to convert this document to markdown
```
