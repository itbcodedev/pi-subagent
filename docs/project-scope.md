---
title: ความหมายของ Project และ Working Directory ใน Pi
description: อธิบายว่า Pi ใช้ working directory อย่างไร ความแตกต่างระหว่าง Global และ Project config และต้องสร้างโฟลเดอร์ใหม่ทุกครั้งหรือไม่
---

# ความหมายของ Project และ Working Directory ใน Pi

คำถามที่พบบ่อย: *"ต้องสร้างโฟลเดอร์ใหม่ทุกครั้งไหม เวลาทำงานคนละเรื่อง?"* หรือ *"run `pi` ในโปรเจกต์ กับ run `pi` ที่อื่น ต่างกันอย่างไร?"*

บทนี้จะอธิบายให้ชัดเจน

---

## อะไรคือ "Project" ใน Pi

ใน Pi **"project" ไม่ใช่ไฟล์ config หรือการลงทะเบียนอะไร** แต่หมายถึง **working directory ที่คุณรัน `pi`**

```bash
cd /path/to/project
pi
```

หมายความว่า:
- `/path/to/project` คือ project ของ session นี้
- Pi จะค้นหาไฟล์ต่าง ๆ จากโฟลเดอร์นี้
- Sessions จะถูกจัดกลุ่มตามโฟลเดอร์นี้

---

## Working Directory มีผลกับอะไรบ้าง

เมื่อคุณรัน `pi` ในโฟลเดอร์ใดโฟลเดอร์หนึ่ง Pi จะใช้โฟลเดอร์นั้นเป็นจุดศูนย์กลางสำหรับ:

| สิ่งที่ Pi ทำ | ผลจาก working directory |
|---|---|
| ค้นหา `AGENTS.md` / `CLAUDE.md` | อ่านจากโฟลเดอร์ปัจจุบันและ parent directories |
| โหลด `.pi/settings.json` | อ่านจาก `.pi/settings.json` ของโฟลเดอร์นี้ |
| โหลด `.pi/agents/` | อ่านจาก `.pi/agents/` ของโฟลเดอร์นี้ |
| โหลด `.pi/skills/` | อ่านจาก `.pi/skills/` ของโฟลเดอร์นี้ |
| โหลด `.pi/extensions/` | อ่านจาก `.pi/extensions/` ของโฟลเดอร์นี้ |
| โหลด `.pi/prompts/` | อ่านจาก `.pi/prompts/` ของโฟลเดอร์นี้ |
| ค้นหาไฟล์ด้วย `@` | ค้นหาจากโฟลเดอร์นี้ |
| บันทึก Session | จัดกลุ่ม session ตามโฟลเดอร์นี้ |

---

## Global vs Project ในทางปฏิบัติ

### Global Configuration

อยู่ที่ `~/.pi/agent/` ใช้ได้กับ **ทุกโฟลเดอร์** ที่คุณรัน `pi`

```
~/.pi/agent/
├── settings.json      # ตั้งค่าทั่วไป
├── agents/            # global agents
├── skills/            # global skills
├── extensions/        # global extensions
├── prompts/           # global prompts
└── themes/            # global themes
```

### Project Configuration

อยู่ที่ `.pi/` ภายในโฟลเดอร์โปรเจกต์ ใช้ได้เฉพาะเมื่อรัน `pi` ในโฟลเดอร์นั้น

```
my-project/
├── .pi/
│   ├── settings.json
│   ├── agents/
│   ├── skills/
│   ├── extensions/
│   ├── prompts/
│   └── themes/
├── src/
└── README.md
```

> โปรเจกต์ config จะโหลดก็ต่อเมื่อคุณให้ **project trust**

---

## ต้องสร้างโฟลเดอร์ใหม่ทุกครั้งหรือไม่

### กรณีที่ 1: งานที่ไม่เกี่ยวข้องกัน → ควรแยกโฟลเดอร์

ถ้าคุณทำงานคนละเรื่องกัน เช่น:
- โปรเจกต์ A: Web API
- โปรเจกต์ B: Mobile app
- งานส่วนตัว: เขียน blog

ควรแยกโฟลเดอร์:

```
~/work/
├── project-a/
├── project-b/
└── my-blog/
```

แล้วรัน `pi` ในแต่ละโฟลเดอร์ตามงาน

```bash
cd ~/work/project-a
pi
```

```bash
cd ~/work/my-blog
pi
```

**เหตุผล:**
- Session ไม่ปนกัน
- `.pi/settings.json` ของแต่ละงานไม่ปนกัน
- `AGENTS.md` ของแต่ละงานไม่ปนกัน
- Pi จะเข้าใจ context ของแต่ละโปรเจกต์ถูกต้อง

### กรณีที่ 2: งานย่อยในโปรเจกต์เดียวกัน → ใช้โฟลเดอร์เดิม

ถ้าคุณทำงานย่อยหลายอย่างในโปรเจกต์เดียวกัน เช่น:
- แก้ไข API endpoint
- refactor database layer
- เขียน test

ไม่จำเป็นต้องสร้างโฟลเดอร์ใหม่ ให้รัน `pi` ใน root ของโปรเจกต์เสมอ

```bash
cd ~/work/project-a
pi
```

แล้วใช้ `/new` หรือ `/fork` เพื่อสร้าง session ใหม่ภายในโปรเจกต์เดียวกัน

### กรณีที่ 3: งานทั่วไปไม่มีโปรเจกต์ชัดเจน → ใช้โฟลเดอร์ทั่วไป

ถ้าเป็นงานทั่วไป เช่น:
- ถามคำถามทั่วไป
- สร้าง script ชั่วคราว
- ทดลอง idea

คุณอาจสร้างโฟลเดอร์สำหรับงานทั่วไป:

```bash
mkdir -p ~/pi-sessions/general
cd ~/pi-sessions/general
pi
```

หรือรัน `pi` ในโฟลเดอร์ home ก็ได้ แต่ระวังว่า session จะถูกจัดกลุ่มตามโฟลเดอร์นั้น

---

## ตัวอย่างการใช้งานจริง

### สถานการณ์: ทำงาน 2 โปรเจกต์สลับกัน

```bash
# ทำงานโปรเจกต์ A
cd ~/work/api-server
pi
# ... ทำงาน ...
# ออกจาก Pi

# สลับไปโปรเจกต์ B
cd ~/work/dashboard-ui
pi
# ... ทำงาน ...
```

แต่ละโปรเจกต์มี:
- Session ของตัวเอง
- `.pi/settings.json` ของตัวเอง (ถ้ามี)
- `.pi/agents/` ของตัวเอง (ถ้ามี)
- `AGENTS.md` ของตัวเอง (ถ้ามี)

### สถานการณ์: กลับมาทำงานต่อ

```bash
cd ~/work/api-server
pi --continue
```

`--continue` จะเปิด session ล่าสุดของโฟลเดอร์ `~/work/api-server` ไม่ใช่ session ของโฟลเดอร์อื่น

---

## :material-shield-check: Project Trust คืออะไร

เมื่อ Pi พบว่าโฟลเดอร์ปัจจุบันมี `.pi/` หรือ `.agents/` Pi จะถามว่า:

```
Trust project-local resources?
```

- **Yes / Always**: โหลด project config ทั้งหมด
- **No / Never**: ไม่โหลด project config ใช้แค่ global config
- **Once**: โหลดครั้งนี้ครั้งเดียว

คำตอบนี้สำคัญเพราะ project config สามารถสั่งให้ Pi รันโค้ดหรือแก้ไขไฟล์ได้

---

## สรุป

| คำถาม | คำตอบ |
|---|---|
| ต้องสร้างโฟลเดอร์ใหม่ทุกครั้งไหม? | ไม่จำเป็น ถ้างานอยู่ในโปรเจกต์เดียวกัน แต่ควรแยกถ้าเป็นงานคนละเรื่อง |
| `pi` ในโฟลเดอร์ A กับโฟลเดอร์ B ต่างกันไหม? | ต่างกัน เพราะ working directory ต่างกัน |
| Global config ใช้เมื่อไหร่? | ใช้ทุกครั้งที่รัน Pi |
| Project config ใช้เมื่อไหร่? | ใช้เฉพาะเมื่อรัน Pi ในโฟลเดอร์นั้น และให้ trust |
| Session แยกกันไหม? | แยกกันตาม working directory |

---

## แนวทางปฏิบัติที่แนะนำ

1. **สร้างโฟลเดอร์สำหรับแต่ละโปรเจกต์** ที่ทำงานจริงจัง
2. **รัน `pi` จาก root ของโปรเจกต์** เสมอ
3. **ใช้ Global config** สำหรับสิ่งที่ใช้ร่วมทุกงาน
4. **ใช้ Project config** สำหรับสิ่งที่เฉพาะโปรเจกต์
5. **ใช้ `--continue`** เมื่อกลับมาทำงานต่อในโปรเจกต์เดิม
6. **ใช้ `/new` หรือ `/fork`** เมื่อต้องการเริ่มงานใหม่ในโปรเจกต์เดียวกัน
