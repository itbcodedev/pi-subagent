---
title: Pi Commands Reference Cheat Sheet
description: สรุปคำสั่ง Pi ทั้งหมดสำหรับใช้เป็นข้อมูลอ้างอิง ครอบคลุม installation login model session tools subagents และ configuration
---

# Pi Commands Reference Cheat Sheet

เอกสารอ้างอิงรวบรวมคำสั่ง Pi ทั้งหมดที่ใช้บ่อย สำหรับนักพัฒนาที่ต้องการควบคุม Agents อย่างมีประสิทธิภาพ

---

## 1. Installation & Update

```bash
# ติดตั้ง Pi (macOS / Linux)
curl -fsSL https://pi.dev/install.sh | sh

# ติดตั้ง Pi (Windows)
powershell -c "irm https://pi.dev/install.ps1 | iex"

# ติดตั้งผ่าน npm
npm install -g --ignore-scripts @earendil-works/pi-coding-agent

# ติดตั้งผ่าน Nix
nix profile add github:earendil-works/pi/stable

# ตรวจสอบเวอร์ชัน
pi --version

# อัปเดต Pi
pi update

# อัปเดตทุก package
pi update --all
```

---

## :material-keyboard: 2. Authentication Commands

```bash
# เข้าสู่ระบบ provider
pi auth login <provider>

# ใช้ API key แทน sign-in
pi auth login <provider> --api-key

# ไม่เปิด browser
pi auth login <provider> --no-browser

# ออกจากระบบ provider
pi auth logout <provider>

# ตรวจสอบสถานะ
pi auth check --provider <provider>

# แสดง API key
pi auth print-api-key --provider <provider>
```

ภายใน Pi:

```text
/login [provider]
/logout
```

---

## 3. Model Commands

```bash
# เลือกโมเดลตอนเริ่ม
pi --model sonnet:high

# ระบุ provider
pi --provider anthropic --model sonnet

# ระดับ thinking
pi --thinking high

# แสดงรายการโมเดล
pi --list-models
```

ภายใน Pi:

```text
/model                    # เลือกโมเดล
/thinking [level]         # off/minimal/low/medium/high/xhigh/max
/scoped-models            # ตั้งค่าโมเดลสำหรับ cycling
```

---

## :material-keyboard: 4. Session Commands

```bash
# เริ่ม Pi ในโฟลเดอร์ปัจจุบัน
pi

# ทำต่อ session ล่าสุด
pi --continue

# เลือก session ที่บันทึกไว้
pi --resume

# เปิด session ตาม ID
pi --session <id>

# สร้าง session ด้วย ID กำหนด
pi --session-id <id>

# แตก session ใหม่
pi --fork <id>

# ไม่บันทึก session
pi --no-session

# ตั้งชื่อ session
pi -n "my-session"
```

ภายใน Pi:

```text
/new              # session ใหม่
/resume           # เลือก session
/name [name]      # ตั้ง/ดูชื่อ
/session          # ข้อมูล session
/tree             # นำทาง session tree
/fork             # แตก session
/clone            # ทำสำเนา
/compact          # บีบอัด context
/import <path>    # นำเข้า JSONL
```

---

## 5. Interactive Input

```text
Enter                 # ส่งข้อความ
Shift+Enter           # ขึ้นบรรทัดใหม่
Ctrl+G                # เปิด external editor
@                     # ค้นหาไฟล์
Tab                   # auto-complete path
!command              # รันคำสั่ง ส่ง output ให้ agent
!!command             # รันคำสั่ง ไม่ส่ง output ให้ agent
```

### ควบคุมขณะรัน

```text
Enter                 # ส่งข้อความต่อ (steer)
Alt+Enter             # ส่ง follow-up (Windows: Ctrl+Q)
Alt+Up                # ดึงข้อความคิวกลับ (Windows: Alt+Q)
Escape                # หยุดงานปัจจุบัน
```

---

## :material-keyboard: 6. Tool Commands

```bash
# กำหนด tools
pi --tools read,bash,edit,write

# เพิ่ม tool
pi --tools +codemode

# ปิด tools
pi --exclude-tools bash

# ปิด built-in tools
pi --no-builtin-tools

# ปิดทุก tool
pi --no-tools
```

### :material-tools: Built-in Tools

| Tool | หน้าที่ |
|---|---|
| `read` | อ่านไฟล์ |
| `bash` | รันคำสั่ง shell |
| `powershell` | รันคำสั่ง PowerShell |
| `edit` | แก้ไขไฟล์ |
| `write` | เขียนไฟล์ |
| `grep` | ค้นหาข้อความ |
| `find` | ค้นหา path |
| `ls` | แสดงรายการไฟล์ |

---

## 7. Resource Commands

```bash
# โหลด extension
pi --extension ./my-ext.ts

# โหลด skill
pi --skill ./my-skill

# โหลด prompt template
pi --prompt-template ./my-prompt.md

# โหลด theme
pi --theme ./my-theme.json

# ปิด extensions/skills/prompts/themes
pi --no-extensions
pi --no-skills
pi --no-prompt-templates
pi --no-themes

# ไม่โหลด context files
pi --no-context-files
```

---

## :material-keyboard: 8. Package Commands

```bash
# ติดตั้ง package
pi install npm:<package>
pi install git:github.com/<user>/<repo>
pi install ./local-package

# ติดตั้งแบบ project-local
pi install --local npm:<package>

# ถอนการติดตั้ง
pi remove <source>
pi uninstall <source>

# รายการ package
pi list

# ตั้งค่า package
pi config
pi config --local

# อัปเดต
pi update
pi update --extensions
pi update --models
pi update --all
```

---

## 9. MCP Commands

```bash
# เพิ่ม MCP stdio server
pi mcp add <server> -- <command> [args]

# เพิ่ม MCP HTTP server
pi mcp add <server> --url <url>

# ลบ MCP server
pi mcp remove <server>

# รายการ MCP servers
pi mcp list

# Sign in/logout OAuth MCP
pi mcp login <server>
pi mcp logout <server>
```

---

## :material-keyboard: 10. Subagent Commands

### :material-robot: เรียก Subagent

```text
# Single
Use scout to find auth code

# Parallel
Run 2 scouts in parallel: one for models, one for providers

# Chain
Use a chain: scout auth code, then planner design fix, then worker implement
```

### :material-sitemap: Workflow Prompts

```text
/implement <task>
/scout-and-plan <task>
/implement-and-review <task>
```

### :material-download: ติดตั้ง Subagent Extension

```bash
# ผ่าน Pi package
pi install npm:pi-sub-agent

# แบบ project-local
pi install --local npm:pi-sub-agent
```

### :material-robot: สร้าง Custom Agent

```
~/.pi/agent/agents/
├── scout.md
├── researcher.md
└── worker.md
```

---

## 11. Skill Commands

### เรียก Skill

```text
/skill:<name>
/skill:pdf-tools extract report.pdf
```

### ติดตั้ง Skill

```bash
# Global
pi install npm:<skill-package>
pi install git:github.com/<user>/<repo>

# Project
pi install --local npm:<skill-package>
pi install --local git:github.com/<user>/<repo>
```

### สร้าง Skill

```
~/.pi/agent/skills/my-skill/SKILL.md
.pi/skills/my-skill/SKILL.md
```

---

## 12. Export & Share

```text
/copy              # คัดลอกข้อความล่าสุด
/export [path]     # ส่งออก HTML/JSONL
/share             # แชร์ session
```

```bash
# ส่งออก session
pi --export <input> [output]
```

---

## 13. Configuration Files

| ไฟล์ | ระดับ | หน้าที่ |
|---|---|---|
| `~/.pi/agent/settings.json` | Global | ตั้งค่าทั่วไป |
| `~/.pi/agent/keybindings.json` | Global | ปุ่มลัด |
| `~/.pi/agent/mcp.json` | Global | MCP servers |
| `~/.pi/agent/models.json` | Global | custom endpoints |
| `~/.pi/agent/auth.json` | Global | credentials |
| `.pi/settings.json` | Project | ตั้งค่าโปรเจกต์ |
| `.pi/mcp.json` | Project | MCP servers |
| `AGENTS.md` / `CLAUDE.md` | Context | คำสั่งถาวร |

---

## 14. Environment Variables

| ตัวแปร | คำอธิบาย |
|---|---|
| `PI_CODING_AGENT_DIR` | ตำแหน่ง agent directory |
| `PI_CODING_AGENT_SESSION_DIR` | ตำแหน่งเก็บ session |
| `PI_OFFLINE` | ปิดกิจกรรมเครือข่าย |
| `PI_SKIP_VERSION_CHECK` | ข้ามการเช็คเวอร์ชัน |
| `PI_SELF_UPDATE_COMMAND` | คำสั่งอัปเดต Pi เอง |
| `PI_CODEMODE_MAX_WORKERS` | จำนวน codemode workers |
| `PI_PROVIDER` | provider ปัจจุบัน (ใน shell tools) |
| `PI_MODEL` | โมเดลปัจจุบัน (ใน shell tools) |
| `PI_REASONING_LEVEL` | ระดับ reasoning (ใน shell tools) |

---

## 15. Keybindings

| ปุ่ม | การทำงาน |
|---|---|
| `Enter` | ส่งข้อความ |
| `Shift+Enter` | ขึ้นบรรทัดใหม่ |
| `Ctrl+G` | เปิด external editor |
| `Ctrl+L` | เปิด model selector |
| `Ctrl+P` | cycle โมเดลถัดไป |
| `Shift+Ctrl+P` / `Alt+P` | cycle โมเดลก่อนหน้า |
| `Shift+Tab` | cycle thinking level |
| `Ctrl+T` | ซ่อน/แสดง thinking blocks |
| `Ctrl+O` | ย่อ/ขยาย tool output |
| `Ctrl+X` | คัดลอกข้อความ |
| `Alt+Enter` / `Ctrl+Q` | queue follow-up |
| `Alt+Up` / `Alt+Q` | ดึง queued messages กลับ |
| `Escape` | ยกเลิก/หยุด |
| `Ctrl+C` | ล้าง editor / ออก |
| `Ctrl+D` | ออก (editor ว่าง) |

---

## :material-sitemap: 16. Quick Daily Workflow

```bash
# 1. เข้าไปในโปรเจกต์
cd /path/to/project

# 2. เปิด Pi
pi

# 3. เลือกโมเดล
/model

# 4. เริ่มงาน
"Refactor the auth module"

# 5. ใช้ skill ช่วย
/skill:code-reviewer review src/auth.ts

# 6. เรียก subagent
Use scout to map the auth flow

# 7. บันทึกผล
/export session.html

# 8. ออก
/quit

# 9. กลับมาทำต่อ
pi --continue
```
