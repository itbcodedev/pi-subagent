---
title: Function Calling Advanced Patterns
description: เรียกหลายฟังก์ชันต่อเนื่องกันในคำถามเดียว + Database
---

## ตัวอย่างการใช้งานขั้นสูง (Advanced Patterns)

### :material-sync-circle: 1. Multi-Turn Agent Loop (เรียกหลายฟังก์ชันต่อเนื่องกันในคำถามเดียว)

ใช้เมื่อคำถามเดียวต้องอาศัยข้อมูลจากหลายแหล่งประกอบกัน เช่น *"เช็กสต็อกสินค้า A01 แล้วคำนวณราคารวมภาษีให้หน่อย"* ซึ่งโมเดลจะเรียก `check_inventory` ก่อน แล้วจึงเรียก `calculate_total_with_vat` ในรอบถัดไปจนกว่าจะได้คำตอบครบถ้วน

```python
import json
from openai import OpenAI

client = OpenAI()

# ฟังก์ชันจำลอง 2 ตัว
def check_inventory(product_id: str) -> dict:
    db = {"A01": {"name": "Smart Sensor", "price": 1500, "stock": 12}}
    return db.get(product_id, {"error": "Product not found"})

def calculate_total_with_vat(price: float, quantity: int, vat_rate: float = 0.07) -> dict:
    subtotal = price * quantity
    vat = round(subtotal * vat_rate, 2)
    return {"subtotal": subtotal, "vat": vat, "total": subtotal + vat}

# แมปชื่อฟังก์ชันกับฟังก์ชันจริง
AVAILABLE_FUNCTIONS = {
    "check_inventory": check_inventory,
    "calculate_total_with_vat": calculate_total_with_vat,
}

tools = [
    {
        "type": "function",
        "name": "check_inventory",
        "description": "ตรวจสอบราคาและจำนวนสินค้าคงเหลือจากรหัสสินค้า",
        "parameters": {
            "type": "object",
            "properties": {
                "product_id": {"type": "string", "description": "รหัสสินค้า เช่น A01"}
            },
            "required": ["product_id"],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "calculate_total_with_vat",
        "description": "คำนวณราคารวมภาษีมูลค่าเพิ่ม (VAT)",
        "parameters": {
            "type": "object",
            "properties": {
                "price": {"type": "number", "description": "ราคาต่อหน่วย"},
                "quantity": {"type": "integer", "description": "จำนวนชิ้น"},
                "vat_rate": {"type": "number", "description": "อัตราภาษี เช่น 0.07"},
            },
            "required": ["price", "quantity"],
            "additionalProperties": False,
        },
    },
]

def run_agent_loop(prompt: str) -> str:
    response = client.responses.create(
        model="gpt-4o-mini",
        input=prompt,
        tools=tools,
    )

    # วนลูปทำงานไปเรื่อยๆ ตราบใดที่โมเดลยังสั่ง function_call
    while True:
        tool_calls = [item for item in response.output if item.type == "function_call"]
        if not tool_calls:
            return response.output_text

        tool_outputs = []
        for call in tool_calls:
            args = json.loads(call.arguments)
            print(f"[Loop Call] {call.name} -> {args}")
            func = AVAILABLE_FUNCTIONS[call.name]
            result = func(**args)

            tool_outputs.append({
                "type": "function_call_output",
                "call_id": call.call_id,
                "output": json.dumps(result, ensure_ascii=False),
            })

        # ส่งผลลัพธ์กลับเพื่อตัดสินใจขั้นถัดไป
        response = client.responses.create(
            model="gpt-4o-mini",
            previous_response_id=response.id,
            input=tool_outputs,
        )

print(run_agent_loop("เช็กสินค้า A01 หน่อย ถ้าซื้อ 3 ชิ้น ราคารวม VAT 7% เป็นเท่าไหร่?"))
```

---

### :material-shield-check: 2. Strict Mode + บังคับเรียกฟังก์ชัน (`tool_choice="required"`)

ใช้เมื่อต้องการสกัดข้อมูลที่มีโครงสร้างซับซ้อน (เช่น ใบแจ้งซ่อม, Ticket, หรือคำสั่ง IoT) โดยบังคับให้โมเดลต้องเรียกฟังก์ชันตาม Schema อย่างเคร่งครัด (`"strict": True`) ห้ามตอบเป็นข้อความธรรมดากลับมา

```python
import json
from openai import OpenAI

client = OpenAI()

tools = [
    {
        "type": "function",
        "name": "create_maintenance_ticket",
        "description": "สร้างใบแจ้งซ่อมอุปกรณ์จากข้อความร้องเรียน",
        "strict": True,  # บังคับโครงสร้าง JSON ให้ตรงตาม schema 100%
        "parameters": {
            "type": "object",
            "properties": {
                "device_name": {"type": "string"},
                "severity": {"type": "string", "enum": ["low", "medium", "high", "critical"]},
                "symptoms": {
                    "type": "array",
                    "items": {"type": "string"}
                }
            },
            # ใน Strict Mode ต้องระบุทุก field ลงใน required และปิด additionalProperties
            "required": ["device_name", "severity", "symptoms"],
            "additionalProperties": False,
        },
    }
]

response = client.responses.create(
    model="gpt-4o-mini",
    input="ปั๊มน้ำตัวที่ 2 มีเสียงดังผิดปกติและน้ำไม่ไหลมา 2 ชั่วโมงแล้ว รีบส่งช่างด่วน",
    tools=tools,
    tool_choice="required",  # บังคับให้ต้องเรียก tool เสมอ
)

for item in response.output:
    if item.type == "function_call":
        print(json.loads(item.arguments))
        # ผลลัพธ์: {'device_name': 'ปั๊มน้ำตัวที่ 2', 'severity': 'critical', 'symptoms': ['มีเสียงดังผิดปกติ', 'น้ำไม่ไหล']}
```

---

### :material-database-search: 3. เชื่อมต่อ Database (SQLite) จริง

ตัวอย่างการให้ AI แปลงคำถามภาษาธรรมชาติเป็นพารามิเตอร์สำหรับค้นหาข้อมูลในฐานข้อมูล SQLite อย่างปลอดภัย (ป้องกัน SQL Injection โดยไม่ให้ AI เขียน SQL เอง แต่ให้ส่งเฉพาะค่าตัวกรองมาแทน)

```python
import sqlite3
import json
from openai import OpenAI

client = OpenAI()

# เตรียมฐานข้อมูลจำลองใน Memory
conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE sensors (zone TEXT, temp REAL, moisture REAL)")
conn.executemany(
    "INSERT INTO sensors VALUES (?, ?, ?)",
    [("Zone-A", 34.5, 42.0), ("Zone-B", 29.1, 68.5), ("Zone-C", 36.2, 31.0)],
)

def query_sensor_by_zone(zone: str) -> dict:
    cursor = conn.execute("SELECT zone, temp, moisture FROM sensors WHERE zone = ?", (zone,))
    row = cursor.fetchone()
    if row:
        return {"zone": row[0], "temperature_c": row[1], "soil_moisture_pct": row[2]}
    return {"error": f"ไม่พบข้อมูลของ {zone}"}

tools = [
    {
        "type": "function",
        "name": "query_sensor_by_zone",
        "description": "ดึงค่าอุณหภูมิและความชื้นในดินล่าสุดตามโซนแปลงเกษตร",
        "parameters": {
            "type": "object",
            "properties": {
                "zone": {"type": "string", "enum": ["Zone-A", "Zone-B", "Zone-C"]}
            },
            "required": ["zone"],
            "additionalProperties": False,
        },
    }
]

response = client.responses.create(
    model="gpt-4o-mini",
    input="ตอนนี้ Zone-C ดินแห้งหรือยัง อุณหภูมิเท่าไหร่?",
    tools=tools,
)

for output in response.output:
    if output.type == "function_call":
        args = json.loads(output.arguments)
        db_result = query_sensor_by_zone(**args)

        final = client.responses.create(
            model="gpt-4o-mini",
            previous_response_id=response.id,
            input=[{
                "type": "function_call_output",
                "call_id": output.call_id,
                "output": json.dumps(db_result, ensure_ascii=False),
            }],
        )
        print(final.output_text)
```