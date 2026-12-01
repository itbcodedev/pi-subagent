---
title: การใช้งาน Skills ใน Pi
description: ภาพรวมการใช้งาน Pi Skills ความแตกต่างระหว่าง Global Skills และ Project Skills
---

![](./images/pi-agent1.jpg)

# การใช้งาน Skills ใน Pi

**Skills** ให้คำสั่งเฉพาะทางและไฟล์ประกอบแก่ Pi สำหรับงานประเภทต่าง ๆ Skill จะถูกโหลดเฉพาะเมื่องานนั้น ๆ ต้องใช้ ทำให้ context หลักไม่รก

## :material-lightbulb: Global vs Project Skills

| ระดับ | ตำแหน่งที่เก็บ | ใช้เมื่อ | ต้อง Project Trust ไหม |
|---|---|---|---|
| **Global** | `~/.pi/agent/skills/` หรือ `~/.agents/skills/` | ต้องการใช้ skill ในทุกโปรเจกต์ | ไม่ต้อง |
| **Project (Local)** | `.pi/skills/` หรือ `.agents/skills/` ในโปรเจกต์ | ต้องการ skill เฉพาะโปรเจกต์ | ต้อง |

## เปรียบเทียบโดยละเอียด

| คุณสมบัติ | Global Skills | Project Skills |
|---|---|---|
| ขอบเขต | ทุกโปรเจกต์ที่เปิด Pi | เฉพาะโปรเจกต์ที่มี skill |
| ที่เก็บ | `~/.pi/agent/skills/` | `.pi/skills/` |
| สำรองข้อมูล | ไม่อยู่ใน repo ของโปรเจกต์ | อยู่ใน repo ของโปรเจกต์ |
| แชร์กับทีม | ต้องบอกให้คนอื่นติดตั้งเอง | อยู่ใน repo ทีม clone แล้วใช้ได้เลย |
| ความปลอดภัย | คุณควบคุมเอง | ต้องตรวจสอบก่อน trust project |
| โหลดอัตโนมัติ | ใช่ | ใช่ หลังจาก trust |

## วิธีเลือกใช้

### ใช้ Global เมื่อ

- Skill เป็นของคุณเอง และใช้ในหลายโปรเจกต์
- ไม่อยากให้ skill ปนอยู่ใน repo
- ต้องการ skill ส่วนตัว เช่น coding style ของตัวเอง

### ใช้ Project เมื่อ

- Skill เกี่ยวข้องกับโปรเจกต์นั้นโดยเฉพาะ
- ต้องการแชร์ skill ให้ทีมผ่าน repo
- มี script หรือ reference ที่ผูกกับโปรเจกต์

## ขั้นตอนด่วน

1. **ติดตั้งจาก package ที่มีอยู่** (ง่ายที่สุด)
   - Global: `pi install npm:<package-name>`
   - Project: `pi install --local npm:<package-name>`
2. [ติดตั้ง Skill แบบ Global ด้วยตนเอง](global.md)
3. [ติดตั้ง Skill แบบ Project ด้วยตนเอง](project.md)
4. [สร้าง Skill เอง](creating.md)
5. [ใช้งาน Skills](usage.md)
