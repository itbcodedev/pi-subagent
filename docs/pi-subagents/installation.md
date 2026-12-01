---
title: การติดตั้ง Subagent Extension
description: วิธีติดตั้งและตั้งค่า Pi Subagent Extension บน macOS Linux และ Windows
---

# การติดตั้ง Subagent Extension

Extension ตัวอย่าง `subagent` อยู่ใน Pi repository ภายใต้ `packages/coding-agent/examples/extensions/subagent/` คุณต้องคัดลอกหรือ symlink ไฟล์ไปยัง agent directory ของตัวเอง

## วิธีที่ 1: Clone Pi repository แล้ว symlink (แนะนำสำหรับ macOS/Linux)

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

## วิธีที่ 2: คัดลอกไฟล์ไปยัง agent directory (แนะนำสำหรับ Windows)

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

## โครงสร้างหลังติดตั้ง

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

## ตรวจสอบการติดตั้ง

เปิด Pi ใหม่ แล้วรันคำสั่ง:

```text
/reload
```

จากนั้นพิมพ์ `/` เพื่อดูเมนู ควรจะเห็น workflow prompts เช่น `/implement`, `/scout-and-plan`, `/implement-and-review` และ tool `subagent` จะถูกโหลดเข้ามา

## การอัปเดต

หากใช้ symlink:
```bash
cd /path/to/pi
git pull
```

หากคัดลอกไฟล์ ให้ทำตามขั้นตอนคัดลอกอีกครั้ง

## การติดตั้งในโปรเจกต์ (Project-local)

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
