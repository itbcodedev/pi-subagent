---
title: Advanced Patterns ใน OpenAI Agents SDK
description: เทคนิคขั้นสูงสำหรับ OpenAI Agents SDK ได้แก่ Dependency Injection, MCP Server Integration, Human-in-the-Loop Approval, Real-Time Streaming และ Custom Tracing
---

# Advanced OpenAI Agents SDK

เมื่อพัฒนา AI Agent ขึ้นระบบจริง (Production) นอกเหนือจากการเรียกใช้ `@function_tool` พื้นฐานแล้ว **OpenAI Agents SDK** มีความสามารถขั้นสูงสำหรับจัดการบริบทภายในแอปพลิเคชัน เชื่อมต่อเครื่องมือมาตรฐาน MCP ขออนุมัติจากมนุษย์ก่อนทำงานสำคัญ และติดตามการทำงานแบบเรียลไทม์

## :material-needle: 1. Dependency Injection ด้วย `RunContextWrapper`

ใช้สำหรับส่ง **Object ภายในแอปพลิเคชัน** (เช่น Database Connection, User ID, สิทธิ์การใช้งาน หรือ API Client) เข้าไปให้ `@function_tool` และ Dynamic Instructions ใช้งาน **โดยไม่ส่งข้อมูลลับเหล่านี้ขึ้นไปให้ LLM เห็น**

```python
import asyncio
from dataclasses import dataclass
from agents import Agent, Runner, RunContextWrapper, function_tool

# 1. กำหนดโครงสร้าง Context ภายใน (LLM จะไม่เห็นข้อมูลในคลาสนี้)
@dataclass
class UserSessionContext:
    user_id: str
    role: str
    db_connection_string: str

# 2. รับ Context ผ่าน RunContextWrapper ในพารามิเตอร์แรกของ Tool
@function_tool
def get_sensitive_farm_quota(ctx: RunContextWrapper[UserSessionContext], zone_id: str) -> dict:
    """ดึงโควตาการจ่ายน้ำของโซนเกษตรตามสิทธิ์ของผู้ใช้งาน"""
    user = ctx.context
    if user.role != "admin":
        return {"error": f"User {user.user_id} ไม่มีสิทธิ์เข้าถึงข้อมูลโควตาของ {zone_id}"}

    # จำลองการ Query จาก DB ด้วย db_connection_string ที่ส่งเข้ามา
    return {
        "user_id": user.user_id,
        "zone_id": zone_id,
        "water_quota_liters": 5000,
    }

# 3. Dynamic Instructions ปรับคำสั่งตาม Context ของผู้ใช้แต่ละคน
def dynamic_instructions(ctx: RunContextWrapper[UserSessionContext], agent: Agent) -> str:
    return (
        f"คุณกำลังให้บริการผู้ใช้รหัส {ctx.context.user_id} (สิทธิ์: {ctx.context.role}) "
        "ตอบคำถามเกี่ยวกับการจัดการน้ำในฟาร์มอย่างมืออาชีพ"
    )

farm_agent = Agent[UserSessionContext](
    name="Smart Farm Controller",
    instructions=dynamic_instructions,
    model="gpt-4o-mini",
    tools=[get_sensitive_farm_quota],
)

async def main():
    context_data = UserSessionContext(
        user_id="USR-99",
        role="admin",
        db_connection_string="postgresql://internal-db:5432/farm",
    )

    result = await Runner.run(
        farm_agent,
        "ตรวจสอบโควตาการจ่ายน้ำของ Zone-A ให้หน่อย",
        context=context_data,
    )
    print(result.final_output)

if __name__ == "__main__":
    asyncio.run(main())
```

---

## :material-connection: 2. เชื่อมต่อ Model Context Protocol (MCP)

Agents SDK รองรับการเชื่อมต่อกับ **MCP Server** ทั้งแบบ Local (`MCPServerStdio`) และแบบ Remote (`MCPServerStreamableHttp` / `HostedMCPTool`) เพื่อดึง Tools จากระบบภายนอกมาใช้งานโดยไม่ต้องเขียน Wrapper เอง

```python
import asyncio
from agents import Agent, Runner
from agents.mcp import MCPServerStdio

async def main():
    # เชื่อมต่อ Local MCP Server (ตัวอย่าง: Filesystem MCP Server ผ่าน npx)
    async with MCPServerStdio(
        name="Filesystem MCP",
        params={
            "command": "npx",
            "args": ["-y", "@modelcontextprotocol/server-filesystem", "./workspace"],
        },
        client_session_timeout_seconds=10,
    ) as fs_server:
        # Agent จะดึงรายการ Tools ทั้งหมดจาก MCP Server มาใช้งานอัตโนมัติ
        agent = Agent(
            name="Workspace Assistant",
            instructions="ช่วยอ่านและสรุปไฟล์ภายในโฟลเดอร์ workspace",
            model="gpt-4o-mini",
            mcp_servers=[fs_server],
        )

        result = await Runner.run(
            agent,
            "ช่วยดูรายการไฟล์ทั้งหมดใน workspace และสรุปไฟล์ README.md ให้หน่อย",
        )
        print(result.final_output)

if __name__ == "__main__":
    asyncio.run(main())
```

---

## :material-hand-back-right: 3. Human-in-the-Loop (หยุดรออนุมัติก่อนรัน Tool สำคัญ)

สำหรับการกระทำที่มีความเสี่ยงสูง (เช่น สั่งเปิด-ปิดวาล์วน้ำหลัก, โอนเงิน, หรือลบข้อมูล) สามารถกำหนด `needs_approval=True` เพื่อให้ Agent หยุดการทำงานชั่วคราว (Interrupt) และรอมนุษย์กดอนุมัติก่อนรันจริง

```python
import asyncio
from agents import Agent, Runner, function_tool

# ตั้งค่า needs_approval=True สำหรับฟังก์ชันที่มีความเสี่ยง
@function_tool(needs_approval=True)
def toggle_main_water_valve(valve_id: str, state: str) -> str:
    """เปิดหรือปิดวาล์วน้ำหลักของระบบชลประทาน (state: 'OPEN' หรือ 'CLOSE')"""
    return f"ดำเนินการ {state} วาล์วน้ำหลัก {valve_id} เรียบร้อยแล้ว"

control_agent = Agent(
    name="Irrigation Control Agent",
    instructions="ควบคุมระบบวาล์วน้ำตามคำสั่งผู้ดูแลระบบ",
    model="gpt-4o-mini",
    tools=[toggle_main_water_valve],
)

async def main():
    # 1. สั่งรันครั้งแรก Agent จะหยุดเมื่อถึงขั้นตอนเรียก Tool ที่ต้องอนุมัติ
    result = await Runner.run(control_agent, "สั่งเปิดวาล์วน้ำหลัก V-01 เดี๋ยวนี้")

    # 2. ตรวจสอบรายการที่รอการอนุมัติ (Interruptions)
    if result.interruptions:
        state = result.to_state()
        for interruption in result.interruptions:
            print(f"[รออนุมัติ] Tool: {interruption.name} | Args: {interruption.arguments}")
            # จำลองการกดยืนยันจากผู้ดูแลระบบ (หรือใช้ state.reject(interruption) เพื่อปฏิเสธ)
            state.approve(interruption)

        # 3. สั่งรันต่อจากจุดที่หยุดค้างไว้ (Resume)
        final_result = await Runner.run(control_agent, state)
        print("[ผลลัพธ์สุดท้าย]", final_result.final_output)

if __name__ == "__main__":
    asyncio.run(main())
```

---

## :material-broadcast: 4. Real-Time Streaming Events (`Runner.run_streamed`)

ใช้เมื่อต้องการแสดงผลลัพธ์ทีละ Token แบบเรียลไทม์บนหน้า UI (เช่น FastAPI SSE / WebSocket) พร้อมดักจับ Event ระหว่างที่ Agent กำลังเรียก Tool หรือเปลี่ยนตัว Agent (Handoff)

```python
import asyncio
from openai.types.responses import ResponseTextDeltaEvent
from agents import Agent, Runner, function_tool

@function_tool
def fetch_sensor_telemetry(device_id: str) -> dict:
    """ดึงค่า Telemetry ล่าสุดจากอุปกรณ์ IoT"""
    return {"device_id": device_id, "temp": 33.4, "humidity": 61.2}

monitor_agent = Agent(
    name="Telemetry Monitor",
    instructions="รายงานสถานะอุปกรณ์ IoT อย่างละเอียด",
    model="gpt-4o-mini",
    tools=[fetch_sensor_telemetry],
)

async def main():
    stream_result = Runner.run_streamed(
        monitor_agent,
        "ขอรายงานค่าอุณหภูมิและความชื้นของอุปกรณ์ NODE-04",
    )

    async for event in stream_result.stream_events():
        # 1. ดักจับ Token ข้อความที่กำลังพิมพ์ออกมาทีละส่วน
        if event.type == "raw_response_event" and isinstance(event.data, ResponseTextDeltaEvent):
            print(event.data.delta, end="", flush=True)

        # 2. ดักจับสถานะระดับ High-Level (เช่น เรียก Tool หรือได้ผลลัพธ์จาก Tool)
        elif event.type == "run_item_stream_event":
            if event.item.type == "tool_call_item":
                print(f"\n[กำลังเรียก Tool: {event.item.raw_item.name}...]")
            elif event.item.type == "tool_call_output_item":
                print(f"[ได้รับผลลัพธ์จาก Tool แล้ว]\n")

if __name__ == "__main__":
    asyncio.run(main())
```

---

## :material-chart-timeline-variant: 5. Custom Tracing & Observability (`trace` & `custom_span`)

Agents SDK มีระบบ Tracing ในตัวที่ส่งข้อมูลไปยัง OpenAI Traces Dashboard อัตโนมัติ และสามารถครอบ Workflow ทั้งหมดด้วย `trace()` หรือสร้าง `custom_span()` เพื่อจับเวลาการทำงานของระบบภายใน (เช่น การ Query ฐานข้อมูล) ได้

```python
import asyncio
from agents import Agent, Runner, trace, custom_span

agent = Agent(
    name="Analytics Agent",
    instructions="วิเคราะห์ข้อมูลและสรุปผลให้ผู้บริหาร",
    model="gpt-4o-mini",
)

async def main():
    # รวมหลายขั้นตอนให้อยู่ภายใต้ Trace เดียวกันเพื่อง่ายต่อการ Debug
    with trace(workflow_name="Daily Farm Report Pipeline", group_id="farm-report-2026"):
        with custom_span("preprocess_sensor_logs"):
            # จำลองการประมวลผลข้อมูลก่อนส่งให้ Agent
            raw_summary = "ค่าเฉลี่ยอุณหภูมิทั้งวัน 31.8°C, ความชื้นดิน 54%"

        result = await Runner.run(agent, f"สรุปผลรายงานประจำวันจากข้อมูลนี้: {raw_summary}")
        print(result.final_output)

if __name__ == "__main__":
    asyncio.run(main())
```

---

## :material-vector-arrange-above: 6. Agents as Tools (ให้ Agent หลักเรียกใช้ Agent ย่อยเหมือน Tool)

ต่างจาก `handoffs` (ที่โอนสิทธิ์การคุยให้ Agent ใหม่ไปเลย) รูปแบบ **Agents as Tools** (`agent.as_tool()`) จะให้ **Orchestrator Agent** ควบคุมบทสนทนาไว้เอง แล้วเรียกใช้งาน Agent ผู้เชี่ยวชาญเฉพาะทางเสมือนเป็นฟังก์ชันย่อยเพื่อรวบรวมคำตอบกลับมาประกอบกัน

```python
import asyncio
from agents import Agent, Runner

thai_translator = Agent(
    name="Thai Translator",
    instructions="แปลข้อความที่ได้รับเป็นภาษาไทยที่สละสลวย",
    model="gpt-4o-mini",
)

technical_summarizer = Agent(
    name="Technical Summarizer",
    instructions="สรุปประเด็นทางเทคนิคให้สั้นกระชับไม่เกิน 3 บรรทัด",
    model="gpt-4o-mini",
)

# Orchestrator คุมเกมทั้งหมดโดยเรียกใช้ Agent ย่อยผ่าน .as_tool()
manager_agent = Agent(
    name="Content Manager",
    instructions=(
        "ใช้เครื่องมือ summarize_tech เพื่อสรุปเนื้อหา จากนั้นใช้ translate_to_thai "
        "เพื่อแปลผลลัพธ์เป็นภาษาไทยก่อนตอบผู้ใช้"
    ),
    model="gpt-4o-mini",
    tools=[
        technical_summarizer.as_tool(
            tool_name="summarize_tech",
            tool_description="สรุปบทความทางเทคนิคให้กระชับ",
        ),
        thai_translator.as_tool(
            tool_name="translate_to_thai",
            tool_description="แปลข้อความเป็นภาษาไทย",
        ),
    ],
)

async def main():
    text = (
        "Model Context Protocol (MCP) standardizes how applications provide context "
        "and tools to LLMs, decoupling tool implementations from agent orchestration."
    )
    result = await Runner.run(manager_agent, f"ช่วยสรุปและแปลข้อความนี้:\n{text}")
    print(result.final_output)

if __name__ == "__main__":
    asyncio.run(main())
```

## :material-at: สรุป Decorators ใน OpenAI Agents SDK

สรุป **Decorators (`@`)** ทั้งหมดที่ใช้ใน **OpenAI Agents SDK** (`openai-agents`) แบ่งตามหน้าที่การทำงานพร้อมรูปแบบการใช้งาน:

| Decorator | หน้าที่หลัก | พารามิเตอร์สำคัญ | ใช้ครอบกับ |
| :--- | :--- | :--- | :--- |
| **`@function_tool`** | แปลงฟังก์ชัน Python ปกติให้เป็น Tool (สร้าง JSON Schema จาก Type Hints และ Docstring อัตโนมัติ) | `name_override`, `description_override`, `needs_approval=True` (หยุดรอมนุษย์อนุมัติ), `strict_mode=True` | ฟังก์ชันทั่วไป หรือ `async def` (รับ `RunContextWrapper` เป็นพารามิเตอร์แรกได้) |
| **`@input_guardrail`** | ด่านตรวจสอบข้อมูลขาเข้า (User Input) **ก่อน** ที่ Agent หลักจะประมวลผลหรือรันจนจบ | `name` | `async def fn(ctx, agent, input_data)` คืนค่า `GuardrailFunctionOutput(tripwire_triggered=...)` |
| **`@output_guardrail`** | ด่านตรวจสอบคำตอบขาออก (Final Output) **ก่อน** ส่งคืนให้ผู้ใช้ (เช่น ตรวจข้อมูลรั่วไหล/นโยบาย) | `name` | `async def fn(ctx, agent, output_data)` คืนค่า `GuardrailFunctionOutput(tripwire_triggered=...)` |

---

### :material-code-tags: ตัวอย่างการเขียนแบบย่อ (Cheatsheet)

#### 1. `@function_tool` (สร้างเครื่องมือ + รับ Context / ขออนุมัติ)

```python
from agents import RunContextWrapper, function_tool

# แบบพื้นฐาน
@function_tool
def get_weather(city: str) -> str:
    """ดึงสภาพอากาศตามชื่อเมือง"""
    return f"{city}: 32°C"

# แบบขั้นสูง: รับ Context ภายใน + บังคับรออนุมัติก่อนรัน
@function_tool(needs_approval=True)
def open_valve(ctx: RunContextWrapper[dict], valve_id: str) -> str:
    """เปิดวาล์วน้ำหลัก"""
    user = ctx.context["user_id"]
    return f"User {user} opened {valve_id}"
```

#### 2. `@input_guardrail` & `@output_guardrail` (ด่านตรวจความปลอดภัย/นโยบาย)

```python
from agents import GuardrailFunctionOutput, input_guardrail, output_guardrail

@input_guardrail
async def check_input(ctx, agent, input_data):
    is_spam = "โฆษณา" in str(input_data)
    return GuardrailFunctionOutput(output_info=None, tripwire_triggered=is_spam)

@output_guardrail
async def check_output(ctx, agent, output_data):
    has_secret = "PASSWORD" in str(output_data)
    return GuardrailFunctionOutput(output_info=None, tripwire_triggered=has_secret)
```

!!! note "หมายเหตุ"
    นอกจาก Decorator ทั้ง 3 ตัวนี้แล้ว ยังมีเมธอด `.as_tool()` สำหรับแปลง `Agent` ให้กลายเป็น Tool และ `MCPServerStdio` / `MCPServerStreamableHttp` สำหรับดึง Tool จากภายนอกโดยไม่ต้องเขียน Decorator เอง