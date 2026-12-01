---
title: Pi Commands Cheat Sheet
description: สรุปคำสั่ง Pi สำหรับควบคุมการทำงานของ Agents แบบรวดเร็ว
---

# Pi Commands Cheat Sheet

เอกสารนี้รวบรวมคำสั่งสำคัญของ Pi สำหรับควบคุมการทำงานของ Agents ไว้ในที่เดียว

---

## 1. CLI Commands

### เริ่มต้นใช้งาน

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `pi` | เปิด Pi interactive mode ในโฟลเดอร์ปัจจุบัน |
| `pi --print "prompt"` | รันครั้งเดียว แสดงผลทาง stdout |
| `pi --mode json "prompt"` | รันครั้งเดียว ส่งออก JSONL |
| `pi --continue` | ทำต่อ session ล่าสุด |
| `pi --resume` | เลือก session ที่บันทึกไว้ |
| `pi --no-session` | ใช้ session ใน memory ไม่บันทึก |

### ตัวเลือกโมเดล

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `pi --model <pattern>` | เลือกโมเดล |
| `pi --provider <name>` | จำกัด provider |
| `pi --thinking <level>` | ตั้งระดับ thinking |
| `pi --list-models` | แสดงรายการโมเดล |
| `pi --api-key <key>` | ใช้ API key ชั่วคราว |

### ตัวเลือก Tools

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `pi --tools <list>` | กำหนด tools ที่ใช้ |
| `pi --tools +codemode` | เพิ่ม codemode |
| `pi --exclude-tools <list>` | ปิด tools ที่ระบุ |
| `pi --no-tools` | ปิดทุก tool |

---

## :material-keyboard: 2. Slash Commands

### :material-cog: โมเดลและการตั้งค่า

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `/model` | เลือกโมเดล |
| `/thinking [level]` | ตั้งระดับ thinking |
| `/login [provider]` | เข้าสู่ระบบ provider |
| `/logout` | ออกจากระบบ provider |
| `/settings` | เปิดการตั้งค่า |

### :material-database: Session

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `/new` | เริ่ม session ใหม่ |
| `/resume` | เปิด session ที่บันทึกไว้ |
| `/name [name]` | ตั้ง/ดูชื่อ session |
| `/session` | ข้อมูล session |
| `/tree` | นำทาง session tree |
| `/fork` | แตก session ใหม่ |
| `/clone` | ทำสำเนา session |
| `/compact` | บีบอัด context |

### การทำงาน

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `/reload` | โหลด config, skills, extensions ใหม่ |
| `/trust` | บันทึก project trust |
| `/mcp` | จัดการ MCP servers |
| `/hotkeys` | แสดง keyboard shortcuts |
| `/quit` | ออกจาก Pi |

### ส่งออกและแชร์

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `/copy` | คัดลอกข้อความล่าสุด |
| `/export [path]` | ส่งออก session |
| `/share` | แชร์ session |

---

## 3. Agent Control Commands

### ควบคุมการทำงานขณะรัน

| การกระทำ | ปุ่ม/คำสั่ง |
|---|---|
| หยุดงานปัจจุบัน | `Escape` |
| ส่งข้อความต่อ | `Enter` |
| ส่ง follow-up | `Alt+Enter` (Windows: `Ctrl+Q`) |
| ดึงข้อความคิวกลับ | `Alt+Up` (Windows: `Alt+Q`) |
| ขึ้นบรรทัดใหม่ | `Shift+Enter` |

### รันคำสั่งเทอร์มินัล

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `!git status` | รันคำสั่งและส่ง output ให้ agent |
| `!!git status` | รันคำสั่งโดยไม่ส่ง output ให้ agent |

---

## :material-keyboard: 4. Subagent Commands

### :material-robot: เรียก Subagent

| คำสั่ง | โหมด |
|---|---|
| `Use scout to find auth code` | Single |
| `Run 2 scouts in parallel: find models and find providers` | Parallel |
| `Use a chain: scout then planner then worker` | Chain |

### :material-sitemap: Workflow Prompts

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `/implement <task>` | scout → planner → worker |
| `/scout-and-plan <task>` | scout → planner |
| `/implement-and-review <task>` | worker → reviewer → worker |

---

## 5. Skill Commands

### เรียก Skill

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `/skill:<name>` | โหลด skill ที่ระบุ |
| `/skill:pdf-tools extract file.pdf` | โหลด skill พร้อม task |

### ติดตั้ง Skill

| Scope | คำสั่ง |
|---|---|
| Global | `pi install npm:<package>` |
| Global from GitHub | `pi install git:github.com/<user>/<repo>` |
| Project | `pi install --local npm:<package>` |
| Project from GitHub | `pi install --local git:github.com/<user>/<repo>` |

---

## 6. Keybindings สำคัญ

| ปุ่ม | การทำงาน |
|---|---|
| `Enter` | ส่งข้อความ |
| `Shift+Enter` | ขึ้นบรรทัดใหม่ |
| `Ctrl+G` | เปิด external editor |
| `Ctrl+L` | เปิด model selector |
| `Ctrl+P` | cycle ไปโมเดลถัดไป |
| `Shift+Tab` | cycle thinking level |
| `Ctrl+O` | ย่อ/ขยาย tool output |
| `Ctrl+X` | คัดลอกข้อความ |
| `Escape` | ยกเลิก/หยุด |
| `Ctrl+C` | ล้าง editor / ออก |
| `Ctrl+D` | ออก (เมื่อ editor ว่าง) |

---

## 7. File References

| คำสั่ง | ผลลัพธ์ |
|---|---|
| `@` | ค้นหาไฟล์ |
| `@filename.md` | แนบไฟล์ใน prompt |
| `Tab` | auto-complete path |

---

## 8. Environment Variables

| ตัวแปร | คำอธิบาย |
|---|---|
| `PI_CODING_AGENT_DIR` | ตำแหน่ง agent directory |
| `PI_CODING_AGENT_SESSION_DIR` | ตำแหน่งเก็บ session |
| `PI_OFFLINE` | ปิดกิจกรรมเครือข่าย |
| `PI_MODEL` | โมเดลปัจจุบัน (ภายใน shell tools) |
| `PI_PROVIDER` | provider ปัจจุบัน (ภายใน shell tools) |

---

## 9. การตั้งค่าไฟล์

| ไฟล์ | ระดับ |
|---|---|
| `~/.pi/agent/settings.json` | Global |
| `~/.pi/agent/agents/*.md` | Global agents |
| `~/.pi/agent/skills/*/SKILL.md` | Global skills |
| `.pi/settings.json` | Project |
| `.pi/agents/*.md` | Project agents |
| `.pi/skills/*/SKILL.md` | Project skills |
| `AGENTS.md` / `CLAUDE.md` | Context files |

---

## :material-robot: 10. Quick Reference การควบคุม Agent

```text
# เริ่มต้น
pi

# เริ่ม session ใหม่
/new

# เปลี่ยนโมเดล
/model

# ตั้ง thinking level
/thinking high

# โหลด skill
/skill:code-reviewer

# เรียก subagent
Use scout to explore the auth module

# หยุดงาน
Escape

# บีบอัด context
/compact

# ส่งออก
/export

# ออก
/quit
```
