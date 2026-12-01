---
title: Function Calling ใน OpenAI Responses API
description: วิธีใช้ function calling เพื่อให้โมเดลเรียกใช้ฟังก์ชันภายนอกผ่าน OpenAI Responses API
---

# Function Calling

Function calling ช่วยให้โมเดลสามารถเรียกใช้ฟังก์ชันที่คุณกำหนด เพื่อเข้าถึงระบบหรือข้อมูลภายนอก

## :material-tools: กำหนด Functions

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input="What is the weather in Bangkok?",
    tools=[
        {
            "type": "function",
            "name": "get_weather",
            "description": "Get current weather for a location",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {"type": "string"},
                    "unit": {
                        "type": "string",
                        "enum": ["celsius", "fahrenheit"]
                    }
                },
                "required": ["location"]
            }
        }
    ]
)
```

## :material-tools: จัดการ Function Calls

```python
for output in response.output:
    if output.type == "function_call":
        name = output.name
        args = json.loads(output.arguments)
        print(f"Function called: {name} with args: {args}")

        # เรียกฟังก์จริง
        if name == "get_weather":
            result = get_weather(args["location"], args.get("unit", "celsius"))

            # ส่งผลลัพธ์กลับ
            second_response = client.responses.create(
                model="gpt-4o-mini",
                previous_response_id=response.id,
                input=[
                    {
                        "type": "function_call_output",
                        "call_id": output.call_id,
                        "output": json.dumps(result)
                    }
                ]
            )
            print(second_response.output_text)
```

## :material-code-example: ฟังก์ชันตัวอย่าง

```python
def get_weather(location: str, unit: str = "celsius"):
    # ใน production ควรเรียก weather API จริง
    return {
        "location": location,
        "temperature": 32,
        "unit": unit,
        "condition": "sunny"
    }
```

## ขั้นตอนการทำงาน

1. ส่ง prompt พร้อม function definitions
2. โมเดลตัดสินใจเรียก function
3. ระบบของคุณรันฟังก์ชัน
4. ส่งผลลัพธ์กลับไปยังโมเดล
5. โมเดลสร้างคำตอบสุดท้าย
