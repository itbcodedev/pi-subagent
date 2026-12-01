---
title: คู่มือการใช้งาน Pi Extensions
description: วิธีติดตั้ง ใช้งาน และสร้าง Pi Extensions เพื่อเพิ่มความสามารถให้กับ Pi agent
---

![](./images/pi-extension1.jpg)

# คู่มือการใช้งาน Pi Extensions

Pi Extensions คือ **TypeScript modules** ที่เพิ่มความสามารถให้กับ Pi agent เช่น:

- เครื่องมือใหม่ (new tools)
- Slash commands เพิ่มเติม
- Keyboard shortcuts
- Event hooks
- Custom Terminal UI (TUI)
- การเชื่อมต่อกับบริการภายนอก

---

## ติดตั้ง Pi Extensions

การติดตั้ง extension ทำได้ง่ายมากด้วยคำสั่งเดียว

### ติดตั้งจาก npm

```bash
pi install npm:<package-name>
```

ตัวอย่าง:

```bash
pi install npm:pi-mcp-extension
pi install npm:pi-openrouter
```

### ติดตั้งจาก GitHub

```bash
pi install git:github.com/<user>/<repo>
```

ตัวอย่าง:

```bash
pi install git:github.com/earendil-works/pi-mcp
```

### ติดตั้งแบบ Project-Local

หากต้องการให้ extension ใช้ได้เฉพาะโปรเจกต์ ให้เพิ่ม flag `-l`:

```bash
pi install -l npm:<package-name>
pi install --local git:github.com/<user>/<repo>
```

### ตำแหน่งที่ติดตั้ง

| Scope | ตำแหน่ง |
|---|---|
| Global | `~/.pi/agent/` |
| Project | `.pi/` |

---

## :material-download: อัปเดตและถอนการติดตั้ง

```bash
# อัปเดตทุก extension
pi update --all

# อัปเดต extension เดียว
pi update npm:<package-name>

# ถอนการติดตั้ง
pi remove npm:<package-name>
```

---

## โหลด Extension หลังติดตั้ง

หลังจากติดตั้งหรืออัปเดต extension แล้ว ให้รีสตาร์ท Pi หรือใช้คำสั่ง:

```text
/reload
```

หรือออกจาก Pi แล้วเข้าใหม่

---

## :material-download: ตรวจสอบ Extensions ที่ติดตั้ง

```bash
# แสดงรายการ package ที่ติดตั้ง
pi list

# ตั้งค่า resources ที่โหลด
pi config
```

---

## Global vs Project Extensions

| ระดับ | คำสั่ง | ใช้เมื่อ |
|---|---|---|
| Global | `pi install npm:<package>` | ใช้ทุกโปรเจกต์ |
| Project | `pi install -l npm:<package>` | เฉพาะโปรเจกต์ |

> Project extensions ต้องได้รับ **project trust** ก่อนจึงจะโหลด

---

## ขั้นตอนถัดไป

- [Top 10 Pi Extensions ที่น่าใช้](top-10-extensions.md)
- [การสร้าง Extension ของตัวเอง](creating-extensions.md)
