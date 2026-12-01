---
title: "Pi to Pi: Two-Way Agent Orchestration with the Pi Coding Agent"
description: "คู่มือการตั้งค่าคำสั่งรันและชุดการทดสอบการสื่อสารระหว่าง AI Agent แบบสองทาง (Two-Way Orchestration) ด้วย Pi Coding Agent ผ่าน extension coms-net.ts พร้อมวิธีสร้าง alias j บน Windows"
---

# introduction
![](./images/pi-to-pi.jpg)

![](./images/coms-net.png)

[https://github.com/disler/pi-vs-claude-code/blob/main/extensions/coms-net.ts](https://github.com/disler/pi-vs-claude-code/blob/main/extensions/coms-net.ts)


![](./docs/paper1.png)
[The Orchestration of Multi-Agent Systems pdf](./docs/2601.13671v1.pdf)


# Pi to Pi: Two-Way Agent Orchestration with the Pi Coding Agent

## 1. คำสั่งรันและองค์ประกอบ (Command Breakdown)

ตัวอย่างคำสั่งรัน Agent สองฝั่ง (`dev` และ `prod`) เพื่อสื่อสารข้ามกันแบบสองทาง:

```bash
# Terminal 1: Agent ฝั่ง dev (ใช้ alias j)
j coms1 --name dev
# ขยายเป็นคำสั่งเต็ม:
pi -e extensions/coms-net.ts -e extensions/minimal.ts -e extensions/theme-cycler.ts --provider openai --model gpt-5.5 --name dev

# Terminal 2: Agent ฝั่ง prod
pi -e extensions/coms-net.ts -e extensions/minimal.ts -e extensions/theme-cycler.ts --model claude-opus-4-7 --name prod
```

### คำอธิบายแต่ละพารามิเตอร์

| พารามิเตอร์ | หน้าที่การทำงาน |
| :--- | :--- |
| `pi` | ตัวโปรแกรมหลัก (CLI) ของ Pi Coding Agent สำหรับสั่งงานและรัน AI Agent ใน Terminal |
| `-e extensions/coms-net.ts` | โหลด Extension ระบบเครือข่ายสื่อสารระหว่าง Agent (Two-way communication) ทำให้ Agent หลายตัวค้นหากัน ส่งข้อความ และสั่งงานข้ามกันได้ |
| `-e extensions/minimal.ts` | โหลด Extension ปรับแต่งหน้าตา UI ของ Pi ให้เรียบง่าย (Minimalist) ลดแถบสถานะที่ไม่จำเป็นเพื่อประหยัดพื้นที่หน้าจอ |
| `-e extensions/theme-cycler.ts` | โหลด Extension สลับธีมสีหน้าต่าง Terminal อย่างรวดเร็ว ช่วยแยกแยะหน้าต่างของแต่ละ Agent ด้วยสายตา |
| `--provider openai` | ระบุผู้ให้บริการ API ของโมเดล AI (เรียกใช้ผ่าน OpenAI API โดยตรง) |
| `--model <model_name>` | ระบุรุ่นโมเดล AI ที่ใช้เป็นสมองของ Agent (`gpt-5.5` และ `claude-opus-4-7`) |
| `--name <agent_name>` | กำหนดชื่อเฉพาะ (Agent ID / Alias) ให้กับหน้าต่างนั้น ๆ เพื่อให้ `coms-net.ts` อ้างอิงปลายทางได้ถูกต้อง |

---

## 2. การสร้างคำสั่งย่อ `j` (Command Alias / Runner) บน Windows

คำสั่ง `j` ทำหน้าที่รับชื่อ Preset (เช่น `coms1`) และส่งผ่านพารามิเตอร์ที่เหลือ (`--name dev`) ไปต่อท้ายคำสั่ง `pi` โดยอัตโนมัติ

### วิธีที่ 1: PowerShell Function (แนะนำ)
เปิดไฟล์ Profile ด้วยคำสั่ง `notepad $PROFILE` (หากไม่มีไฟล์ให้รัน `New-Item -Path $PROFILE -Type File -Force` ก่อน) แล้วเพิ่มฟังก์ชันนี้:

```powershell
function j {
    param([string]$preset)
    $rest =$args

    switch ($preset) {
        "coms1" {
            pi -e extensions/coms-net.ts -e extensions/minimal.ts -e extensions/theme-cycler.ts --provider openai --model gpt-5.5 @rest
        }
        "coms2" {
            pi -e extensions/coms-net.ts -e extensions/minimal.ts -e extensions/theme-cycler.ts --model claude-opus-4-7 @rest
        }
        default {
            Write-Host "Unknown preset: $preset" -ForegroundColor Red
        }
    }
}
```
โหลดค่าใหม่ด้วยคำสั่ง `. $PROFILE`

### วิธีที่ 2: Command Prompt (Batch File)
สร้างไฟล์ `j.bat` แล้วนำไปวางไว้ในโฟลเดอร์ที่อยู่ในระบบ `PATH`:

```bat
@echo off
set PRESET=%1
shift

set ARGS=
:loop
if "%1"=="" goto run
set ARGS=%ARGS% %1
shift
goto loop

:run
if "%PRESET%"=="coms1" (
    pi -e extensions/coms-net.ts -e extensions/minimal.ts -e extensions/theme-cycler.ts --provider openai --model gpt-5.5 %ARGS%
) else if "%PRESET%"=="coms2" (
    pi -e extensions/coms-net.ts -e extensions/minimal.ts -e extensions/theme-cycler.ts --model claude-opus-4-7 %ARGS%
) else (
    echo Unknown preset: %PRESET%
)
```

### วิธีที่ 3: ใช้ `just` (Command Runner แบบเดียวกับต้นฉบับ)
1. ติดตั้งผ่าน PowerShell: `winget install Casey.Just`
2. ตั้ง Alias ใน `$PROFILE`: `Set-Alias -Name j -Value just`
3. สร้างไฟล์ `justfile` ในโฟลเดอร์โปรเจกต์:

```just
coms1 *args:
    pi -e extensions/coms-net.ts -e extensions/minimal.ts -e extensions/theme-cycler.ts --provider openai --model gpt-5.5 {{args}}

coms2 *args:
    pi -e extensions/coms-net.ts -e extensions/minimal.ts -e extensions/theme-cycler.ts --model claude-opus-4-7 {{args}}
```

---

## 3. ชุดการทดสอบ (Test Cases)

### Test Case 1: ทดสอบการเชื่อมต่อพื้นฐาน (Connectivity & Handshake)
* **ขั้นตอน:** พิมพ์ `ping` ที่หน้าต่างของ **prod**
* **ผลลัพธ์ที่คาดหวัง:** หน้าต่าง **dev** ได้รับข้อความจาก `prod` และตอบกลับ (เช่น `pong` หรือสถานะพร้อมทำงาน) กลับมาแสดงผลที่หน้าต่าง **prod** ได้สำเร็จ

### Test Case 2: การสั่งงานแบบทางเดียว (One-Way Task Delegation)
* **ขั้นตอน:** ที่หน้าต่าง **prod** สั่งงาน: *"บอก dev ให้สร้างไฟล์ `math_utils.ts` ที่มีฟังก์ชันบวกและคูณเลข พร้อมเขียน unit test พื้นฐาน"*
* **ผลลัพธ์ที่คาดหวัง:** `prod` ส่งคำสั่งผ่าน `coms-net` ไปยัง `dev` และ `dev` สร้างไฟล์ `math_utils.ts` ในโปรเจกต์จริง พร้อมส่งสถานะเสร็จสิ้นกลับมาที่ `prod`

### Test Case 3: การทำงานร่วมกันแบบสองทาง (Two-Way Code Review Loop)
* **ขั้นตอน:** ที่หน้าต่าง **prod** สั่งงาน: *"ตรวจสอบโค้ดใน `math_utils.ts` ที่ dev เพิ่งสร้าง ถ้ายังไม่มีการจัดการกรณีค่าติดลบหรือ NaN ให้แจ้ง dev แก้ไขให้เรียบร้อย"*
* **ผลลัพธ์ที่คาดหวัง:** `prod` อ่านไฟล์และส่ง Feedback กลับไปหา `dev` จากนั้น `dev` แก้ไขไฟล์ `math_utils.ts` และตอบกลับ `prod` เพื่อยืนยันผลโดยไม่เกิด Loop การส่งข้อความไม่รู้จบ

### Test Case 4: การจัดการข้อผิดพลาด (Error Handling)
* **ขั้นตอน:** ที่หน้าต่าง **dev** สั่งงานไปยัง Agent ที่ไม่ได้เปิดไว้: *"ส่งข้อความหา staging ว่าพร้อม deploy หรือยัง"*
* **ผลลัพธ์ที่คาดหวัง:** ระบบ `coms-net` แจ้งเตือนกลับมายัง `dev` ว่าไม่พบ Agent ชื่อ `staging` ในเครือข่าย โดยโปรแกรมไม่แครช

---

## 4. สคริปต์ทดสอบอัตโนมัติ (Automated Test Script)

ตัวอย่างการทดสอบด้วย `vitest` เพื่อตรวจสอบการทำงานของ `coms-net.ts` แบบอัตโนมัติ:

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawn, ChildProcess } from 'child_process';

describe('Pi-to-Pi Two-Way Orchestration (coms-net)', () => {
  let devAgent: ChildProcess;
  let prodAgent: ChildProcess;

  beforeAll(() => {
    devAgent = spawn('pi', [
      '-e', 'extensions/coms-net.ts',
      '-e', 'extensions/minimal.ts',
      '--provider', 'openai',
      '--model', 'gpt-5.5',
      '--name', 'dev'
    ]);

    prodAgent = spawn('pi', [
      '-e', 'extensions/coms-net.ts',
      '-e', 'extensions/minimal.ts',
      '--model', 'claude-opus-4-7',
      '--name', 'prod'
    ]);
  });

  afterAll(() => {
    devAgent.kill();
    prodAgent.kill();
  });

  it('should route ping message from prod to dev and receive response', async () => {
    const devOutput: string[] = [];
    devAgent.stdout?.on('data', (data) => devOutput.push(data.toString()));

    await new Promise((r) => setTimeout(r, 2000));
    prodAgent.stdin?.write('ping\n');

    await new Promise((r) => setTimeout(r, 4000));

    const combinedLogs = devOutput.join('');
    expect(combinedLogs).toContain('ping');
  });
});
```

### วิธีการติดตั้งและรัน (How to Run)

#### 1. ติดตั้ง Vitest และ TypeScript Types
เปิด Terminal ในโฟลเดอร์โปรเจกต์ `pi-vs-cc` แล้วติดตั้งแพ็กเกจที่จำเป็นสำหรับรันเทสต์:

```bash
npm install -D vitest @types/node
```
*(หากใช้ `pnpm` หรือ `bun` สามารถรัน `pnpm add -D vitest @types/node` หรือใช้ `bun test` แทนได้ทันที)*

#### 2. สร้างไฟล์ทดสอบ
สร้างโฟลเดอร์ `tests/` และบันทึกโค้ดทดสอบไว้ที่ไฟล์ `tests/coms-net.test.ts` (ตรวจสอบให้แน่ใจว่าตั้งค่า API Key ของ OpenAI และ Anthropic ใน Environment Variables เช่น `OPENAI_API_KEY` และ `ANTHROPIC_API_KEY` เรียบร้อยแล้ว)

#### 3. สั่งรันการทดสอบ
รันคำสั่งทดสอบผ่าน `npx vitest` (แนะนำให้เพิ่ม `--testTimeout=15000` เพื่อเผื่อเวลาให้โมเดล AI ทั้งสองตัวประมวลผลและตอบโต้ข้ามกัน):

```bash
# รันทดสอบครั้งเดียวแล้วจบการทำงาน (CI / One-off run)
npx vitest run tests/coms-net.test.ts --testTimeout=15000

# รันในโหมด Watch (รันใหม่อัตโนมัติทุกครั้งที่แก้ไขไฟล์)
npx vitest tests/coms-net.test.ts --testTimeout=15000
```

*(หมายเหตุ: บนระบบปฏิบัติการ Windows หากเรียก `spawn('pi', ...)` แล้วขึ้น Error `ENOENT` ให้เพิ่มตัวเลือก `{ shell: true }` ในคำสั่ง `spawn` เช่น `spawn('pi', [...], { shell: true })` เพื่อให้ Node.js เรียกไฟล์ `pi.cmd` บน Windows ได้ถูกต้อง)*