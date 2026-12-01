---
title: การสร้าง Pi Skill
description: วิธีสร้าง Pi Skill ตั้งแต่โครงสร้างโฟลเดอร์ จนถึงการเขียน SKILL.md
---

# การสร้าง Pi Skill

Skill เป็นโฟลเดอร์ที่มีไฟล์ `SKILL.md` เป็นหลัก สามารถมีไฟล์ประกอบเช่น scripts, references, assets

## :material-sitemap: โครงสร้างพื้นฐาน

```
my-skill/
├── SKILL.md
├── scripts/
│   └── helper.sh
├── references/
│   └── format.md
└── assets/
    └── template.json
```

## :material-lightbulb: รูปแบบไฟล์ SKILL.md

```markdown
---
name: my-skill
description: Describe what this skill does and when to use it. Be specific.
---

# My Skill

Read `references/format.md` before processing.
Run `scripts/helper.sh` when needed.

## Steps

1. Analyze the input
2. Process according to rules in references/format.md
3. Output the result
```

## Frontmatter Fields

| Field | จำเป็น | คำอธิบาย |
|---|---|---|
| `name` | ใช่ | ชื่อ skill ใช้ตอนเรียก `/skill:name` |
| `description` | ใช่ | คำอธิบายสำหรับ model ตัดสินใจว่าจะโหลดเมื่อไหร่ |
| `license` | ไม่ | ชื่อ license หรือไฟล์ license |
| `compatibility` | ไม่ | ความต้องการของ environment |
| `metadata` | ไม่ | metadata เพิ่มเติม |
| `allowed-tools` | ไม่ | รายการ tools ที่อนุญาต (experimental) |
| `disable-model-invocation` | ไม่ | ซ่อนจากการเลือกอัตโนมัติของ model |

## กฎการตั้งชื่อ

- ใช้ตัวพิมพ์เล็ก ตัวเลข และขีดกลาง
- ไม่มีขีดกลางนำหน้า ต่อท้าย หรือติดกัน
- ความยาวสูงสุด 64 ตัวอักษร
- ควรให้ชื่อโฟลเดอร์ตรงกับชื่อ skill

## :material-code-example: ตัวอย่าง Skill: PDF Tools

```
pdf-tools/
├── SKILL.md
├── scripts/
│   └── extract.sh
└── references/
    └── formats.md
```

`SKILL.md`:

```markdown
---
name: pdf-tools
description: Extract text and tables from PDF files. Use when reading, converting, or inspecting PDFs.
---

# PDF tools

Read `references/formats.md` before converting a document.
Run scripts relative to this skill directory.
```

## :material-lightbulb: การอ้างอิงไฟล์ภายใน Skill

ใช้ path สัมพัทธ์จากโฟลเดอร์ skill:

```markdown
Read `references/formats.md` first.
Run `scripts/extract.sh input.pdf`.
```

Pi จะบอก model ว่า skill อยู่ที่ไหน เพื่อให้ resolve path ได้ถูกต้อง

## :material-lightbulb: การทดสอบ Skill

1. วาง skill ใน `~/.pi/agent/skills/` หรือ `.pi/skills/`
2. เปิด Pi แล้วรัน `/reload`
3. ทดสอบด้วย `/skill:my-skill <task>`
4. ตรวจสอบ startup diagnostics ว่า skill ถูกโหลดหรือไม่

## :material-lightbulb: การแชร์ Skill

- ผ่าน **Pi Package**: บรรจุ skill ใน package แล้วติดตั้งผ่าน `pi install`
- ผ่าน **Git repo**: ให้คนอื่นคัดลอกไปยัง skills directory
- ผ่าน **Agent Skills registry**: ตามมาตรฐาน [agentskills.io](https://agentskills.io/specification)
