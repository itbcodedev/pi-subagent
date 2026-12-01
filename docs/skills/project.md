---
title: การติดตั้ง Project Skills
description: วิธีติดตั้งและใช้งาน Pi Skills ในระดับโปรเจกต์ แชร์กับทีมผ่าน repo
---

# การติดตั้ง Project Skills

Project Skills อยู่ภายใน repo ของโปรเจกต์ แชร์ให้ทีมใช้ร่วมกันได้ และต้องได้รับ project trust ก่อนจึงจะโหลด

## ตำแหน่งที่เก็บ

```
my-project/
├── .pi/
│   └── skills/
│       └── my-skill/
│           └── SKILL.md
└── ...
```

หรือตามมาตรฐาน Agent Skills:

```
my-project/
├── .agents/
│   └── skills/
│       └── my-skill/
│           └── SKILL.md
└── ...
```

## :material-lightbulb: วิธีสร้าง Project Skill

```bash
cd /path/to/my-project

# สร้างโฟลเดอร์สำหรับ skill
mkdir -p .pi/skills/my-skill

# สร้างไฟล์ SKILL.md
cat > .pi/skills/my-skill/SKILL.md << 'EOF'
---
name: my-skill
description: Describe what this skill does and when to use it
---

# My Skill

Instructions for the skill go here.
EOF
```

## :material-lightbulb: การโหลด Project Skills

เมื่อเปิด Pi ในโปรเจกต์ครั้งแรก Pi จะถามว่าคุณไว้ใจโปรเจกต์นี้หรือไม่

```
Trust project-local resources?
```

เลือก **Yes** เพื่อโหลด project skills

หากต้องการบันทึกการตัดสินใจ:

```text
/trust
```

## :material-download: ตรวจสอบการติดตั้ง

หลัง trust project แล้ว:

```text
/reload
```

จากนั้นพิมพ์ `/` หรือใช้:

```text
/skill:my-skill
```

## :material-download: การติดตั้งผ่าน Pi Package แบบ Local

Skills ส่วนใหญ่ที่แพ็คเกจไว้สามารถติดตั้งในระดับโปรเจกต์ได้

### :material-download: ติดตั้งจาก npm

```bash
cd /path/to/my-project
pi install --local npm:<package-name>
```

ตัวอย่าง:

```bash
pi install --local npm:@anthropic/skills
pi install --local npm:pi-code-review
```

### :material-download: ติดตั้งจาก GitHub

```bash
cd /path/to/my-project
pi install --local git:github.com/<user>/<repo>
```

ตัวอย่าง:

```bash
pi install --local git:github.com/anthropics/skills
pi install --local git:github.com/badlogic/pi-skills
```

หรือใช้ shorthand:

```bash
pi install -l npm:<package-name>
```

คำสั่งนี้จะบันทึกที่ `.pi/settings.json` ภายในโปรเจกต์

## :material-lightbulb: ข้อดีของ Project Skills

- แชร์กับทีมผ่าน repo
- ผูกกับโปรเจกต์โดยเฉพาะ
- สามารถมี script/reference ที่เกี่ยวข้องกับโปรเจกต์

## :material-alert: ข้อควรระวัง

- ต้องได้รับ project trust ทุกครั้งใน environment ใหม่
- ควรตรวจสอบ skill จากแหล่งที่ไม่น่าเชื่อถือก่อน trust
- Project skills ที่มีชื่อซ้ำกับ global skills อาจ override หรือทำให้เกิด warning
