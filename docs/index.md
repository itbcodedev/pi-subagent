---
title: คู่มือการใช้งาน Pi Dev ฉบับสมบูรณ์ (2026)
description: คู่มือ Pi Dev ภาษาไทยสำหรับนักพัฒนา ครอบคลุมการติดตั้ง คำสั่ง CLI การใช้งาน interactive การตั้งค่า เวิร์กโฟลว์สำหรับผู้เริ่มต้น และการแก้ปัญหาเบื้องต้น
---

![](./images/pidev.png)

# คู่มือการใช้งาน Pi Dev

> เอกสารนี้รวบรวมและเรียบเรียงคำสั่ง วิธีติดตั้ง และแนวทางการใช้งาน Pi Coding Agent สำหรับนักพัฒนา โดยผสานเนื้อหาจากเอกสารหลักของ Pi และคู่มือการติดตั้ง/ใช้งานจริง

---

![](./images/pi-opencode.avif)

## 1. Pi คืออะไร

- [https://pi.dev/](https://pi.dev/)
- [https://docs.pi.dev/latest](https://docs.pi.dev/latest)

![](./images/how-pi-coding-agent-works.webp)

Pi คือ **AI coding agent harness** แบบโอเพนซอร์สที่ทำงานบนเทอร์มินัล (Terminal-first) แทนที่จะทำงานเป็นเพียงเครื่องมือเติมโค้ดอัตโนมัติ (Autocomplete) ใน Editor แต่ Pi จะทำงานภายในโฟลเดอร์โปรเจกต์ของคุณโดยตรง ช่วยตรวจสอบไฟล์ รันคำสั่ง Shell แก้ไขโค้ด ตรวจสอบการเปลี่ยนแปลง และทำงานหลายขั้นตอนต่อเนื่องข้ามเซสชันที่บันทึกไว้ได้


**จุดเด่นของ Pi:**
- ทำงานแบบ interactive บน terminal (TUI)
- รองรับหลายโมเดล/ผู้ให้บริการ (Provider) และโมเดลรันในเครื่อง (เช่น Ollama / llama.cpp)
- สามารถขยายความสามารถด้วย extensions, skills, prompt templates, MCP และ themes
- รองรับโหมด automation เช่น `--print`, `--mode json`, และ RPC
- บันทึก session อัตโนมัติ พร้อมระบบแตกแขนง (Branching) และบีบอัดบริบท (Compaction)

### 1.1 ใครควรใช้ Pi Coding Agent?
Pi เหมาะสำหรับนักพัฒนาที่ต้องการ AI coding agent แบบโอเพนซอร์สที่เน้น CLI ควบคุมการตั้งค่าและคำสั่งโปรเจกต์ผ่าน `AGENTS.md` ได้อย่างอิสระ และต้องการความยืดหยุ่นในการสลับโมเดล (อาจไม่เหมาะหากคุณต้องการเพียงระบบ autocomplete ใน Editor หรือ Visual AI IDE แบบกราฟิก)

### 1.2 Pi vs Claude Code: เลือกตัวไหนดี?

| เลือก Pi Coding Agent หากคุณต้องการ... | เลือก Claude Code หากคุณต้องการ... |
|---|---|
| AI coding agent แบบโอเพนซอร์สบน Terminal | Coding agent อย่างเป็นทางการจาก Anthropic |
| รองรับผู้ให้บริการโมเดลหลายราย (OpenAI, Claude, Gemini, Ollama ฯลฯ) | เวิร์กโฟลว์ที่เน้นระบบนิเวศของ Claude เป็นหลัก |
| ควบคุมการตั้งค่าและคำสั่งโปรเจกต์ได้ละเอียด | เครื่องมือที่มีแนวทางการทำงานสำเร็จรูปชัดเจน |
| มีระบบ Session, Branching และ Compaction ใน CLI | การผสานรวมกับโมเดลตระกูล Claude อย่างแน่นหนา |

---

## 2. ความต้องการของระบบ (Prerequisites)

- **Node.js 22.19 หรือใหม่กว่า** และ **npm**
- สภาพแวดล้อม Terminal (รองรับ macOS, Linux, Windows)
- โฟลเดอร์โปรเจกต์ที่ต้องการให้ Pi ทำงานด้วย
- บัญชี Subscription หรือ API key ของผู้ให้บริการโมเดลที่รองรับ

ตรวจสอบเวอร์ชัน Node.js และ npm ในเครื่อง:
```bash
node --version
npm --version
```

---

## 3. การติดตั้ง Pi

### 3.1 ติดตั้งด้วยตัวติดตั้งจากเว็บ (แนะนำ)

**macOS / Linux:**
```bash
curl -fsSL [https://pi.dev/install.sh](https://pi.dev/install.sh) | sh
```

**Windows (PowerShell):**
```powershell
powershell -c "irm [https://pi.dev/install.ps1](https://pi.dev/install.ps1) | iex"
```

ตัวติดตั้งจะ:
- ล็อก dependency ทั้งหมด
- รองรับการอัปเดต Pi ด้วยคำสั่ง `pi update`
- ติดตั้ง Node.js ให้อัตโนมัติหากยังไม่มี

### 3.2 ติดตั้งผ่าน npm

```bash
npm install -g --ignore-scripts @earendil-works/pi-coding-agent
```

> Flag `--ignore-scripts` จะปิดการทำงานของ lifecycle scripts ระหว่างติดตั้ง (Pi ไม่จำเป็นต้องใช้ install scripts) วิธีนี้ไม่ได้ล็อก transitive dependencies และต้องมี Node.js 22.19+

### 3.3 ติดตั้งด้วย Nix (macOS / Linux)

```bash
nix profile add github:earendil-works/pi/stable
```

หากใช้ Nix รุ่นเก่า:
```bash
nix profile install github:earendil-works/pi/stable
```

อัปเดตด้วย:
```bash
nix profile upgrade pi
```

### 3.4 ตรวจสอบการติดตั้ง

```bash
pi --version
```

---

## :material-rocket-launch: 4. เริ่มต้นใช้งานอย่างรวดเร็ว

### 4.1 เปิด Pi ในโฟลเดอร์โปรเจกต์

![](./images/start-pi-in-your-project.webp)

```bash
cd /path/to/project
pi
```

Pi จะใช้โฟลเดอร์นี้เป็น working directory สำหรับ:
- ค้นหาไฟล์และคำสั่ง
- โหลดการตั้งค่าโปรเจกต์ (`.pi/` และ `AGENTS.md`)
- จัดกลุ่ม session ที่บันทึกไว้

### 4.2 เข้าสู่ระบบ / เลือกโมเดล

Pi รองรับการยืนยันตัวตน 2 รูปแบบหลัก:
1. **Subscription Login:** พิมพ์ `/login` ภายใน Pi เพื่อล็อกอินด้วยบัญชีที่รองรับ เช่น ChatGPT Plus/Pro (ผ่าน Codex), Claude Pro/Max หรือ GitHub Copilot
2. **API Key Setup:** ตั้งค่าผ่าน Environment Variable หรือใช้ `/login` เพื่อบันทึก API key ลงใน `auth.json`

```bash
# ตัวอย่างการตั้งค่า API Key ก่อนเปิด Pi
export OPENAI_API_KEY=sk-...
export ANTHROPIC_API_KEY=sk-ant-...
pi
```

> ⚠️ **ความปลอดภัย:** ห้ามเปิดเผย API Key ในภาพหน้าจอ ล็อกไฟล์ หรือเอกสารสาธารณะโดยเด็ดขาด

จากนั้นเลือกโมเดลที่ต้องการด้วยคำสั่ง:
```text
/model
```

- สามารถ เริ่มด้วย model การระบุ provider และ model
```
pi --provider openai --model gpt-4o
```

- หรือ การกำหนด แบบ ย่อ
```
pi --model openai/gpt-4o
```


![](./images/openrouter.png)
[https://openrouter.ai/](https://openrouter.ai/)

## Search Freemodel

![](./images/freemodel1.png)
[https://openrouter.ai/models?q=free](https://openrouter.ai/models?q=free)

- เลือก Nvidia
![](./images/freemodel2.png)

### 4.3 สั่งงาน Pi และการอ้างอิงไฟล์ (`@`)

ตัวอย่างคำสั่ง:
```text
Summarize @meeting-notes.md and save the action items to action-items.md
```

สัญลักษณ์ **`@`** ในคำสั่งของ AI Coding Agent (เช่น Pi, Claude Code, Cursor) ทำหน้าที่เป็น **File Reference / Context Inclusion (การอ้างอิงและแนบไฟล์เข้าสู่บริบททันที)** แบ่งการทำงานออกเป็น 3 ส่วนหลัก:

- **Auto-complete / Fuzzy File Search:** เมื่อพิมพ์ `@` ตามด้วยชื่อไฟล์ ระบบจะค้นหาไฟล์ใน Working Directory ปัจจุบันขึ้นมาให้เลือกอย่างรวดเร็วโดยไม่ต้องพิมพ์ Path เต็มด้วยตัวเอง
- **Direct Context Injection (ดึงเนื้อหาแนบเข้า Prompt ทันที):** ก่อนส่งคำสั่งไปยัง LLM ตัว Agent จะอ่านเนื้อหาทั้งหมดของ `meeting-notes.md` แล้วแทรกเข้าไปใน Prompt รอบแรกเลย ทำให้โมเดลเห็นข้อมูลทันทีโดย **ไม่ต้องเสียรอบ (Turn) เรียกใช้ Tool `read` เอง**
- **แยกแยะไฟล์อินพุตกับเอาต์พุต:**
  - `@meeting-notes.md` = **ไฟล์ต้นทางที่มีอยู่แล้ว** (สั่งให้อ่านและแนบเนื้อหามาทันที)
  - `action-items.md` (ไม่มี `@`) = **ชื่อไฟล์ปลายทางที่ยังไม่มีอยู่** (ระบุเป็นข้อความปกติเพื่อให้ Agent ใช้ Tool `write` สร้างไฟล์ใหม่ขึ้นมาภายหลัง)

ตัวอย่างคำสั่งเพิ่มเติม:
```text
Explain how this repository is structured and how to run its checks
```

```text
Compare @previous.csv with @current.csv and summarize the important changes
```

- พิมพ์ `@` เพื่อค้นหาไฟล์
- กด `Tab` เพื่อ auto-complete path
- ลากรูปภาพหรือ paste รูปภาพลง terminal ได้

### 4.4 กลับมาทำต่อ (Sessions & Branching)

![](./images/sessions-and-branching.webp)

Pi บันทึก session อัตโนมัติไว้ที่ `~/.pi/agent/sessions/` ออกจาก Pi แล้วกลับมาทำต่อได้ด้วย:

```bash
pi --continue
# หรือแบบย่อ
pi -c
```

หรือเลือก session อื่นด้วย `pi -r` หรือพิมพ์ `/resume` ขณะอยู่ใน Pi

---

## 5. เวิร์กโฟลว์สำหรับผู้เริ่มต้น & แนวทางปฏิบัติที่ดี

### 5.1 เวิร์กโฟลว์การใช้งานบนโปรเจกต์ใหม่อย่างปลอดภัย (6 ขั้นตอน)

หากเพิ่งเริ่มใช้ Pi อย่าเพิ่งสั่งแก้ไขโค้ดส่วนใหญ่อย่างรวดเร็ว ให้ทำตามขั้นตอนนี้เพื่อให้ควบคุมงานได้:

1. **เปิด Pi ในโปรเจกต์:**
   ```bash
   cd /path/to/project && pi
   ```
2. **ให้ Pi ทำความเข้าใจ Repository (อ่านอย่างเดียว):**
   ```text
   Summarize this repository and explain the main folders, languages, and build tools.
   ```
3. **ค้นหาคำสั่งพื้นฐานของโปรเจกต์:**
   ```text
   Find the commands for development, testing, linting, and building. Do not edit files.
   ```
4. **ขอแผนการแก้ไขก่อนลงมือทำจริง:**
   ```text
   I want to fix the failing tests. First explain the likely cause and propose a small plan. Do not edit files yet.
   ```
5. **อนุมัติการแก้ไขขนาดเล็กที่ตรวจสอบได้ง่าย:**
   ```text
   Make the smallest safe fix for the failing test and explain what you changed.
   ```
6. **รันคำสั่งตรวจสอบผลลัพธ์:**
   ```text
   Run the relevant test command for the files you changed and summarize the result.
   ```

### 5.2 แนวทางปฏิบัติที่ดีที่สุด (Best Practices)

- **เริ่มต้นด้วยคำสั่งแบบ Read-Only:** ให้ Pi อธิบายโครงสร้างและตรวจสอบความเสี่ยงก่อนสั่งแก้ไขไฟล์เสมอ
- **ใช้ Git Commit ทำ Checkpoint ก่อนเริ่มงาน:**
  ```bash
  git status
  git add .
  git commit -m "Checkpoint before using Pi"
  ```
- **แบ่งงานให้มีขนาดเล็ก:** หลีกเลี่ยงคำสั่งกว้าง ๆ อย่าง *"Refactor the whole app"* ให้ระบุเจาะจงเป็นส่วน ๆ แทน
- **เพิ่มคำสั่งเฉพาะโปรเจกต์ใน `AGENTS.md`:** ระบุคำสั่ง test, lint, กฎการจัดรูปแบบโค้ด โฟลเดอร์ที่ห้ามยุ่ง และข้อควรระวังในการ deploy
- **ให้ Pi อธิบายความเสี่ยงก่อนแก้ไฟล์สำคัญ:** เช่น ระบบ Authentication, Database Migrations, Payment Flows หรือ Production Config

---

## create AGENTS.md

```
# Project Instructions

- Run `npm run check` after code changes.
- Do not run production migrations locally.
- Keep changes small and reviewable.
- Explain risky changes before editing files.

```

### Pi loads context files at startup from:
- ~/.pi/agent/AGENTS.md for global instructions
- AGENTS.md or CLAUDE.md in parent directories
- AGENTS.md or CLAUDE.md in the current directory

หลังจาก เพิ่ม AGENTS.md  ให้ reload

```bash
/reload
```

![](./images/add-project-instructions.webp)

## 6. คำสั่งบน Command Line (CLI)

### 6.1 รูปแบบการเรียกใช้

```sh
pi [options] [--] [@files...] [messages...]
```

```sh
pi install <source> [options]
pi remove <source> [options]
pi uninstall <source> [options]
pi update [target] [options]
pi list
pi config [options]
pi auth login <provider> [--api-key] [--no-browser]
pi auth logout <provider>
pi auth <check|print-api-key|print-bearer-token> [options]
pi mcp <add|remove|list|login|logout> [options]
```

### 6.2 โหมดการทำงาน

| คำสั่ง | คำอธิบาย |
|---|---|
| `pi` | เปิด interactive TUI |
| `pi --print "คำสั่ง"` | รันครั้งเดียว แสดงผลทาง stdout แล้วออก |
| `git diff \| pi --print "Review this change"` | ส่งข้อมูลผ่าน pipe |
| `pi --mode json "คำสั่ง"` | รันครั้งเดียว ส่งออกเป็น JSONL |
| `pi --mode rpc` | โหมด RPC อ่านคำสั่งจาก stdin |

> `--print` และ `--mode json/rpc` จะไม่เปิด TUI

### 6.3 ตัวเลือกด้านโมเดล

| ตัวเลือก | คำอธิบาย |
|---|---|
| `--provider <name>` | จำกัดการค้นหาโมเดลเฉพาะ provider |
| `--model <pattern>` | เลือกโมเดลตาม ID หรือชื่อ (เช่น `openai/gpt-4o` หรือ `sonnet:high`) |
| `--api-key <key>` | ใช้ API key ชั่วคราว |
| `--thinking <level>` | ตั้งระดับ reasoning |
| `--models <patterns>` | กำหนดขอบเขตโมเดลสำหรับ cycling |
| `--list-models [search]` | แสดงรายการโมเดลที่ใช้ได้ |

ระดับ thinking: `off`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`
*(คำแนะนำ: ใช้ระดับต่ำสำหรับคำถามทั่วไป และใช้ระดับสูงสำหรับการดีบัก รีแฟกเตอร์ หรือการวิเคราะห์ที่ซับซ้อน)*

### 6.4 ตัวเลือกด้าน Session

| ตัวเลือก | คำอธิบาย |
|---|---|
| `-c`, `--continue` | ทำต่อ session ล่าสุดในโฟลเดอร์นี้ |
| `-r`, `--resume` | เปิดตัวเลือก session ที่บันทึกไว้ |
| `--session <path\|id>` | เปิด session ตาม path หรือ ID |
| `--session-id <id>` | เปิด/สร้าง session ด้วย ID ที่กำหนด |
| `--fork <path\|id>` | แตก session ใหม่จาก session ที่มีอยู่ |
| `--session-dir <dir>` | กำหนดโฟลเดอร์เก็บ session |
| `--no-session` | ใช้ session ใน memory ไม่บันทึกลงดิสก์ |
| `-n`, `--name <name>` | ตั้งชื่อ session |

### 6.5 ตัวเลือกด้าน Tools

| ตัวเลือก | คำอธิบาย |
|---|---|
| `-t`, `--tools <list>` | กำหนด tools ที่เปิดใช้ |
| `-xt`, `--exclude-tools <list>` | ปิด tools ที่ระบุ |
| `-nbt`, `--no-builtin-tools` | ปิด built-in tools |
| `-nt`, `--no-tools` | ปิดทุก tool |

**Tools ที่มีในตัว (built-in):**

| Tool | หน้าที่ |
|---|---|
| `read` | อ่านไฟล์ข้อความและรูปภาพ |
| `bash` | รันคำสั่ง shell |
| `powershell` | รันคำสั่ง PowerShell บน Windows |
| `edit` | แก้ไขข้อความในไฟล์ (Patch) |
| `write` | สร้างหรือเขียนทับไฟล์ |
| `grep` | ค้นหาข้อความในไฟล์ |
| `find` | ค้นหา path ด้วย glob |
| `ls` | แสดงรายการไฟล์ใน directory |

**ตัวอย่าง:**
```bash
# เปิดเฉพาะ read, bash, edit
pi --tools read,bash,edit

# เพิ่ม codemode เข้าไปในชุด default
pi --tools +codemode
```

### 6.6 ตัวเลือกทรัพยากรเสริม

| ตัวเลือก | คำอธิบาย |
|---|---|
| `-e`, `--extension <path>` | โหลด extension |
| `-ne`, `--no-extensions` | ปิด extensions ที่ค้นพบ |
| `--no-mcp` | ปิด built-in MCP support |
| `--skill <path>` | โหลด skill |
| `-ns`, `--no-skills` | ปิด skills |
| `--prompt-template <path>` | โหลด prompt template |
| `-np`, `--no-prompt-templates` | ปิด prompt templates |
| `--theme <path>` | โหลด theme |
| `--use-theme <name>` | เลือก theme เริ่มต้น |
| `-nc`, `--no-context-files` | ปิดการโหลด AGENTS.md / CLAUDE.md |

### 6.7 คำสั่งจัดการ Package

| งาน | คำสั่ง |
|---|---|
| ติดตั้ง package | `pi install <source>` |
| ถอนการติดตั้ง | `pi remove <source>` หรือ `pi uninstall <source>` |
| แสดงรายการ package | `pi list` |
| ตั้งค่า package | `pi config` |
| อัปเดต Pi | `pi update` |
| อัปเดตทุก package | `pi update --extensions` |
| อัปเดต package เดียว | `pi update <source>` |
| รีเฟรช model catalog | `pi update --models` |

> เพิ่ม `-l` หรือ `--local` เพื่อใช้ project settings แทน global

### 6.8 คำสั่งจัดการข้อมูลรับรอง

```bash
# เข้าสู่ระบบ provider
pi auth login <provider>

# ใช้ API key แทน sign-in
pi auth login <provider> --api-key

# ไม่เปิด browser
pi auth login <provider> --no-browser

# ออกจากระบบ provider
pi auth logout <provider>

# ตรวจสอบสถานะการเข้าสู่ระบบ
pi auth check --provider <provider>
```

### 6.9 คำสั่ง MCP

| คำสั่ง | คำอธิบาย |
|---|---|
| `pi mcp add <server> -- <command> [args...]` | เพิ่ม MCP stdio server |
| `pi mcp add <server> --url <url>` | เพิ่ม MCP HTTP server |
| `pi mcp remove <server>` | ลบ MCP server |
| `pi mcp list [--json]` | แสดงสถานะ MCP servers |
| `pi mcp login <server>` | Sign in กับ OAuth MCP server |
| `pi mcp logout <server>` | ลบ OAuth credentials |

---

## 7. การใช้งาน Interactive (TUI)

### 7.1 องค์ประกอบหน้าจอ

- **Transcript:** แสดงบทสนทนา การเรียก tool ผลลัพธ์ และ error
- **Editor:** พื้นที่พิมพ์คำสั่งและ prompt
- **Footer:** แสดงโฟลเดอร์ปัจจุบัน session โมเดล การใช้ context และค่าใช้จ่าย

### 7.2 การพิมพ์และส่งข้อความ

| การกระทำ | ผลลัพธ์ |
|---|---|
| `Enter` | ส่งข้อความ |
| `Shift+Enter` | ขึ้นบรรทัดใหม่ |
| `Ctrl+G` | เปิด external editor |
| `@` | ค้นหาไฟล์ |
| `Tab` | auto-complete path |

### 7.3 ส่งข้อความขณะ Pi กำลังทำงาน

| สิ่งที่ต้องการ | วิธี |
|---|---|
| แก้ไขงานปัจจุบัน | พิมพ์แล้วกด `Enter` |
| เพิ่มงานหลังจากงานปัจจุบัน | พิมพ์แล้วกด `Alt+Enter` |
| ดึงข้อความในคิวกลับมา | `Alt+Up` |
| หยุดงานปัจจุบัน | `Escape` |

> บน Windows/WSL อาจใช้ `Ctrl+Q` แทน `Alt+Enter` และ `Alt+Q` แทน `Alt+Up`

### :material-keyboard: 7.4 รันคำสั่งเทอร์มินัลภายใน Pi

รันคำสั่ง Shell และส่ง output ให้โมเดล:
```text
!git status
```

รันคำสั่ง Shell โดยไม่ส่ง output เข้าบริบทของโมเดล (ลดข้อมูลรบกวน):
```text
!!git status
```

### 7.5 คัดลอก/ส่งออก/แชร์

| คำสั่ง | คำอธิบาย |
|---|---|
| `/copy` หรือ `Ctrl+X` | คัดลอกข้อความตอบกลับล่าสุด |
| `/export [path]` | ส่งออก session เป็น HTML หรือ JSONL |
| `/share` | อัปโหลด session แล้วรับลิงก์ |

---

## 8. Slash Commands

พิมพ์ `/` ใน editor เพื่อค้นหาคำสั่ง

### 8.1 โมเดลและการตั้งค่า

| คำสั่ง | คำอธิบาย |
|---|---|
| `/settings` | เปิดหน้าต่างการตั้งค่าแบบโต้ตอบ |
| `/model [provider/model]` | เลือกโมเดล |
| `/thinking [level]` | ตั้งระดับ thinking |
| `/scoped-models` | ตั้งค่าโมเดลสำหรับ cycling |
| `/login [provider]` | เพิ่มการยืนยันตัวตน |
| `/logout` | ลบการยืนยันตัวตน |
| `/llama` | จัดการโมเดล llama.cpp |

### 8.2 Session และ Context (Compaction)

| คำสั่ง | คำอธิบาย |
|---|---|
| `/new` | เริ่ม session ใหม่ |
| `/resume` | เปิด session ที่บันทึกไว้ |
| `/name [name]` | ตั้ง/แสดงชื่อ session |
| `/session` | แสดงข้อมูล session |
| `/tree` | นำทาง session tree |
| `/fork` | สร้าง session ใหม่จากข้อความเก่า |
| `/clone` | ทำสำเนา session ปัจจุบัน |
| `/compact [instructions]` | บีบอัดประวัติการสนทนาเก่าเพื่อประหยัด context window (เช่น `/compact Focus on changed files and next steps.`) |
| `/import <path>` | นำเข้า session JSONL |

### 8.3 ส่งออกและแชร์

| คำสั่ง | คำอธิบาย |
|---|---|
| `/copy` | คัดลอกข้อความล่าสุด |
| `/export [path]` | ส่งออก session |
| `/share` | แชร์ session |
| `/bug [description]` | เตรียมรายงานบั๊ก |

### 8.4 Runtime และโปรเจกต์

| คำสั่ง | คำอธิบาย |
|---|---|
| `/trust` | บันทึกการตัดสินใจ trust โปรเจกต์ |
| `/mcp` | จัดการ MCP servers |
| `/reload` | โหลด keybindings, extensions, skills และ `AGENTS.md` ใหม่ |
| `/hotkeys` | แสดง keyboard shortcuts |
| `/changelog` | แสดง changelog |
| `/quit` | ออกจาก Pi |

---

## 9. Keybindings (แป้นพิมพ์ลัด)

กด `/hotkeys` เพื่อดู shortcuts ที่ใช้ได้

### 9.1 การเคลื่อนที่เคอร์เซอร์

| ปุ่ม | การทำงาน |
|---|---|
| `↑ / ↓` | เลื่อนเคอร์เซอร์ขึ้น/ลง |
| `← / →` หรือ `Ctrl+B / Ctrl+F` | เลื่อนซ้าย/ขวา |
| `Alt+← / Alt+→` | เลื่อนทีละคำ |
| `Home / Ctrl+A` | ไปต้นบรรทัด |
| `End / Ctrl+E` | ไปท้ายบรรทัด |
| `PageUp / PageDown` | เลื่อนขึ้น/ลงทีละหน้า |

### 9.2 การแก้ไขข้อความ

| ปุ่ม | การทำงาน |
|---|---|
| `Backspace` | ลบตัวอักษรก่อนหน้า |
| `Delete / Ctrl+D` | ลบตัวอักษรถัดไป |
| `Ctrl+W / Alt+Backspace` | ลบทีละคำย้อนหลัง |
| `Ctrl+U` | ลบจากตำแหน่งเคอร์เซอร์ถึงต้นบรรทัด |
| `Ctrl+K` | ลบจากตำแหน่งเคอร์เซอร์ถึงท้ายบรรทัด |
| `Ctrl+Y` | วางข้อความที่ลบล่าสุด |
| `Ctrl+Z` (Windows: `Ctrl+-`) | Undo |

### 9.3 การส่งข้อความและเลือก

| ปุ่ม | การทำงาน |
|---|---|
| `Enter` | ส่งข้อความ |
| `Shift+Enter / Ctrl+J` | ขึ้นบรรทัดใหม่ |
| `Tab` | Tab / autocomplete |
| `Escape / Ctrl+C` | ยกเลิก |

### 9.4 การควบคุมแอป

| ปุ่ม | การทำงาน |
|---|---|
| `Escape` | ยกเลิก/หยุดงาน |
| `Ctrl+C` | ล้าง editor (ครั้งแรก) / ออก (ครั้งที่สอง) |
| `Ctrl+D` | ออก (เมื่อ editor ว่าง) |
| `Ctrl+G` | เปิด external editor |
| `Ctrl+V` (Windows: `Alt+V / Ctrl+V`) | วาง clipboard |

### 9.5 โมเดลและ Thinking

| ปุ่ม | การทำงาน |
|---|---|
| `Ctrl+L` | เปิด model selector |
| `Ctrl+P` | cycle ไปโมเดลถัดไป |
| `Shift+Ctrl+P` (Windows: `Alt+P`) | cycle ไปโมเดลก่อนหน้า |
| `Shift+Tab` | cycle ระดับ thinking |
| `Ctrl+T` | ซ่อน/แสดง thinking blocks |

### :material-database: 9.6 Sessions

| ปุ่ม | การทำงาน |
|---|---|
| `Ctrl+P` | สลับการแสดง path |
| `Ctrl+S` | สลับ sort mode |
| `Ctrl+N` | toggle named-only filter |
| `Ctrl+R` | เปลี่ยนชื่อ session |
| `Ctrl+D` | ลบ session |

### 9.7 การแสดงผล

| ปุ่ม | การทำงาน |
|---|---|
| `Ctrl+O` | ย่อ/ขยาย tool output |
| `Ctrl+X` | คัดลอกข้อความ |
| `Alt+Enter` (Windows: `Ctrl+Q`) | queue follow-up |
| `Alt+Up` (Windows: `Alt+Q`) | ดึง queued messages กลับ editor |

---

## 10. การตั้งค่า (Configuration)

### 10.1 Agent Directory (Global)

ค่าเริ่มต้น: `~/.pi/agent` (ตั้งค่าตำแหน่งใหม่ด้วย `export PI_CODING_AGENT_DIR=/path/to/agent`)

| ไฟล์/โฟลเดอร์ | หน้าที่ |
|---|---|
| `settings.json` | การตั้งค่าทั่วไป |
| `keybindings.json` | กำหนด keyboard shortcuts |
| `mcp.json` | MCP servers ระดับ global |
| `models.json` | endpoint/model ที่กำหนดเอง |
| `auth.json` | credentials ที่บันทึกไว้ |
| `AGENTS.md` / `CLAUDE.md` | คำสั่งที่นำไปใช้กับทุกโปรเจกต์ |
| `SYSTEM.md` | แทนที่ system prompt เริ่มต้น |
| `APPEND_SYSTEM.md` | เพิ่มคำสั่งใน system prompt |
| `extensions/` | extensions ของผู้ใช้ |
| `skills/` | skills ของผู้ใช้ |
| `prompts/` | prompt templates |
| `themes/` | theme files |

### 10.2 Project `.pi` Directory (Local)

วางใน root ของโปรเจกต์ (จะเขียนทับค่าใน Global):

| ไฟล์/โฟลเดอร์ | หน้าที่ |
|---|---|
| `.pi/settings.json` | การตั้งค่าระดับโปรเจกต์ |
| `.pi/mcp.json` | MCP servers ระดับโปรเจกต์ |
| `.pi/SYSTEM.md` | system prompt เฉพาะโปรเจกต์ |
| `.pi/APPEND_SYSTEM.md` | เพิ่มคำสั่งเฉพาะโปรเจกต์ |
| `.pi/extensions/` | extensions ระดับโปรเจกต์ |
| `.pi/skills/` | skills ระดับโปรเจกต์ |
| `.pi/prompts/` | prompt templates ระดับโปรเจกต์ |
| `.pi/themes/` | themes ระดับโปรเจกต์ |

### 10.3 Context Files (`AGENTS.md`)

ตัวอย่างไฟล์ `AGENTS.md` ใน root ของโปรเจกต์:
```markdown
# Project Instructions
- Run `npm run check` after code changes.
- Do not run production migrations locally.
- Keep changes small and reviewable.
- Explain risky changes before editing files.
```

Pi จะค้นหา `AGENTS.md` หรือ `CLAUDE.md` จาก agent directory, working directory และ parent directories (หากมี `AGENTS.override.md` จะใช้แทนที่ใน directory เดียวกัน) หลังแก้ไขให้รัน `/reload`

---

## :material-brain: 11. การเลือกโมเดลและ Provider

### 11.1 วิธียืนยันตัวตน

| สิ่งที่มี | วิธีใช้ |
|---|---|
| Subscription ที่รองรับ | `/login` แล้ว sign in |
| API key | `/login` หรือตั้ง environment variable |
| โมเดล GGUF ในเครื่อง | เชื่อมต่อ llama.cpp router |
| Endpoint ที่เข้ากันได้ | ตั้งค่าใน `models.json` |
| Provider ที่ไม่รองรับ | สร้าง provider extension |

### :material-cog: 11.2 ตัวอย่างการตั้งค่า `models.json` สำหรับ Ollama

```json
{
  "$schema": "[https://pi.dev/schemas/models.schema.json](https://pi.dev/schemas/models.schema.json)",
  "providers": {
    "ollama": {
      "baseUrl": "http://localhost:11434/v1",
      "api": "openai-completions",
      "apiKey": "ollama",
      "models": [
        { "id": "qwen2.5-coder:7b" }
      ]
    }
  }
}
```

### 11.3 ลำดับการเลือก credentials

Pi ใช้ credentials ตามลำดับนี้:
1. Runtime `--api-key`
2. ที่บันทึกใน `auth.json`
3. `apiKey` ใน `models.json`
4. Environment variables หรือ ambient cloud credentials

---

## 12. Settings สำคัญ

ตัวอย่าง `~/.pi/agent/settings.json`:

```json
{
  "$schema": "[https://pi.dev/schemas/settings.schema.json](https://pi.dev/schemas/settings.schema.json)",
  "defaultProvider": "anthropic",
  "defaultModel": "sonnet:high",
  "defaultThinkingLevel": "medium",
  "theme": "system",
  "tuiMode": "fullscreen",
  "defaultTools": ["read", "bash", "edit", "write", "+codemode"],
  "externalEditor": "code --wait",
  "sessionDir": "~/.pi/sessions",
  "compaction": {
    "enabled": true,
    "reserveTokens": 16384,
    "keepRecentTokens": 20000
  }
}
```

### 12.1 Settings ที่ใช้บ่อย

| Setting | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `defaultProvider` | Automatic | provider เริ่มต้น |
| `defaultModel` | Automatic | โมเดลเริ่มต้น |
| `defaultThinkingLevel` | `"medium"` | ระดับ thinking เริ่มต้น |
| `theme` | `"system"` | ธีม |
| `tuiMode` | `"fullscreen"` | โหมด TUI |
| `defaultTools` | `read,bash,edit,write` | tools เปิดใช้ตั้งแต่เริ่ม |
| `sessionDir` | agent session dir | โฟลเดอร์เก็บ session |
| `externalEditor` | `$VISUAL`/`$EDITOR` | ตัว editor ภายนอก |
| `compaction` | enabled | ตั้งค่าการบีบอัด context อัตโนมัติ |

---

## 13. Environment Variables ที่สำคัญ

### :material-cog: 13.1 ตั้งค่าการทำงานของ Pi

| ตัวแปร | คำอธิบาย |
|---|---|
| `PI_CODING_AGENT_DIR` | เปลี่ยนตำแหน่ง agent directory |
| `PI_CODING_AGENT_SESSION_DIR` | เปลี่ยนตำแหน่งเก็บ session |
| `PI_OFFLINE` | ปิดกิจกรรมเครือข่าย |
| `PI_SKIP_VERSION_CHECK` | ข้ามการเช็คเวอร์ชันล่าสุด |
| `PI_SELF_UPDATE_COMMAND` | คำสั่งอัปเดต Pi เอง |
| `PI_TELEMETRY` | เปิด/ปิด telemetry |
| `PI_CODEMODE_MAX_WORKERS` | จำนวน codemode workers สูงสุด |

### :material-brain: 13.2 Provider API Keys

ตัวอย่าง: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `CLOUDFLARE_API_KEY`, `COPILOT_GITHUB_TOKEN`, `TYPESAFE_API_KEY`

### :material-database: 13.3 Session Environment สำหรับ shell tools

คำสั่งที่รันผ่าน `bash`/`powershell` จะได้รับตัวแปรเหล่านี้โดยอัตโนมัติ:

| ตัวแปร | คำอธิบาย |
|---|---|
| `PI_SESSION_ID` | ID ของ session ปัจจุบัน |
| `PI_SESSION_FILE` | path ของไฟล์ session |
| `PI_PROVIDER` | provider ที่เลือก |
| `PI_MODEL` | โมเดลที่เลือก |
| `PI_REASONING_LEVEL` | ระดับ reasoning ปัจจุบัน |

---

## 14. การปรับแต่ง Pi และความปลอดภัย

### 14.1 การปรับแต่งกลไกการทำงาน

| ความต้องการ | กลไก |
|---|---|
| คำสั่งถาวรสำหรับโฟลเดอร์ | `AGENTS.md` / `CLAUDE.md` |
| Reuse prompt จาก `/` menu | Prompt template |
| เพิ่มคำสั่งเฉพาะงาน + ไฟล์ประกอบ | Skill |
| เครื่องมือที่รันได้ / event handlers | Extension |
| ส่วนประกอบ terminal แบบกำหนดเอง | Terminal UI |
| เชื่อมต่อบริการโมเดลที่ไม่รองรับ | Custom provider |
| ติดตั้ง/แจกจ่ายหลายทรัพยากร | Pi package |

### :material-shield-check: 14.2 ความปลอดภัย

- Pi รันคำสั่งและแก้ไขไฟล์ด้วยสิทธิ์ของ process ที่รัน Pi
- **Project trust** ควบคุมว่า Pi จะโหลด resources ระดับโปรเจกต์หรือไม่
- Project trust **ไม่ใช่ sandbox** — ควรใช้ container สำหรับงานที่ไม่น่าเชื่อถือหรือ unattended
- ตรวจสอบคำสั่งและไฟล์ที่เปลี่ยนแปลงก่อนยอมรับ
- อย่าแชร์ session ที่มี credentials หรือข้อมูลลับ

---

## 15. การแก้ไขปัญหาเบื้องต้น (Troubleshooting)

- **`pi: command not found`:** โฟลเดอร์ global npm binary อาจไม่อยู่ใน `PATH` ให้ตรวจสอบตำแหน่งด้วย `npm bin -g` แล้วเพิ่มลงใน `PATH` ของระบบ หรือติดตั้งใหม่อีกครั้ง
- **ยืนยันตัวตนไม่ผ่าน:** รัน `/login` เพื่อเลือกผู้ให้บริการใหม่ หรือตรวจสอบค่าตัวแปรด้วย `echo $OPENAI_API_KEY` / `echo $ANTHROPIC_API_KEY`
- **Pi ใช้โมเดลผิดตัว:** ใช้คำสั่ง `/model` เพื่อสลับโมเดล หรือตรวจสอบค่าเริ่มต้นใน `settings.json`
- **Context เต็มหรือมากเกินไป:** พิมพ์ `/compact` เพื่อสรุปประวัติการสนทนาเก่าและเพิ่มพื้นที่ให้โค้ดปัจจุบัน
- **ไม่ต้องการบันทึกเซสชัน:** เปิดใช้งานด้วย `pi --no-session`
- **แก้ไข `AGENTS.md` แล้วไม่เห็นผล:** รีสตาร์ท Pi หรือพิมพ์ `/reload`

---

## 16. การถอนการติดตั้ง

**ถ้าติดตั้งผ่าน npm:**
```bash
npm uninstall -g @earendil-works/pi-coding-agent
```

**ถ้าติดตั้งด้วยตัวติดตั้ง:**
```bash
curl -fsSL [https://pi.dev/install.sh](https://pi.dev/install.sh) | sh
# แล้วเลือก Uninstall Pi
```

**ถ้าติดตั้งด้วย Nix:**
```bash
nix profile remove pi
```

> การถอนการติดตั้งไม่ลบ config, credentials, sessions หรือ packages ใน `~/.pi/agent/`

---

## :material-code-block-tags: 17. ตัวอย่างการใช้งานทั่วไป

```bash
# เปิด Pi ในโปรเจกต์
cd my-project
pi

# รันครั้งเดียวจาก command line
pi --print "Summarize README.md"

# รวมไฟล์ใน prompt
pi --print "Review @src/main.ts and @src/utils.ts"

# เปิดเฉพาะบาง tools
pi --tools read,bash,edit --print "Find bugs in src/"

# ทำต่อ session ล่าสุด
pi --continue

# อัปเดต Pi และ packages
pi update --all
```

---

## 18. ทรัพยากรเพิ่มเติม

- เว็บไซต์: https://pi.dev
- เอกสารทางการ: https://docs.pi.dev/latest
- รายการโมเดล: https://pi.dev/models
- npm package: https://www.npmjs.com/package/@earendil-works/pi-coding-agent
- Discord: https://discord.com/invite/3cU7Bz4UPx

---

*เรียบเรียงและแปลจากเอกสารหลักของ Pi และคู่มือ BestAlternative (2026) สำหรับใช้เป็นคู่มืออ้างอิงภาษาไทย*