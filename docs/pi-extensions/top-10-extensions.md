---
title: Top 10 Pi Extensions ที่น่าใช้
description: รวบรวม Pi Extensions ยอดนิยมที่ช่วยเพิ่มประสิทธิภาพในการทำงานกับ Pi agent
---

# Top 10 Pi Extensions ที่น่าใช้

เอกสารนี้แนะนำ Pi Extensions ที่น่าสนใจสำหรับนักพัฒนา โดยแต่ละตัวช่วยเพิ่มความสามารถเฉพาะทางให้กับ Pi

---

## 1. MCP Support (Built-in)

เชื่อมต่อ Pi กับ MCP (Model Context Protocol) servers เพื่อเพิ่ม tools จากภายนอก

```bash
# Built-in ไม่ต้องติดตั้ง แต่สามารถปิด/เปิดได้
pi -e builtin:mcp
```

หรือตั้งค่า MCP servers:

```text
/mcp
```

---

## 2. Codemode

ช่วยให้ agent สามารถรัน JavaScript เพื่อเรียก tools หลายตัวพร้อมกัน หรือประมวลผลข้อมูลก่อนส่งให้ model

```bash
# Built-in extension เปิดใช้ด้วย:
pi --tools +codemode
```

หรือตั้งค่าใน `settings.json`:

```json
{
  "defaultTools": ["+codemode"]
}
```

---

## 3. Tool Search

ค้นหา tools ที่ยังไม่ได้เปิดใช้งานและโหลดเมื่อจำเป็น

```bash
pi --tools +tool_search
```

---

## :material-brain: 4. OpenRouter Provider

เชื่อมต่อ Pi กับ OpenRouter เพื่อใช้งานโมเดลหลากหลายผ่าน OpenRouter API

```bash
pi install npm:pi-openrouter
```

---

## 5. GitHub Integration

เพิ่มความสามารถในการทำงานกับ GitHub repositories, issues, pull requests

```bash
pi install npm:pi-github
```

---

## 6. Browser / Web Fetch

เปิดให้ agent สามารถเปิดเว็บไซต์ อ่านเนื้อหา หรือทดสอบ frontend ได้

```bash
pi install npm:pi-browser
```

---

## 7. File Watcher

ติดตามการเปลี่ยนแปลงของไฟล์ในโปรเจกต์และแจ้งให้ agent ทราบ

```bash
pi install npm:pi-file-watcher
```

---

## 8. Docker / Container Support

รัน commands ภายใน container เพื่อความปลอดภัยและ isolation

```bash
pi install npm:pi-docker
```

---

## 9. Custom Theme / TUI

ปรับแต่งหน้าตาและพฤติกรรมของ Terminal UI ของ Pi

```bash
pi install npm:pi-custom-tui
```

---

## :material-brain: 10. LLM Router / Local Models

เชื่อมต่อ Pi กับ local models ผ่าน llama.cpp หรือ Ollama

```bash
# llama.cpp router (built-in)
pi -e builtin:llama.cpp

# หรือ Ollama endpoint
```

---

## สรุปคำสั่งติดตั้ง

```bash
# ติดตั้งทั้งหมดในครั้งเดียว (ตัวอย่าง)
pi install npm:pi-openrouter
pi install npm:pi-github
pi install npm:pi-browser
pi install npm:pi-file-watcher
pi install npm:pi-docker
pi install npm:pi-custom-tui
```

> ชื่อ package อาจแตกต่างกันไปตามแต่ละ extension ตรวจสอบจากเอกสารของ extension นั้น ๆ

---

## :material-alert: ข้อควรระวัง

- Extensions สามารถรันโค้ดได้ ตรวจสอบแหล่งที่มาก่อนติดตั้ง
- Project-local extensions ต้องได้รับ trust ก่อนใช้งาน
- หลังติดตั้งให้รีโหลด Pi ด้วย `/reload`
