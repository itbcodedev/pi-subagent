---
title: OpenAI Agents SDK แทนการเรียก Responses API แบบ Manual
description: วิธีสร้าง AI Agent อัตโนมัติด้วย openai-agents พร้อมระบบ Function Tools, Guardrails, Memory และ Multi-Agent Handoffs
---

![](./images/OpenAIAgentSDK.webp)


# OpenAI Agents SDK

**OpenAI Agents SDK** (`openai-agents`) เป็นเฟรมเวิร์กน้ำหนักเบาที่ช่วยจัดการวงจรการทำงานของ AI Agent (**Agent Loop**) ให้อัตโนมัติ แทนการเขียนลูปเรียก `OpenAI().responses.create()` และแปลง JSON Schema ด้วยตนเอง

## :material-download: 1. การติดตั้งแพ็กเกจ

```bash
pip install openai-agents
# หรือหากใช้ uv
uv add openai-agents
```

---

## :material-robot-happy: 2. ตัวอย่างพื้นฐาน: Function Tool อัตโนมัติ

เมื่อใช้ Decorator `@function_tool` ตัว SDK จะอ่าน Type Hints และ Docstring ไปสร้าง JSON Schema ให้เอง พร้อมรันลูปเรียกฟังก์ชันและสรุปคำตอบสุดท้ายในคำสั่งเดียวผ่าน `Runner.run_sync()`

```python
from agents import Agent, Runner, function_tool

# 1. ใช้ @function_tool แทนการเขียน JSON Schema เอง
@function_tool
def get_weather(location: str, unit: str = "celsius") -> dict:
    """Get current weather for a location.

    Args:
        location: City name, e.g. Bangkok
        unit: Temperature unit ('celsius' or 'fahrenheit')
    """
    return {
        "location": location,
        "temperature": 32,
        "unit": unit,
        "condition": "sunny",
    }

# 2. สร้าง Agent พร้อมกำหนดเครื่องมือ
weather_agent = Agent(
    name="Weather Assistant",
    instructions="คุณเป็นผู้ช่วยรายงานสภาพอากาศ ตอบคำถามอย่างกระชับและเป็นธรรมชาติ",
    model="gpt-4o-mini",
    tools=[get_weather],
)

# 3. สั่งรัน (SDK จัดการ Agent Loop + เรียก Tool + ส่งผลกลับ LLM ให้ทั้งหมด)
if __name__ == "__main__":
    result = Runner.run_sync(weather_agent, "What is the weather in Bangkok?")
    print(result.final_output)
```

---

## :material-shield-lock-outline: 3. ตัวอย่างครบวงจร: Multi-Tool + Guardrails + Memory

ตัวอย่างการประกอบร่างสถาปัตยกรรม AI Agent ระดับ Production ที่รวม **หลาย Tools**, **Input Guardrails (ด่านตรวจนโยบาย)** และ **Session Memory (`SQLiteSession`)** เข้าด้วยกัน

```python
import asyncio
from pydantic import BaseModel
from agents import (
    Agent,
    Runner,
    SQLiteSession,
    function_tool,
    input_guardrail,
    GuardrailFunctionOutput,
)

# --- 1. Tools ---
@function_tool
def check_inventory(product_id: str) -> dict:
    """ตรวจสอบราคาและจำนวนสินค้าคงเหลือจากรหัสสินค้า"""
    db = {"A01": {"name": "Smart Sensor", "price": 1500, "stock": 12}}
    return db.get(product_id, {"error": "Product not found"})

@function_tool
def calculate_total_with_vat(price: float, quantity: int, vat_rate: float = 0.07) -> dict:
    """คำนวณราคารวมภาษีมูลค่าเพิ่ม (VAT)"""
    subtotal = price * quantity
    vat = round(subtotal * vat_rate, 2)
    return {"subtotal": subtotal, "vat": vat, "total": subtotal + vat}

# --- 2. Guardrails (ตรวจสอบความถูกต้องก่อนเข้า Agent หลัก) ---
class PolicyCheckOutput(BaseModel):
    is_blocked: bool
    reason: str

guardrail_agent = Agent(
    name="Policy Guard",
    instructions="ตรวจสอบว่าผู้ใช้ถามนอกเรื่องขายสินค้า/คำนวณราคา หรือมีเจตนาไม่เหมาะสมหรือไม่",
    model="gpt-4o-mini",
    output_type=PolicyCheckOutput,
)

@input_guardrail
async def scope_guardrail(ctx, agent, input_data):
    check = await Runner.run(guardrail_agent, input_data, context=ctx.context)
    return GuardrailFunctionOutput(
        output_info=check.final_output,
        tripwire_triggered=check.final_output.is_blocked,
    )

# --- 3. Main Agent ---
sales_agent = Agent(
    name="Sales & Inventory Agent",
    instructions="ช่วยลูกค้าเช็กสต็อกและคำนวณราคารวม VAT 7% โดยใช้เครื่องมือที่มี",
    model="gpt-4o-mini",
    tools=[check_inventory, calculate_total_with_vat],
    input_guardrails=[scope_guardrail],
)

# --- 4. Execution พร้อม Memory (Session) ---
async def main():
    # เก็บประวัติการสนทนาแบบ Stateful อัตโนมัติ (เทียบเท่า previous_response_id)
    session = SQLiteSession("user_session_01", "chat_memory.db")

    # รอบที่ 1: เรียก 2 Tools ต่อเนื่องอัตโนมัติ
    res1 = await Runner.run(
        sales_agent,
        "เช็กสินค้า A01 หน่อย ถ้าซื้อ 3 ชิ้น ราคารวม VAT เป็นเท่าไหร่?",
        session=session,
    )
    print("Turn 1:", res1.final_output)

    # รอบที่ 2: จำบริบทจากรอบแรกได้ทันที
    res2 = await Runner.run(
        sales_agent,
        "แล้วถ้าเปลี่ยนเป็นซื้อ 5 ชิ้นแทนล่ะ?",
        session=session,
    )
    print("Turn 2:", res2.final_output)

if __name__ == "__main__":
    asyncio.run(main())
```

---

## :material-account-switch: 4. การส่งต่องานข้าม Agent (Multi-Agent Handoffs)

จุดเด่นที่เหนือกว่าการเรียก API ปกติคือสามารถสร้าง **Specialist Agents** แยกตามความเชี่ยวชาญ แล้วให้ Agent ด่านหน้า (`Triage Agent`) ส่งต่องานไปยัง Agent ที่เหมาะสมโดยอัตโนมัติผ่านพารามิเตอร์ `handoffs`

```python
import asyncio
from agents import Agent, Runner

# Agent ผู้เชี่ยวชาญเฉพาะทาง 2 ด้าน
tech_support_agent = Agent(
    name="Technical Support Agent",
    handoff_description="ผู้เชี่ยวชาญด้านการแก้ไขปัญหาฮาร์ดแวร์ เซ็นเซอร์ และการเชื่อมต่อเครือข่าย",
    instructions="วิเคราะห์อาการเสียทางเทคนิคและแนะนำขั้นตอนการตรวจสอบทีละข้อ",
    model="gpt-4o-mini",
)

billing_agent = Agent(
    name="Billing Agent",
    handoff_description="ผู้เชี่ยวชาญด้านใบเสนอราคา ใบกำกับภาษี และการชำระเงิน",
    instructions="ตอบคำถามเกี่ยวกับการออกบิล เงื่อนไขการชำระเงิน และใบกำกับภาษี",
    model="gpt-4o-mini",
)

# Agent ด่านหน้าทำหน้าที่คัดแยกและส่งต่องาน
triage_agent = Agent(
    name="Frontline Triage Agent",
    instructions="คัดแยกคำถามของลูกค้าและส่งต่อไปยัง Specialist Agent ที่เหมาะสม",
    model="gpt-4o-mini",
    handoffs=[tech_support_agent, billing_agent],
)

async def main():
    result = await Runner.run(
        triage_agent,
        "เซ็นเซอร์วัดความชื้นส่งค่าผ่าน RS485 ไม่ขึ้น ต้องเช็กสายหรือตั้งค่า Baud rate ยังไง?",
    )
    print("Answered by:", result.last_agent.name)
    print("Response:", result.final_output)

if __name__ == "__main__":
    asyncio.run(main())
```

---

## :material-code-braces: 5. บังคับรูปแบบผลลัพธ์ด้วย Structured Outputs (`output_type`)

สามารถกำหนดคลาส `Pydantic BaseModel` ให้กับพารามิเตอร์ `output_type` เพื่อให้ Agent คืนค่าเป็นอ็อบเจกต์ Python ที่มีโครงสร้างแน่นอน พร้อมนำไปบันทึกลงฐานข้อมูลหรือส่งต่อให้ API อื่นทันที

```python
from pydantic import BaseModel
from agents import Agent, Runner

class MaintenanceTicket(BaseModel):
    device_name: str
    severity: str
    symptoms: list[str]

extractor_agent = Agent(
    name="Ticket Extractor",
    instructions="สกัดข้อมูลใบแจ้งซ่อมจากข้อความร้องเรียนของผู้ใช้",
    model="gpt-4o-mini",
    output_type=MaintenanceTicket,
)

result = Runner.run_sync(
    extractor_agent,
    "ปั๊มน้ำตัวที่ 2 มีเสียงดังผิดปกติและน้ำไม่ไหลมา 2 ชั่วโมงแล้ว รีบส่งช่างด่วน",
)

ticket: MaintenanceTicket = result.final_output
print(f"อุปกรณ์: {ticket.device_name} | ระดับความรุนแรง: {ticket.severity}")
print(f"อาการ: {ticket.symptoms}")
```

---

## :material-table-check: เปรียบเทียบ: `OpenAI()` (Responses API) vs `OpenAI Agents SDK`

| องค์ประกอบ | `client.responses.create()` (Manual) | `openai-agents` (Agents SDK) |
| :--- | :--- | :--- |
| **การประกาศ Tool** | เขียน Dict JSON Schema (`type`, `parameters`, `required`) เอง | ใช้ `@function_tool` แปลงจาก Python Function อัตโนมัติ |
| **Agent Loop** | เขียน `while True:` เช็ก `output.type == "function_call"` เอง | `Runner.run()` / `Runner.run_sync()` จัดการลูปให้ทั้งหมด |
| **Conversation State** | เก็บและส่ง `previous_response_id` เองทุกรอบ | ใช้ `SQLiteSession` หรือ `OpenAIConversationsSession` จัดการให้ |
| **Guardrails** | เขียน Logic ดัก `if/else` เองก่อน-หลังเรียก API | มี `@input_guardrail` และ `@output_guardrail` รันคู่ขนานได้ |
| **Multi-Agent** | เขียน Router ส่งต่อข้อความระหว่าง Prompt เอง | รองรับ `handoffs=[agent_a, agent_b]` ส่งต่องานข้าม Agent ได้ทันที |
| **Tracing & Debug** | ต้องเขียน Log บันทึก Input/Output ในแต่ละรอบเอง | มีระบบ **Built-in Tracing** ดูลำดับการคิดและ Tool Call บน OpenAI Dashboard ได้ทันที |