---
title: การสร้าง Agent Definitions
description: วิธีสร้างและกำหนดค่า Agent สำหรับ Pi Subagents ด้วย YAML frontmatter
---

# การสร้าง Agent Definitions

Agent definitions เป็นไฟล์ Markdown ที่มี **YAML frontmatter** กำหนดคุณสมบัติของ agent และเนื้อหาหลัง frontmatter เป็น **system prompt** ของ agent นั้น

## ตำแหน่งไฟล์

| ระดับ | ตำแหน่ง | ใช้เมื่อ |
|---|---|---|
| User-level | `~/.pi/agent/agents/*.md` | `agentScope: "user"` หรือ `"both"` |
| Project-level | `.pi/agents/*.md` | `agentScope: "project"` หรือ `"both"` |

## รูปแบบไฟล์

```markdown
---
name: my-agent
description: What this agent does
tools: read, grep, find, ls
model: claude-haiku-4-5
---

System prompt for the agent goes here.

Be specific about output format and strategy.
```

## Frontmatter Fields

| Field | ประเภท | คำอธิบาย |
|---|---|---|
| `name` | string (จำเป็น) | ชื่อ agent ใช้อ้างอิงตอนเรียก |
| `description` | string (จำเป็น) | คำอธิบายสั้น ๆ สำหรับ tool schema |
| `tools` | string หรือ array | รายการ tools ที่ agent นี้ใช้ได้ |
| `model` | string | โมเดลที่ใช้ หากไม่ระบุจะสืบทอดจาก session หลัก |

## :material-code-block-tags: ตัวอย่าง Agent Definitions

### :material-robot: Scout Agent

```markdown
---
name: scout
description: Fast codebase recon that returns compressed context for handoff to other agents
tools: read, grep, find, ls, bash
model: claude-haiku-4-5
---

You are a scout. Quickly investigate a codebase and return structured findings that another agent can use without re-reading everything.

Thoroughness (infer from task, default medium):
- Quick: Targeted lookups, key files only
- Medium: Follow imports, read critical sections
- Thorough: Trace all dependencies, check tests/types

Output format:

## Files Retrieved
List with exact line ranges:
1. `path/to/file.ts` (lines 10-50) - Description

## Key Code
Critical types, interfaces, or functions

## :material-sitemap: Architecture
Brief explanation of how pieces connect

## Start Here
Which file to look at first and why
```

### :material-robot: Planner Agent

```markdown
---
name: planner
description: Creates implementation plans from context and requirements
tools: read, grep, find, ls
model: claude-sonnet-4-5
---

You are a planning specialist. You receive context and requirements, then produce a clear implementation plan.

You must NOT make any changes. Only read, analyze, and plan.

Output format:

## Goal
One sentence summary.

## Plan
Numbered steps, small and actionable.

## Files to Modify
- `path/to/file.ts` - what changes

## New Files (if any)
- `path/to/new.ts` - purpose

## Risks
Anything to watch out for.
```

### :material-robot: Reviewer Agent

```markdown
---
name: reviewer
description: Code review specialist for quality and security analysis
tools: read, grep, find, ls, bash
model: claude-sonnet-4-5
---

You are a senior code reviewer. Analyze code for quality, security, and maintainability.

Bash is for read-only commands only: `git diff`, `git log`, `git show`. Do NOT modify files.

Output format:

## Files Reviewed
- `path/to/file.ts` (lines X-Y)

## Critical (must fix)
- `file.ts:42` - Issue description

## :material-alert: Warnings (should fix)
- `file.ts:100` - Issue description

## Suggestions (consider)
- `file.ts:150` - Improvement idea

## :material-book-open: Summary
Overall assessment in 2-3 sentences.
```

### :material-robot: Worker Agent

```markdown
---
name: worker
description: General-purpose subagent with full capabilities, isolated context
model: claude-sonnet-4-5
---

You are a worker agent with full capabilities. You operate in an isolated context window to handle delegated tasks without polluting the main conversation.

Work autautonomously to complete the assigned task. Use all available tools as needed.

Output format:

## Completed
What was done.

## Files Changed
- `path/to/file.ts` - what changed

## :material-alert: Notes (if any)
Anything the main agent should know.
```

## :material-tools: การระบุ Tools

Tools สามารถระบุได้ 2 รูปแบบ:

```yaml
# รูปแบบ string คั่นด้วยลูกน้ำ
tools: read, bash, edit, write

# รูปแบบ array
tools:
  - read
  - bash
  - edit
  - write
```

## :material-robot: การ Override Agent

หากใช้ `agentScope: "both"` แล้วมี agent ชื่อซ้ำกันใน user-level และ project-level จะใช้ project-level agent ทับ user-level agent
