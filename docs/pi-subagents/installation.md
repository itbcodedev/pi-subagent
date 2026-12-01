---
title: การติดตั้ง Subagent Extension
description: วิธีติดตั้งและตั้งค่า Pi Subagent Extension ทั้งแบบ global local และด้วย Pi package manager
---

# การติดตั้ง Subagent Extension

มี 3 วิธีหลักในการติดตั้ง Pi Subagent Extension วิธีที่ง่ายที่สุดคือติดตั้งผ่าน **Pi package manager**

---

## วิธีที่ 1: ติดตั้งผ่าน Pi Package Manager (แนะนำ)

Package `pi-sub-agent` มีให้ใช้งานที่ [https://pi.dev/packages/pi-sub-agent](https://pi.dev/packages/pi-sub-agent)

### ติดตั้งแบบ Global (ค่าเริ่มต้น)

```bash
pi install npm:pi-sub-agent
```

คำสั่งนี้จะ:
- ติดตั้ง package ลงใน Pi npm directory
- บันทึกการตั้งค่าไว้ที่ `~/.pi/agent/settings.json`
- ทำให้ใช้งานได้ในทุกโปรเจกต์ที่คุณเปิด Pi

### ติดตั้งแบบ Local (เฉพาะโปรเจกต์)

```bash
cd /path/to/your/project
pi install --local npm:pi-sub-agent
```

หรือใช้ shorthand:

```bash
pi install -l npm:pi-sub-agent
```

คำสั่งนี้จะ:
- บันทึกการตั้งค่าไว้ที่ `.pi/settings.json` ภายในโปรเจกต์
- ใช้งานได้เฉพาะเมื่อเปิด Pi ในโปรเจกต์นี้
- ต้องได้รับ **project trust** ก่อนจึงจะโหลด

### ตรวจสอบและอัปเดต

```bash
# แสดงรายการ package ที่ติดตั้ง
pi list

# อัปเดต package
pi update npm:pi-sub-agent

# ถอนการติดตั้ง
pi remove npm:pi-sub-agent
```

### ทดลองใช้โดยไม่บันทึกลง settings

```bash
pi -e npm:pi-sub-agent
```

> วิธีนี้จะโหลด package ชั่วคราวสำหรับ session นี้เท่านั้น

---

## วิธีที่ 2: Clone Pi repository แล้ว symlink (สำหรับ macOS/Linux)

หากต้องการใช้ extension ต้นฉบับจาก Pi repository โดยตรง:

```bash
# 1. Clone Pi repository
git clone https://github.com/earendil-works/pi
cd pi

# 2. สร้างโฟลเดอร์สำหรับ extension
mkdir -p ~/.pi/agent/extensions/subagent

# 3. Symlink extension files
ln -sf "$(pwd)/packages/coding-agent/examples/extensions/subagent/index.ts" \
  ~/.pi/agent/extensions/subagent/index.ts
ln -sf "$(pwd)/packages/coding-agent/examples/extensions/subagent/agents.ts" \
  ~/.pi/agent/extensions/subagent/agents.ts

# 4. Symlink agent definitions
mkdir -p ~/.pi/agent/agents
for f in packages/coding-agent/examples/extensions/subagent/agents/*.md; do
  ln -sf "$(pwd)/$f" ~/.pi/agent/agents/$(basename "$f")
done

# 5. Symlink workflow prompts
mkdir -p ~/.pi/agent/prompts
for f in packages/coding-agent/examples/extensions/subagent/prompts/*.md; do
  ln -sf "$(pwd)/$f" ~/.pi/agent/prompts/$(basename "$f")
done
```

---

## วิธีที่ 3: คัดลอกไฟล์ไปยัง agent directory (สำหรับ Windows)

```powershell
# ตั้งค่าตัวแปร
$PiRepo = "C:\path\to\pi"
$AgentDir = "$env:USERPROFILE\.pi\agent"

# สร้างโฟลเดอร์
New-Item -ItemType Directory -Force -Path "$AgentDir\extensions\subagent"
New-Item -ItemType Directory -Force -Path "$AgentDir\agents"
New-Item -ItemType Directory -Force -Path "$AgentDir\prompts"

# คัดลอก extension files
Copy-Item "$PiRepo\packages\coding-agent\examples\extensions\subagent\index.ts" `
  "$AgentDir\extensions\subagent\index.ts" -Force
Copy-Item "$PiRepo\packages\coding-agent\examples\extensions\subagent\agents.ts" `
  "$AgentDir\extensions\subagent\agents.ts" -Force

# คัดลอก agent definitions
Copy-Item "$PiRepo\packages\coding-agent\examples\extensions\subagent\agents\*.md" `
  "$AgentDir\agents\" -Force

# คัดลอก workflow prompts
Copy-Item "$PiRepo\packages\coding-agent\examples\extensions\subagent\prompts\*.md" `
  "$AgentDir\prompts\" -Force
```

---

## :material-download: โครงสร้างหลังติดตั้งแบบ manual

```
~/.pi/agent/
├── extensions/
│   └── subagent/
│       ├── index.ts      # entry point ของ extension
│       └── agents.ts     # agent discovery logic
├── agents/
│   ├── scout.md
│   ├── planner.md
│   ├── reviewer.md
│   └── worker.md
└── prompts/
    ├── implement.md
    ├── scout-and-plan.md
    └── implement-and-review.md
```

## :material-download: ตรวจสอบการติดตั้ง

เปิด Pi ใหม่ แล้วรันคำสั่ง:

```text
/reload
```

จากนั้นพิมพ์ `/` เพื่อดูเมนู ควรจะเห็น workflow prompts เช่น `/implement`, `/scout-and-plan`, `/implement-and-review` และ tool `subagent` จะถูกโหลดเข้ามา

## การอัปเดต

### :material-download: หากติดตั้งผ่าน Pi package manager

```bash
pi update npm:pi-sub-agent
```

### หากใช้ symlink

```bash
cd /path/to/pi
git pull
```

### หากคัดลอกไฟล์

ให้ทำตามขั้นตอนคัดลอกอีกครั้ง

## :material-download: การติดตั้งในโปรเจกต์ (Project-local manual)

หากต้องการให้ extension นี้ใช้ได้เฉพาะโปรเจกต์ ให้คัดลอกไฟล์ไปยัง `.pi/` ของโปรเจกต์:

```
.pi/
├── extensions/
│   └── subagent/
│       ├── index.ts
│       └── agents.ts
├── agents/
│   └── (agent definitions)
└── prompts/
    └── (workflow prompts)
```

> อย่าลืมว่า project-local agents ต้องได้รับ project trust ก่อนจึงจะใช้งานได้
