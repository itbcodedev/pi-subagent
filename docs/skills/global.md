---
title: การติดตั้ง Global Skills
description: วิธีติดตั้งและใช้งาน Pi Skills ในระดับ Global ใช้ได้ทุกโปรเจกต์
---

# การติดตั้ง Global Skills

Global Skills อยู่ใน agent directory ของคุณ และใช้ได้ในทุกโปรเจกต์ที่เปิด Pi

## ตำแหน่งที่เก็บ

```
~/.pi/agent/skills/
└── my-skill/
    └── SKILL.md
```

หรือตามมาตรฐาน Agent Skills:

```
~/.agents/skills/
└── my-skill/
    └── SKILL.md
```

## :material-lightbulb: วิธีที่ 1: คัดลอก Skill ด้วยตัวเอง

```bash
# สร้างโฟลเดอร์สำหรับ skill
mkdir -p ~/.pi/agent/skills/my-skill

# คัดลอกไฟล์ SKILL.md และไฟล์ประกอบ
cp -r /path/to/my-skill/* ~/.pi/agent/skills/my-skill/
```

## :material-download: วิธีที่ 2: ติดตั้งผ่าน Pi Package (แนะนำ)

Skills ส่วนใหญ่ที่แพ็คเกจไว้สามารถติดตั้งได้โดยตรงผ่าน Pi package manager

### :material-download: ติดตั้งจาก npm

```bash
pi install npm:<package-name>
```

ตัวอย่าง:

```bash
pi install npm:@anthropic/skills
pi install npm:pi-code-review
```

### :material-download: ติดตั้งจาก GitHub

```bash
pi install git:github.com/<user>/<repo>
```

ตัวอย่าง:

```bash
pi install git:github.com/anthropics/skills
pi install git:github.com/badlogic/pi-skills
```

Package จะถูกติดตั้งเป็น global โดยอัตโนมัติ และ skill จะถูกโหลดจาก conventional path ของ package

## :material-tune: วิธีที่ 3: ระบุ path ใน settings.json

เปิดหรือสร้างไฟล์ `~/.pi/agent/settings.json`:

```json
{
  "$schema": "https://pi.dev/schemas/settings.schema.json",
  "skills": [
    "/path/to/my-skill",
    "/path/to/another-skill"
  ]
}
```

Path สัมพัทธ์จะอ้างอิงจาก `~/.pi/agent/`

## :material-download: ตรวจสอบการติดตั้ง

เปิด Pi ใหม่แล้วรัน:

```text
/reload
```

จากนั้นพิมพ์ `/` เพื่อดูเมนู หรือรัน:

```text
/skill:my-skill
```

## :material-lightbulb: ข้อดีของ Global Skills

- ใช้ได้ทุกโปรเจกต์ทันที
- ไม่ต้อง trust project
- ไม่ปนเปื้อนใน repo

## :material-code-block-tags: ตัวอย่าง Global Skills ที่ใช้บ่อย

ต่อไปนี้เป็นตัวอย่าง skills ที่เหมาะกับการติดตั้งเป็น global เพราะใช้ได้กับหลายโปรเจกต์

### :material-code-block-tags: ตัวอย่าง 1: Coding Style Helper

ไฟล์: `~/.pi/agent/skills/coding-style/SKILL.md`

```markdown
---
name: coding-style
description: Enforce consistent coding style. Use when writing or reviewing code to ensure style guidelines are followed.
---

# Coding Style Helper

When reviewing or writing code, ensure:
- Use 2 spaces for indentation
- Use semicolons in TypeScript/JavaScript
- Prefer `const` and `let` over `var`
- Use meaningful variable names
- Add JSDoc comments for public functions
- Keep functions small and focused

When suggesting changes, explain the style rule briefly.
```

ใช้งาน:

```text
/skill:coding-style review src/main.ts
```

---

### ตัวอย่าง 2: Documentation Writer

ไฟล์: `~/.pi/agent/skills/docs-writer/SKILL.md`

```markdown
---
name: docs-writer
description: Write clear technical documentation. Use when creating README, API docs, or user guides.
---

# Documentation Writer

Write clear, concise technical documentation in Thai or English as requested.

Structure:
1. Overview — what this does and why it matters
2. Prerequisites
3. Step-by-step instructions
4. Examples
5. Troubleshooting (if applicable)

Guidelines:
- Use headings to break up content
- Include code examples where helpful
- Keep sentences short
- Avoid jargon without explanation
```

ใช้งาน:

```text
/skill:docs-writer write README for this project
```

---

### :material-code-block-tags: ตัวอย่าง 3: Git Commit Helper

ไฟล์: `~/.pi/agent/skills/git-commit/SKILL.md`

```markdown
---
name: git-commit
description: Write conventional commit messages from git diffs. Use when preparing commits.
---

# Git Commit Helper

Given a git diff, write a conventional commit message.

Format:
```
<type>(<scope>): <subject>

<body>

<footer>
```

Types:
- feat: new feature
- fix: bug fix
- docs: documentation
- style: formatting
- refactor: code change that neither fixes a bug nor adds a feature
- test: adding or correcting tests
- chore: maintenance tasks

Keep the subject under 72 characters.
```

ใช้งาน:

```text
/skill:git-commit summarize the staged changes
```

---

### ตัวอย่าง 4: Testing Assistant

ไฟล์: `~/.pi/agent/skills/testing/SKILL.md`

```markdown
---
name: testing
description: Write and review tests. Use when asked to add tests or improve test coverage.
---

# Testing Assistant

Help write effective tests.

Principles:
- Test behavior, not implementation
- One assertion per test when possible
- Use descriptive test names
- Cover happy path, edge cases, and error cases
- Mock external dependencies

For each test, explain what is being verified.
```

ใช้งาน:

```text
/skill:testing add tests for auth middleware
```

---

### :material-code-block-tags: ตัวอย่าง 5: Code Reviewer

ไฟล์: `~/.pi/agent/skills/code-reviewer/SKILL.md`

```markdown
---
name: code-reviewer
description: Review code for quality, bugs, and maintainability. Use when asked to review changes.
---

# Code Reviewer

Review code thoroughly but constructively.

Check for:
- Bugs and logic errors
- Security issues
- Performance problems
- Maintainability and readability
- Consistency with existing code
- Missing tests or documentation

Output format:
## Critical
- `file.ts:42` — issue and suggested fix

## :material-alert: Warnings
- `file.ts:100` — issue and suggested fix

## Suggestions
- `file.ts:150` — improvement idea

## :material-book-open: Summary
Overall assessment in 2-3 sentences.
```

ใช้งาน:

```text
/skill:code-reviewer review the recent changes in src/
```

---

### ตัวอย่าง 6: API Design Helper

ไฟล์: `~/.pi/agent/skills/api-design/SKILL.md`

```markdown
---
name: api-design
description: Design REST and GraphQL APIs. Use when planning endpoints, request/response shapes, or API conventions.
---

# API Design Helper

Design clean, consistent APIs.

REST conventions:
- Use nouns for resources, not verbs
- Use plural resource names: `/users`, `/orders`
- Use HTTP methods correctly: GET, POST, PUT, PATCH, DELETE
- Return appropriate status codes
- Version APIs when needed: `/v1/users`

For each endpoint include:
- Method and path
- Request body/params
- Response shape
- Error responses
- Example request/response
```

ใช้งาน:

```text
/skill:api-design design user management endpoints
```

---

## :material-lightbulb: สรุปตำแหน่งไฟล์ Global Skills

```
~/.pi/agent/skills/
├── coding-style/
│   └── SKILL.md
├── docs-writer/
│   └── SKILL.md
├── git-commit/
│   └── SKILL.md
├── testing/
│   └── SKILL.md
├── code-reviewer/
│   └── SKILL.md
└── api-design/
    └── SKILL.md
```

## :material-alert: ข้อควรระวัง

- Global skills ไม่ถูกแชร์ผ่าน repo ของโปรเจกต์
- ต้องสำรองเองหรือ sync ระหว่างเครื่อง
- ชื่อ skill ซ้ำกับ project skill อาจมีปัญหาได้
- อย่าสร้าง skill มากเกินไปจนทำให้ model สับสน
