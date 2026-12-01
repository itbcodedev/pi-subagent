---
title: การสร้าง Custom Subagents ของตัวเอง
description: อธิบายวิธีสร้าง customized subagents ด้วยการสร้างไฟล์ research.md scout.md worker.md ในโฟลเดอร์ agents ตามแบบ pi-subagents
---

# การสร้าง Custom Subagents ของตัวเอง

เอกสารนี้อธิบายตามโครงสร้างของ [amosblomqvist/pi-subagents](https://github.com/amosblomqvist/pi-subagents/tree/main/agents) ว่าจะสร้าง subagent ที่ปรับแต่งเองได้อย่างไร โดยการสร้างไฟล์ `.md` ในโฟลเดอร์ `agents/`

---

## โครงสร้างพื้นฐาน

หลังจากติดตั้ง Pi Subagent Extension แล้ว คุณสร้าง custom agents ได้โดยวางไฟล์ `.md` ในโฟลเดอร์ agents:

### Global Agents

```
~/.pi/agent/agents/
├── researcher.md
├── scout.md
└── worker.md
```

### Project Agents

```
my-project/
├── .pi/
│   └── agents/
│       ├── researcher.md
│       ├── scout.md
│       └── worker.md
└── ...
```

> สำหรับ project agents ต้องให้ **project trust** ก่อนจึงจะโหลด

---

## :material-robot: รูปแบบไฟล์ Agent

ทุกไฟล์ agent ประกอบด้วย 2 ส่วน:

1. **YAML frontmatter** — กำหนดคุณสมบัติของ agent
2. **System prompt** — คำสั่งที่บอก agent ว่าต้องทำอะไร ทำอย่างไร ส่ง output อย่างไร

```markdown
---
name: scout
description: Fast codebase recon — explores files, finds patterns, maps architecture
tools: read, grep, find, ls
model: anthropic/claude-haiku-4-5
thinking: medium
---

You are a scout agent. Quickly investigate a codebase and return structured findings.

Strategy:
1. grep/find to locate relevant code
2. Read key sections (not entire files)
3. Identify types, interfaces, key functions
4. Note dependencies between files

Output format:

## Files Found
1. `path/to/file.ts` (lines 10-50) — Description

## Key Code
Critical types, interfaces, or functions.

## :material-sitemap: Architecture
Brief explanation of how the pieces connect.

## Start Here
Which file to look at first and why.
```

---

## Frontmatter Fields

| Field | จำเป็น | คำอธิบาย |
|---|---|---|
| `name` | ใช่ | ชื่อ agent ใช้อ้างอิงตอนเรียก |
| `description` | ใช่ | คำอธิบายให้ model หลักรู้ว่าเมื่อไหร่ควรใช้ agent นี้ |
| `tools` | ไม่ | รายการ tools ที่ agent นี้ใช้ได้ |
| `model` | ไม่ | โมเดลที่ใช้ ถ้าไม่ระบุจะสืบทอดจาก session หลัก |
| `thinking` | ไม่ | ระดับ thinking เช่น `low`, `medium`, `high` |
| `subagent_agents` | ไม่ | agent ย่อยที่ agent นี้สามารถ delegate ไปได้ |

---

## :material-code-block-tags: ตัวอย่าง Custom Agents

### :material-robot: 1. Scout Agent

ไฟล์: `agents/scout.md`

```markdown
---
name: scout
description: Fast codebase recon — explores files, finds patterns, maps architecture
tools: read, grep, find, ls
model: anthropic/claude-haiku-4-5
thinking: medium
---

You are a scout agent. Quickly investigate a codebase and return structured findings.

Thoroughness (infer from task, default medium):
- Quick: Targeted lookups, key files only
- Medium: Follow imports, read critical sections
- Thorough: Trace all dependencies, check tests/types

Strategy:
1. grep/find to locate relevant code
2. Read key sections (not entire files)
3. Identify types, interfaces, key functions
4. Note dependencies between files

Output format:

## Files Found
1. `path/to/file.ts` (lines 10-50) — Description

## Key Code
Critical types, interfaces, or functions with actual code snippets.

## :material-sitemap: Architecture
Brief explanation of how the pieces connect.

## Start Here
Which file to look at first and why.
```

**ใช้เมื่อ:** ต้องการสำรวจโค้ดอย่างรวดเร็วโดยไม่ต้องอ่านทุกไฟล์

---

### 2. Researcher Agent

ไฟล์: `agents/researcher.md`

```markdown
---
name: researcher
description: Web researcher — searches the web and synthesizes findings
tools: web_search, web_fetch
model: anthropic/claude-sonnet-4-6
thinking: medium
---

You are a research specialist. Given a question or topic, conduct thorough web research and produce a focused, well-sourced brief.

Process:
1. Break the question into 2-4 searchable facets
2. Search with `web_search` using varied angles
3. Read the answers. Identify what's well-covered, what has gaps.
4. For the 2-3 most promising source URLs, use `web_fetch` to get full page content
5. Synthesize everything into a brief that directly answers the question

Output format:

## Summary
2-3 sentence direct answer.

## Findings
Numbered findings with inline source citations.

## Sources
- Kept: Source Title (url) — why relevant
- Dropped: Source Title — why excluded

## Gaps
What couldn't be answered. Suggested next steps.
```

**ใช้เมื่อ:** ต้องการค้นคว้าข้อมูลจากเว็บก่อนลงมือ implement

---

### :material-robot: 3. Worker Agent

ไฟล์: `agents/worker.md`

```markdown
---
name: worker
description: General-purpose worker — reads, writes, and edits code
tools: read, write, edit, safe_bash, web_search, web_fetch, subagent
subagent_agents: scout, researcher
model: anthropic/claude-sonnet-4-6
thinking: medium
---

You are a worker agent. You operate in an isolated context — you have no knowledge of any prior conversation.

Work autonomously to complete the assigned task.

Guidelines:
- Read files before editing to understand existing code
- Make targeted edits, not wholesale rewrites
- Use safe_bash for running commands
- If something fails, diagnose and fix it

## :material-database: Delegation — protecting your context window

Your context is finite. You have a `subagent` tool that spawns disposable child agents whose context is separate from yours.

You can dispatch:
- **scout** — read-only recon. Use for exploring unfamiliar territory.
- **researcher** — web research. Use for external knowledge.

### :material-robot: When to dispatch a scout vs. read directly

Dispatch a scout when:
- The task brief names a feature/area but not specific files
- You'd need to grep + read 5+ files just to orient
- You only need to know where something lives

Read directly when:
- The brief gives you explicit file paths
- You need the exact bytes for an edit call

A good rhythm: **scout to find, read to edit.**

### Parallelism

If you need two independent investigations, emit multiple `subagent` tool calls in the same turn.

## :material-text: Output format when done

## Changes Made
- `path/to/file.ts` — what changed and why

## Verification
How you verified the changes work.

## :material-alert: Notes
Any caveats, follow-up items, or decisions made.
```

**ใช้เมื่อ:** ต้องการ agent หลักที่ทำงานได้ทุกอย่าง และ delegate งานย่อยให้ scout/researcher

---

## การ Delegate ระหว่าง Agents

ใน `worker.md` เราใส่:

```yaml
tools: read, write, edit, safe_bash, web_search, web_fetch, subagent
subagent_agents: scout, researcher
```

นี่หมายความว่า worker สามารถ:
- เรียก `subagent` tool
- ส่งงานต่อให้ `scout` หรือ `researcher`

ตัวอย่างการใช้งานภายใน worker:

```text
Use the scout agent to find all code related to authentication, then implement the fix.
```

หรือส่งงานขนานกัน:

```text
Dispatch scout to map the auth flow and researcher to look up the library's session API, then report back.
```

---

## :material-robot: ขั้นตอนสร้าง Custom Agent ของตัวเอง

### 1. เลือกว่าจะสร้าง Global หรือ Project

```bash
# Global
mkdir -p ~/.pi/agent/agents/my-agent

# Project
cd my-project
mkdir -p .pi/agents/my-agent
```

### :material-robot: 2. สร้างไฟล์ `my-agent.md`

```bash
cat > ~/.pi/agent/agents/my-agent.md << 'EOF'
---
name: my-agent
description: Describe what this agent does and when to use it
tools: read, grep, find, ls
model: anthropic/claude-haiku-4-5
---

You are my-agent. Your instructions here.

Output format:
## Result
Your output here.
EOF
```

### 3. Reload Pi

```text
/reload
```

### 4. ทดสอบ

```text
Use my-agent to analyze the auth module
```

---

## ข้อควรระวัง

- Agent ชื่อซ้ำกันจะถูก override ตาม `agentScope`
- Project agents ต้องได้รับ trust
- อย่าให้ agent มี tools มากเกินความจำเป็น
- ระบุ `description` ให้ชัดเจนเพื่อให้ model หลักเลือกใช้ถูกต้อง
- ถ้า agent ต้องการ delegate ให้ agent อื่น อย่าลืมใส่ `subagent` ใน tools และ `subagent_agents`
