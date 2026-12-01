---
title: Conversation State ใน OpenAI Responses API
description: วิธีจัดการสถานะการสนทนาแบบ stateful ด้วย previous_response_id
---

# Conversation State

Responses API รองรับการสนทนาแบบ **Stateful** โดยใช้พารามิเตอร์ `previous_response_id` เพื่อเชื่อมโยง `response` ก่อนหน้าเข้าด้วยกัน ทำให้ไม่ต้องส่งประวัติการสนทนา (Message History) ทั้งหมดซ้ำไปมาในทุกคำขอ

## :material-api: 1. การใช้งาน `previous_response_id` พื้นฐาน

เมื่อส่งคำขอแรกสำเร็จ API จะคืนค่า `response.id` (รูปแบบ `resp_...`) ซึ่งสามารถนำไปอ้างอิงในคำขอถัดไปได้ทันที

```python
from openai import OpenAI

client = OpenAI()

# Response แรก
response1 = client.responses.create(
    model="gpt-4o-mini",
    input="My name is Alice"
)

# Response ถัดไป อ้างอิง response ก่อนหน้า
response2 = client.responses.create(
    model="gpt-4o-mini",
    previous_response_id=response1.id,
    input="What is my name?"
)

print(response2.output_text)
# Output: Your name is Alice.
```

## :material-chat-processing: 2. ตัวอย่าง Multi-Turn Chatbot Loop

การนำ `previous_response_id` มาใช้สร้างระบบแชทบอทต่อเนื่อง เพียงอัปเดตตัวแปร `last_response_id` ทุกครั้งที่ได้รับคำตอบใหม่

```python
from openai import OpenAI

client = OpenAI()

def chat_session():
    last_response_id = None
    print("เริ่มการสนทนา (พิมพ์ 'exit' เพื่อออก)")

    while True:
        user_input = input("\nYou: ")
        if user_input.lower() == "exit":
            break

        response = client.responses.create(
            model="gpt-4o-mini",
            previous_response_id=last_response_id,  # รอบแรกจะเป็น None
            input=user_input
        )

        # เก็บ ID ล่าสุดไว้ใช้ในรอบถัดไป
        last_response_id = response.id
        print(f"AI: {response.output_text}")

if __name__ == "__main__":
    chat_session()
```

## :material-message-text-outline: 3. ใช้ร่วมกับ Messages Array

นอกจากข้อความสั้นๆ (`str`) แล้ว ยังสามารถส่ง `input` ในรูปแบบลิสต์ของข้อความ (`role` / `content`) เพื่อแทรกคำสั่งระบบ (`developer`) หรือข้อความใหม่ต่อท้ายจากสถานะเดิมได้

```python
response = client.responses.create(
    model="gpt-4o-mini",
    previous_response_id="resp_xxx",
    input=[
        {"role": "developer", "content": "ตอบกลับเป็นภาษาไทยแบบกระชับ"},
        {"role": "user", "content": "สรุปสิ่งที่คุยกันก่อนหน้านี้ให้หน่อย"}
    ]
)
print(response.output_text)
```

## :material-check-circle-outline: ข้อดีของ Stateful Responses

- **ลดขนาด Payload:** ไม่ต้องส่งประวัติการสนทนาทั้งหมดจากฝั่ง Client ซ้ำทุกครั้ง
- **จัดการ State อัตโนมัติ:** OpenAI เก็บทั้งข้อความและสถานะการเรียกใช้เครื่องมือ (`function_call` / `reasoning`) ให้ต่อเนื่อง
- **รองรับการแตกแขนง (Branching):** สามารถนำ `response.id` จุดใดก็ได้ในอดีตมาต่อยอดเป็นเส้นทางการสนทนาใหม่ได้ทันที
- **สะดวกสำหรับบทสนทนายาว:** โค้ดฝั่งแอปพลิเคชันสะอาดขึ้น ไม่ต้องเขียนโค้ดจัดการ Array ของ History เอง

## :material-alert: ข้อควรระวัง

- **ต้นทุน Input Tokens ยังคงถูกคิดตามจริง:** แม้คุณจะส่งข้อความสั้นๆ ในรอบถัดไป แต่ระบบฝั่ง OpenAI จะดึงบริบททั้งหมดที่เชื่อมโยงกับ `previous_response_id` มาประมวลผลและคิดค่าใช้จ่าย Input Tokens ตามความยาวจริงของประวัติทั้งหมด
- **ห้ามส่ง History ซ้ำซ้อน:** ไม่สามารถใช้ `previous_response_id` ร่วมกับการส่งประวัติการสนทนาเต็มรูปแบบใน `input` พร้อมกันได้ เพราะจะทำให้บริบทซ้ำซ้อน
- **การตั้งค่าความเป็นส่วนตัว (`store`):** โดยค่าเริ่มต้น Responses API จะบันทึกสถานะไว้ (`store=True`) หากต้องการปิดการบันทึกข้อมูลฝั่ง OpenAI ให้กำหนด `store=False` (ซึ่งจะทำให้ไม่สามารถนำ `response.id` นั้นมาใช้กับ `previous_response_id` ต่อได้)
- **อายุการใช้งานและระบบจัดการไฟล์:** `previous_response_id` อาจหมดอายุตามนโยบายการเก็บรักษาข้อมูลของระบบ หากต้องการเก็บถาวรควรบันทึกลงฐานข้อมูลของแอปพลิเคชันควบคู่ไปด้วย

## :material-source-branch: 4. การแตกแขนงบทสนทนา (Conversation Branching)

จุดเด่นของ `previous_response_id` คือ **State ไม่ได้ถูกเขียนทับ (Immutable)** คุณสามารถนำ `response.id` จากจุดใดก็ได้ในอดีตมาสร้างเส้นทางการสนทนาใหม่แยกออกจากกัน (เช่น ทดลองถามต่อคนละแนวทางจากบริบทเดิม)

```python
from openai import OpenAI

client = OpenAI()

# จุดตั้งต้น (Root Context)
base_resp = client.responses.create(
    model="gpt-4o-mini",
    input="เรากำลังออกแบบระบบ Smart Farm บนบอร์ด ESP32"
)

# แขนงที่ 1: ถามต่อเรื่องโปรโตคอลการสื่อสาร
branch_mqtt = client.responses.create(
    model="gpt-4o-mini",
    previous_response_id=base_resp.id,
    input="แนะนำโครงสร้าง MQTT Topic ที่เหมาะสมให้หน่อย"
)

# แขนงที่ 2: ย้อนกลับไปใช้ base_resp.id เดิม แล้วถามเรื่องฮาร์ดแวร์แทน
branch_sensor = client.responses.create(
    model="gpt-4o-mini",
    previous_response_id=base_resp.id,
    input="ควรเลือกเซ็นเซอร์วัดความชื้นในดินแบบ RS485 รุ่นไหนดี"
)

print("Branch 1 (MQTT):", branch_mqtt.output_text)
print("Branch 2 (Sensor):", branch_sensor.output_text)
```

---

## :material-incognito: 5. โหมด Stateless (`store=False`) และการจัดการ History เอง

สำหรับองค์กรที่มีนโยบายเข้มงวดด้านความเป็นส่วนตัวของข้อมูล (Data Privacy / PDPA) และไม่ต้องการให้ OpenAI เก็บประวัติการสนทนาไว้บนเซิร์ฟเวอร์ สามารถตั้งค่า `store=False` และส่งประวัติทั้งหมดแบบ Manual แทน

```python
from openai import OpenAI

client = OpenAI()

# เก็บประวัติการสนทนาไว้ที่ฝั่ง Client / Database ของคุณเอง
conversation_history = [
    {"role": "user", "content": "สวัสดี ผมชื่อบอส"},
    {"role": "assistant", "content": "สวัสดีครับคุณบอส มีอะไรให้ช่วยไหมครับ?"},
    {"role": "user", "content": "จำได้ไหมว่าผมชื่ออะไร?"}
]

response = client.responses.create(
    model="gpt-4o-mini",
    input=conversation_history,
    store=False  # ปิดการบันทึก State บนฝั่ง OpenAI
)

print(response.output_text)
```

---

## :material-database-cog: 6. การดึงข้อมูลย้อนหลังและลบ State (`retrieve` & `delete`)

เมื่อใช้งานแบบ Stateful (`store=True`) สามารถเรียกดูรายละเอียดของ Response เดิม หรือสั่งลบออกจากระบบของ OpenAI เมื่อจบเซสชันได้

```python
from openai import OpenAI

client = OpenAI()

# 1. ดึงข้อมูล Response เดิมกลับมาตรวจสอบ (เช่น ดู Input/Output หรือ Token Usage)
saved_response = client.responses.retrieve("resp_xxx")
print("Model:", saved_response.model)
print("Usage:", saved_response.usage)

# 2. ลบ Response ออกจากระบบเมื่อจบการสนทนา (ไม่สามารถนำไปใช้ต่อได้อีก)
deleted_status = client.responses.delete("resp_xxx")
print("Deleted:", deleted_status.deleted)
```

---

## :material-table-check: เปรียบเทียบแนวทางการจัดการ State

| หัวข้อ | Stateful (`previous_response_id`) | Stateless (`store=False` + History Array) |
| :--- | :--- | :--- |
| **การส่งข้อมูลในแต่ละรอบ** | ส่งเฉพาะ `input` ใหม่ + `previous_response_id` | ส่ง `messages` ทั้งหมดตั้งแต่ต้นจนจบ |
| **ความซับซ้อนของโค้ด** | ต่ำ (ไม่ต้องจัดการ List/Truncate เอง) | ปานกลาง–สูง (ต้องจัดการ Context Window เอง) |
| **การเก็บข้อมูลบน OpenAI** | เก็บไว้ตามนโยบาย Retention (`store=True`) | ไม่เก็บถาวร (`store=False`) |
| **การทำ Branching** | ทำได้ทันทีโดยอ้างอิง `response.id` เก่า | ต้อง Copy List ของ Messages ในฝั่ง Client |
| **ความเหมาะสม** | แชทบอททั่วไป, Agent ที่เรียก Tool หลายขั้น | ระบบที่ติดข้อกำหนดด้าน Privacy / Compliance สูง |