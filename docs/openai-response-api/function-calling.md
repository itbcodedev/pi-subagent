---
title: Function Calling ใน OpenAI Responses API
description: วิธีใช้ function calling เพื่อให้โมเดลเรียกใช้ฟังก์ชันภายนอกผ่าน OpenAI Responses API
---

![](./images/agentloop.jpg)

# Function Calling

Function calling ช่วยให้โมเดลสามารถเรียกใช้ฟังก์ชันที่คุณกำหนด เพื่อเข้าถึงระบบ ฐานข้อมูล หรือบริการ API ภายนอกแบบเรียลไทม์

## :material-code-block-tags: 1. สร้างฟังก์ชันตัวอย่าง (Local Function)

เตรียมฟังก์ชันฝั่งแอปพลิเคชันของคุณสำหรับทำงานจริงเมื่อโมเดลร้องขอ

```python
import json
from openai import OpenAI

client = OpenAI()

def get_weather(location: str, unit: str = "celsius"):
    # ใน production ควรเรียก Weather API จริง
    return {
        "location": location,
        "temperature": 32,
        "unit": unit,
        "condition": "sunny"
    }
```

## :material-tools: 2. กำหนด Tools และส่งคำขอแรก

ส่ง `input` พร้อมโครงสร้าง `tools` แบบ Flat Schema ให้โมเดลพิจารณาว่าจำเป็นต้องเรียกใช้ฟังก์ชันหรือไม่

```python
tools = [
    {
        "type": "function",
        "name": "get_weather",
        "description": "Get current weather for a location",
        "parameters": {
            "type": "object",
            "properties": {
                "location": {
                    "type": "string",
                    "description": "City name, e.g. Bangkok"
                },
                "unit": {
                    "type": "string",
                    "enum": ["celsius", "fahrenheit"]
                }
            },
            "required": ["location"],
            "additionalProperties": False
        }
    }
]

response = client.responses.create(
    model="gpt-4o-mini",
    input="What is the weather in Bangkok?",
    tools=tools
)
```

## :material-sync: 3. จัดการ Function Calls และส่งผลลัพธ์กลับ

วนลูปตรวจสอบ `response.output` เพื่อดึง `function_call` ทั้งหมด (รองรับกรณีโมเดลเรียกหลายฟังก์ชันพร้อมกัน) รันฟังก์ชันจริง แล้วส่ง `function_call_output` กลับไปพร้อม `previous_response_id`

```python
tool_outputs = []

for output in response.output:
    if output.type == "function_call":
        name = output.name
        args = json.loads(output.arguments)
        print(f"Function called: {name} with args: {args}")

        # เรียกฟังก์ชันจริงตามชื่อที่โมเดลระบุ
        if name == "get_weather":
            result = get_weather(
                location=args["location"],
                unit=args.get("unit", "celsius")
            )

            tool_outputs.append({
                "type": "function_call_output",
                "call_id": output.call_id,
                "output": json.dumps(result)
            })

# ส่งผลลัพธ์ทั้งหมดกลับไปยังโมเดลเพื่อสรุปคำตอบสุดท้าย
if tool_outputs:
    second_response = client.responses.create(
        model="gpt-4o-mini",
        previous_response_id=response.id,
        input=tool_outputs
    )
    print(second_response.output_text)
```

## :material-format-list-numbered: ขั้นตอนการทำงาน (Execution Flow)

1. **Define & Prompt:** ส่งข้อความผู้ใช้พร้อม `tools` (Function Definitions) ไปยัง Responses API
2. **Tool Selection:** โมเดลวิเคราะห์เจตนาและส่งคืนรายการ `function_call` พร้อม `call_id` และ `arguments`
3. **Local Execution:** แอปพลิเคชันของคุณรันฟังก์ชันจริงตามพารามิเตอร์ที่ได้รับ
4. **Return Output:** ส่งผลลัพธ์ในรูปแบบ `function_call_output` (จับคู่ด้วย `call_id`) กลับไปพร้อม `previous_response_id`
5. **Final Answer:** โมเดลนำข้อมูลจากฟังก์ชันมาเรียบเรียงเป็นคำตอบสุดท้ายใน `output_text`


## Full code for copy

```python
import json
from openai import OpenAI

# 1. สร้าง Client (ดึงค่า OPENAI_API_KEY จาก Environment Variable อัตโนมัติ)
client = OpenAI()


# 2. สร้างฟังก์ชันตัวอย่าง (Local Function)
def get_weather(location: str, unit: str = "celsius") -> dict:
    # ใน production ควรเรียก Weather API จริง เช่น OpenWeatherMap หรือ TMD API
    return {
        "location": location,
        "temperature": 32,
        "unit": unit,
        "condition": "sunny",
    }


# 3. กำหนด Schema ของ Tools (แบบ Flat Schema สำหรับ Responses API)
tools = [
    {
        "type": "function",
        "name": "get_weather",
        "description": "Get current weather for a location",
        "parameters": {
            "type": "object",
            "properties": {
                "location": {
                    "type": "string",
                    "description": "City name, e.g. Bangkok",
                },
                "unit": {
                    "type": "string",
                    "enum": ["celsius", "fahrenheit"],
                },
            },
            "required": ["location"],
            "additionalProperties": False,
        },
    }
]


def run_weather_agent(user_prompt: str) -> str:
    # 4. ส่งคำขอแรกไปยังโมเดลพร้อม tools
    response = client.responses.create(
        model="gpt-4o-mini",
        input=user_prompt,
        tools=tools,
    )

    tool_outputs = []

    # 5. ตรวจสอบว่าโมเดลต้องการเรียกใช้ฟังก์ชันหรือไม่ (รองรับ Parallel Function Calling)
    for output in response.output:
        if output.type == "function_call":
            name = output.name
            args = json.loads(output.arguments)
            print(f"[Tool Call] {name}({args})")

            if name == "get_weather":
                result = get_weather(
                    location=args["location"],
                    unit=args.get("unit", "celsius"),
                )
            else:
                result = {"error": f"Unknown function: {name}"}

            tool_outputs.append(
                {
                    "type": "function_call_output",
                    "call_id": output.call_id,
                    "output": json.dumps(result),
                }
            )

    # 6. หากมีการเรียกฟังก์ชัน ให้ส่งผลลัพธ์กลับไปเพื่อให้โมเดลสรุปคำตอบสุดท้าย
    if tool_outputs:
        final_response = client.responses.create(
            model="gpt-4o-mini",
            previous_response_id=response.id,
            input=tool_outputs,
        )
        return final_response.output_text

    # หากโมเดลไม่เรียกฟังก์ชัน ให้คืนค่าข้อความตอบกลับทันที
    return response.output_text


if __name__ == "__main__":
    answer = run_weather_agent("What is the weather in Bangkok?")
    print("\n[Final Answer]")
    print(answer)
```


## ขั้นตอนการสร้าง Python Virtual Environment

การสร้าง Python Virtual Environment (`venv`) ช่วยแยกไลบรารีของแต่ละโปรเจกต์ออกจากกัน ไม่ให้เวอร์ชันตีกัน ทำตามขั้นตอนดังนี้:

### วิธีที่ 1: ใช้ `venv` (มาตรฐานมากับ Python)

**1. สร้างโฟลเดอร์โปรเจกต์และเข้าไปข้างใน**

```bash
mkdir my-project
cd my-project
```

**2. สร้าง Virtual Environment** (นิยมตั้งชื่อโฟลเดอร์ว่า `.venv` หรือ `venv`)

* **Linux / macOS:**
  ```bash
  python3 -m venv .venv
  ```
* **Windows:**
  ```cmd
  python -m venv .venv
  ```

**3. เปิดใช้งาน (Activate)**

* **Linux / macOS:**
  ```bash
  source .venv/bin/activate
  ```
* **Windows (PowerShell):**
  ```powershell
  .\.venv\Scripts\Activate.ps1
  ```
* **Windows (Command Prompt / CMD):**
  ```cmd
  .venv\Scripts\activate.bat
  ```

*(เมื่อสำเร็จ จะเห็นชื่อ `(.venv)` นำหน้าบรรทัดใน Terminal)*

**4. ติดตั้งไลบรารีและบันทึก Dependencies**

```bash
pip install --upgrade pip
pip install openai

# บันทึกรายชื่อแพ็กเกจทั้งหมดลงไฟล์
pip freeze > requirements.txt
```

*(หากนำโปรเจกต์ไปรันเครื่องอื่น ให้ใช้คำสั่ง `pip install -r requirements.txt`)*

**5. ปิดการใช้งาน (Deactivate)** เมื่อเลิกทำงานในโปรเจกต์นั้น

```bash
deactivate
```

---

### วิธีที่ 2: ใช้ `uv` (ทางเลือกที่เร็วกว่ามากและจัดการเวอร์ชัน Python ให้อัตโนมัติ)

หากใช้ `uv` สามารถสร้างโปรเจกต์พร้อม `.venv` และติดตั้งแพ็กเกจได้ในไม่กี่คำสั่ง:

```bash
# สร้างโปรเจกต์ใหม่พร้อมไฟล์ pyproject.toml และ .venv
uv init my-project
cd my-project

# ติดตั้งไลบรารี (สร้างและอัปเดต .venv ให้อัตโนมัติ)
uv add openai

# รันไฟล์ Python ผ่าน env โดยไม่ต้อง activate ก่อน
uv run main.py
```