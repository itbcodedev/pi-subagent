---
title: การติดตั้ง Global Skills
description: วิธีติดตั้งและใช้งาน Pi Skills ในระดับ Global ใช้ได้ทุกโปรเจกต์
---

# การติดตั้ง Global Skills

Global Skills อยู่ใน agent directory ของคุณ และใช้ได้ในทุกโปรเจกต์ที่เปิด Pi

## ตำแหน่งที่เก็บ

```
~/.pi/agent/skills/
└── my-skill/
    └── SKILL.md
```

หรือตามมาตรฐาน Agent Skills:

```
~/.agents/skills/
└── my-skill/
    └── SKILL.md
```

## วิธีที่ 1: คัดลอก Skill ด้วยตัวเอง

```bash
# สร้างโฟลเดอร์สำหรับ skill
mkdir -p ~/.pi/agent/skills/my-skill

# คัดลอกไฟล์ SKILL.md และไฟล์ประกอบ
cp -r /path/to/my-skill/* ~/.pi/agent/skills/my-skill/
```

## วิธีที่ 2: ติดตั้งผ่าน Pi Package

หาก skill มาในรูปแบบ Pi package:

```bash
pi install npm:@example/pi-skills
```

Package จะถูกติดตั้งเป็น global โดยอัตโนมัติ และ skill จะถูกโหลดจาก conventional path ของ package

## วิธีที่ 3: ระบุ path ใน settings.json

เปิดหรือสร้างไฟล์ `~/.pi/agent/settings.json`:

```json
{
  "$schema": "https://pi.dev/schemas/settings.schema.json",
  "skills": [
    "/path/to/my-skill",
    "/path/to/another-skill"
  ]
}
```

Path สัมพัทธ์จะอ้างอิงจาก `~/.pi/agent/`

## ตรวจสอบการติดตั้ง

เปิด Pi ใหม่แล้วรัน:

```text
/reload
```

จากนั้นพิมพ์ `/` เพื่อดูเมนู หรือรัน:

```text
/skill:my-skill
```

## ข้อดีของ Global Skills

- ใช้ได้ทุกโปรเจกต์ทันที
- ไม่ต้อง trust project
- ไม่ปนเปื้อนใน repo

## ข้อควรระวัง

- Global skills ไม่ถูกแชร์ผ่าน repo ของโปรเจกต์
- ต้องสำรองเองหรือ sync ระหว่างเครื่อง
- ชื่อ skill ซ้ำกับ project skill อาจมีปัญหาได้
