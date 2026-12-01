:newspaper: **Live site:** [https://itbcodedev.github.io/pi-subagent/](https://itbcodedev.github.io/pi-subagent/)

# Pi Dev Manual

คู่มือการใช้งาน **Pi Dev** ภาษาไทย สำหรับนักพัฒนา รวบรวมเนื้อหาตั้งแต่การติดตั้ง คำสั่งพื้นฐาน ไปจนถึงเทคนิคขั้นสูง เช่น Subagents, Skills, Extensions และการ integrate Pi เข้ากับแอปพลิเคชัน

---

## :material-book-open: เนื้อหาหลัก

| หมวด | รายละเอียด |
|---|---|
| [หน้าหลัก](docs/index.md) | ภาพรวม Pi Dev, การติดตั้ง, คำสั่งพื้นฐาน |
| [ความหมายของ Project](docs/project-scope.md) | อธิบาย working directory, global vs project config |
| [Pi Core](docs/pi-cores/) | สถาปัตยกรรมหลัก, Session & Memory, Git Workflow |
| [Pi Skills](docs/skills/) | การติดตั้ง/สร้าง/ใช้งาน Skills, ตัวอย่าง skills ยอดนิยม |
| [Pi Subagents](docs/pi-subagents/) | การใช้งาน subagents, custom agents, modes, workflows |
| [Pi Extensions](docs/pi-extensions/) | การติดตั้งและสร้าง extensions |
| [React + Pi Agent](docs/react-pi-agents/) | ตัวอย่างแอป React + TypeScript + Pi SDK |
| [OpenAI Responses API](docs/openai-response-api/) | คู่มือใช้งาน OpenAI Responses API |

---

## :material-download: การติดตั้ง Pi

```bash
# macOS / Linux
curl -fsSL https://pi.dev/install.sh | sh

# Windows
powershell -c "irm https://pi.dev/install.ps1 | iex"

# หรือผ่าน npm
npm install -g --ignore-scripts @earendil-works/pi-coding-agent
```

---

## :material-web: ดูเอกสารออนไลน์

เอกสารถูก deploy อัตโนมัติผ่าน GitHub Pages:

**[https://itbcodedev.github.io/pi-subagent/](https://itbcodedev.github.io/pi-subagent/)**

---

## :material-cog: รันเอกสารในเครื่อง

### ข้อกำหนด

- Python 3.x
- Node.js 22.19+ (สำหรับตัวอย่าง React)

### ขั้นตอน

```bash
# Clone repo
git clone https://github.com/itbcodedev/pi-subagent.git
cd pi-subagent

# สร้าง virtual environment
python -m venv venv

# Windows
.\venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# ติดตั้ง dependencies
pip install mkdocs mkdocs-materialx pymdown-extensions

# รัน dev server
mkdocs serve
```

จากนั้นเปิด http://127.0.0.1:8000

---

## :material-folder: โครงสร้างโปรเจกต์

```
pi-subagent/
├── docs/                       # เอกสาร MkDocs
│   ├── index.md               # หน้าหลัก
│   ├── project-scope.md       # ความหมายของ Project
│   ├── pi-cores/              # Pi Core
│   ├── skills/                # Pi Skills
│   ├── pi-subagents/          # Pi Subagents
│   ├── pi-extensions/         # Pi Extensions
│   ├── react-pi-agents/       # React + Pi Agent docs
│   └── openai-response-api/   # OpenAI Responses API
├── react-pi-agents/           # ตัวอย่างแอป React + Pi Agent
├── mkdocs.yml                 # ตั้งค่า MkDocs
└── .github/workflows/         # GitHub Actions CI/CD
```

---

## :material-robot: ตัวอย่างเนื้อหาที่น่าสนใจ

### Pi Subagents

```bash
# ติดตั้ง subagent package
pi install npm:pi-sub-agent

# ใช้งานภายใน Pi
/implement add Redis caching to the session store
/scout-and-plan refactor auth to support OAuth
```

### Pi Skills

```bash
# ติดตั้ง skill จาก npm
pi install npm:@anthropic/skills

# ใช้งานภายใน Pi
/skill:code-review review src/main.ts
```

### React + Pi Agent

```bash
cd react-pi-agents
npm run install:all
npm run dev
```

---

## :material-source-branch: การมีส่วนร่วม

1. Fork repository
2. สร้าง branch ใหม่
3. แก้ไขเอกสารใน `docs/`
4. รัน `mkdocs build --strict` เพื่อตรวจสอบ
5. Commit และสร้าง Pull Request

---

## :material-license: License

MIT License

---

## :material-link: ลิงก์ที่เกี่ยวข้อง

- [Pi Official Website](https://pi.dev)
- [Pi Models](https://pi.dev/models)
- [Pi NPM Package](https://www.npmjs.com/package/@earendil-works/pi-coding-agent)
- [Pi Discord](https://discord.com/invite/3cU7Bz4UPx)
