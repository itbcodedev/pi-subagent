---
title: การใช้งาน Pi Agent ใน React + TypeScript App
description: ภาพรวมการสร้าง React TypeScript application ที่เชื่อมต่อกับ Pi agent ผ่าน Node.js backend
---

![](./images/react-app-agent.jpg)

# การใช้งาน Pi Agent ใน React + TypeScript App

Pi SDK ทำงานบน **Node.js หรือ Bun** เท่านั้น ดังนั้น React app ที่รันบน browser ไม่สามารถเรียก Pi SDK โดยตรงได้ เราจึงต้องสร้าง **backend** เป็นตัวกลาง

## Architecture ที่แนะนำ

```
┌─────────────────┐      HTTP/WebSocket       ┌─────────────────────┐
│  React Frontend │  ◀────────────────────▶   │  Node.js Backend    │
│  (TypeScript)   │                           │  (Pi SDK)           │
└─────────────────┘                           └─────────────────────┘
                                                        │
                                                        ▼
                                               ┌─────────────────┐
                                               │  Pi Agent       │
                                               │  (models/tools) │
                                               └─────────────────┘
```

## ส่วนประกอบหลัก

| ส่วน | เทคโนโลยี | หน้าที่ |
|---|---|---|
| Frontend | React + TypeScript | UI สำหรับผู้ใช้พิมพ์ prompt และดูผลลัพธ์ |
| Backend API | Express + TypeScript | รับ request จาก frontend, เรียก Pi SDK |
| Pi SDK | `@earendil-works/pi-coding-agent` | สร้าง agent session, prompt, stream events |

## ขั้นตอนโดยสรุป

1. [ตั้งค่าโปรเจกต์](setup.md) — สร้าง React app และ backend
2. [สร้าง Backend](backend.md) — เชื่อมต่อ Pi SDK และ expose API
3. [สร้าง Frontend](frontend.md) — สร้าง UI และเรียก API
4. [ตัวอย่างเต็ม](full-example.md) — ดูโค้ดตัวอย่างทั้งหมด หรือ [ดูโค้ดต้นฉบับบน GitHub](https://github.com/itbcodedev/pi-subagent/tree/main/react-pi-agents)

## สิ่งที่ต้องรู้ก่อน

- Pi SDK ต้องการ **Node.js 22.19+**
- Pi SDK รันได้เฉพาะบน server-side (Node.js/Bun) ไม่ใช่ browser
- ต้องมี credentials ของ AI provider (API key หรือ OAuth) บน backend
- ควรระวังเรื่อง security อย่าส่ง credentials ไปยัง frontend
