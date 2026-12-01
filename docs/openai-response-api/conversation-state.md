---
title: Conversation State ใน OpenAI Responses API
description: วิธีจัดการสถานะการสนทนาแบบ stateful ด้วย previous_response_id
---

# Conversation State

Responses API รองรับการสนทนาแบบ stateful โดยใช้ `previous_response_id` เพื่อเชื่อมต่อ responses เข้าด้วยกัน

## :material-api: ใช้ previous_response_id

```python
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

## :material-api: ข้อดีของ Stateful Responses

- ไม่ต้องส่งประวัติการสนทนาทั้งหมดทุกครั้ง
- OpenAI จัดการ context ให้
- ลดขนาด request
- สะดวกสำหรับ conversation ยาว

## ใช้ร่วมกับ Messages

```python
response = client.responses.create(
    model="gpt-4o-mini",
    previous_response_id="resp_xxx",
    input=[
        {"role": "user", "content": "Follow up question"}
    ]
)
```

## :material-alert: ข้อควรระวัง

- `previous_response_id` มีอายุการใช้งาน
- ไม่สามารถผสม `previous_response_id` กับการส่ง messages history เต็มรูปแบบได้
- ระวังเรื่อง cost เพราะ context ถูกเก็บไว้ที่ฝั่ง OpenAI
