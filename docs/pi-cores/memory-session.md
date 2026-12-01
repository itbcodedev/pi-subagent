:newspaper: **สรุปสั้น ๆ:** Session memory ของ Pi คือระบบที่บันทึกบทสนทนา การเรียก tools และการแตก branch ของงานทั้งหมดไว้ในไฟล์ JSONL ทำให้กลับมาทำต่อ แยกสายงาน หรือย้อนกลับไปจุดใดก็ได้โดยไม่สูญเสียประวัติ

# Session & Memory ใน Pi

## Session Memory คืออะไร

Session memory ใน Pi คือ **ประวัติการทำงานทั้งหมด** ระหว่างคุณกับ agent ในรอบหนึ่ง ประกอบด้วย:

- ข้อความที่คุณส่ง (user messages)
- คำตอบของ agent (assistant messages)
- ผลลัพธ์จาก tools (read, bash, edit, write, grep, ฯลฯ)
- การแตก branch และสรุป context
- ชื่อ session, โมเดลที่ใช้, thinking level

Pi ใช้ข้อมูลเหล่านี้เป็น **context** ส่งให้โมเดลทุกครั้งที่ตอบคำถาม ยิ่ง session ยาว context ยิ่งเยอะ ทำให้ agent จำได้ว่ากำลังทำอะไรอยู่

---

## เก็บไว้ที่ไหน

Pi บันทึก session เป็นไฟล์ **JSONL** (JSON Lines) โดยแยกตาม working directory:

```
~/.pi/agent/sessions/
└── <encoded-working-directory>/
    ├── <session-id>.jsonl
    ├── <session-id>.jsonl
    └── ...
```

ตัวอย่าง path จริง:

```
~/.pi/agent/sessions/Users_alice_projects_myapp/
├── abc123.jsonl
├── def456.jsonl
└── ghi789.jsonl
```

### โครงสร้างภายใน JSONL

แต่ละบรรทัดคือ 1 entry:

```json
{"id": "msg_001", "type": "user", "content": "Fix the auth bug"}
{"id": "msg_002", "type": "assistant", "content": "I'll investigate..."}
{"id": "tool_001", "type": "tool_result", "tool": "bash", "result": "..."}
{"id": "msg_003", "type": "assistant", "content": "Found it..."}
```

> ไฟล์เป็น **append-only** เขียนต่อท้ายตลอด ไม่ลบหรือแก้ไข entry เก่า

---

## :material-database: Session Tree

Pi ไม่ได้เก็บ session เป็นเส้นตรงธรรมดา แต่เป็น **ต้นไม้ (tree)**:

```
Session Tree
│
├─ [1] User: "Fix auth bug"
│   ├─ [2] Agent: "I'll check auth.ts"
│   │   ├─ [3] Agent: "Option A: change middleware"
│   │   │   └─ [4] User: "Too complex"  ← จุดนี้ย้อนกลับได้
│   │   └─ [5] Agent: "Option B: add guard"
│   │       └─ [6] User: "Try this"     ← หรือแตก branch ใหม่
│   │           └─ ...
```

ข้อดีของ tree:
- ย้อนกลับไปจุดใดก็ได้โดยไม่สูญเสียประวัติ
- แตก branch ทดลองหลาย ๆ ทาง
- เปรียบเทียบผลลัพธ์ของแต่ละแนวทาง

---

## คำสั่งจัดการ Session Memory

### `/tree` — นำทางและแตก Branch

เปิดมุมมองต้นไม้ของ session ปัจจุบัน

```text
/tree
```

**ตัวอย่าง:**

สมมติคุณให้ agent แก้ auth bug แล้ว agent เสนอ 2 ทางเลือก คุณใช้ `/tree` เพื่อย้อนกลับไปเลือกทางเลือกที่ 2 แทน

```text
You: Fix the auth bug
Agent: I found two options...
You: /tree
[Pi เปิด tree view]
You: [เลือก message ที่ agent เสนอ option B]
```

### `/fork` — แยก Session ใหม่

สร้าง session ใหม่จากข้อความก่อนหน้า โดยคัดลอกประวัติมาด้วย

```text
/fork
```

**ตัวอย่าง:**

คุณกำลัง refactor auth แต่อยากลองวิธีใหม่โดยไม่ทำลาย session ปัจจุบัน

```text
You: /fork
[Pi สร้าง session ใหม่จากจุดปัจจุบัน]
You: Try a completely different approach using JWT
```

### `/clone` — ทำสำเนา Session

คัดลอก session ปัจจุบันไปสร้างเป็น session ใหม่

```text
/clone
```

**ตัวอย่าง:**

คุณอยากทดลอง idea ใหม่โดยไม่กลัวเสีย session ที่ทำมา

```text
You: /clone
[Pi สร้าง session ใหม่ที่เหมือนกันทุกประการ]
```

### `/resume` — เปิด Session เก่า

แสดงรายการ session ที่บันทึกไว้และเลือกกลับมาทำต่อ

```text
/resume
```

**ตัวอย่าง:**

คุณปิด Pi ไปเมื่อวาน วันนี้กลับมาทำต่อ

```bash
cd ~/projects/myapp
pi --resume
```

หรือภายใน Pi:

```text
/resume
```

### `/new` — เริ่ม Session ใหม่

เริ่มต้น session ใหม่ในโปรเจกต์เดิม

```text
/new
```

**ตัวอย่าง:**

จบงาน refactor แล้ว อยากเริ่ม feature ใหม่

```text
You: /new
Agent: Started new session.
You: Add user profile page
```

### `/name` — ตั้งชื่อ Session

ตั้งชื่อให้ session ปัจจุบัน เพื่อง่ายต่อการค้นหา

```text
/name auth-refactor-session
```

**ตัวอย่าง:**

```text
You: /name auth-refactor-jan-2025
Agent: Session name updated.
```

หากไม่ใส่ชื่อ จะแสดงชื่อปัจจุบัน

```text
/name
```

### `/compact` — บีบอัด Context

เมื่อ session ยาวเกินไป Pi จะสรุปบทสนทนาเก่าให้สั้นลง เพื่อประหยัด token

```text
/compact
```

**ตัวอย่าง:**

Session มี 50,000 tokens แล้ว เริ่มช้าและแพง

```text
You: /compact
Agent: Compacted conversation history.
```

หรือบีบอัดพร้อมคำสั่งเพิ่มเติม:

```text
/compact Keep the API decisions but summarize the debugging steps
```

### `/session` — ดูข้อมูล Session

แสดงรายละเอียด session ปัจจุบัน

```text
/session
```

แสดง:
- ไฟล์ session
- จำนวน messages
- token usage
- โมเดลที่ใช้

### `/import` — นำเข้า Session

นำเข้าไฟล์ JSONL session จากภายนอก

```text
/import /path/to/session.jsonl
```

---

## :material-keyboard: CLI Commands สำหรับ Session

```bash
# ทำต่อ session ล่าสุดในโฟลเดอร์นี้
pi --continue

# เปิดตัวเลือก session ที่บันทึกไว้
pi --resume

# เปิด session ตาม ID
pi --session <session-id>

# สร้าง session ด้วย ID กำหนด
pi --session-id my-feature

# แตก session ใหม่จาก session ที่มี
pi --fork <session-id>

# ไม่บันทึก session
pi --no-session

# ตั้งชื่อ session ตอนเริ่ม
pi -n "quick-fix"
```

---

## ตัวอย่างการใช้งานจริง

### สถานการณ์ 1: ลองหลายแนวทาง

```text
You: Refactor the auth module
Agent: I can see two approaches...

[agent เสนอ approach A]
You: /tree
[เลือกจุดก่อน approach A]
You: Try approach B instead

[ทำ approach B ไปสักพัก]
You: /fork
You: Actually, let's combine both approaches
```

### สถานการณ์ 2: กลับมาทำงานต่อ

```bash
# เมื่อวานทำงานใน ~/projects/api
cd ~/projects/api
pi --continue
```

### สถานการณ์ 3: จัดการ session ยาว

```text
You: [ทำงานมา 2 ชั่วโมง 30,000 tokens]
You: /compact
Agent: Compacted.
You: Continue from where we left off
```

### สถานการณ์ 4: แยกงานใหม่

```text
You: Finish implementing login
Agent: Done.

You: /name login-feature
You: /new
You: Now implement password reset
```

---

## :material-keyboard: สรุปคำสั่ง Session Memory

| คำสั่ง | หน้าที่ |
|---|---|
| `/tree` | ดูและนำทาง session tree |
| `/fork` | แยก session ใหม่จากจุดปัจจุบัน |
| `/clone` | ทำสำเนา session |
| `/resume` | เปิด session เก่า |
| `/new` | เริ่ม session ใหม่ |
| `/name` | ตั้งชื่อ session |
| `/compact` | บีบอัด context |
| `/session` | ดูข้อมูล session |
| `/import` | นำเข้า session JSONL |

---

## ข้อควรระวัง

- Session บันทึกอัตโนมัติ แต่ใช้ `--no-session` ถ้าไม่ต้องการเก็บ
- Session แยกตาม working directory อย่าเปิดผิดโฟลเดอร์ถ้าอยากทำต่อ
- `/compact` ช่วยประหยัด token แต่อาจสูญเสียรายละเอียดเล็กน้อย
- `/fork` และ `/clone` สร้างไฟล์ session ใหม่ ใช้พื้นที่เพิ่ม
