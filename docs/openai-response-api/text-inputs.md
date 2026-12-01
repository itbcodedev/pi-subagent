---
title: Text Inputs and Outputs ใน OpenAI Responses API
description: วิธีส่งข้อความเข้าและรับข้อความออกจาก OpenAI Responses API
---

# Text Inputs and Outputs

## ส่งข้อความง่าย ๆ

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input="Write a haiku about programming"
)

print(response.output_text)
```

## ใช้ Messages Format

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Hello!"},
        {"role": "assistant", "content": "Hi there!"},
        {"role": "user", "content": "How are you?"}
    ]
)

print(response.output_text)
```

## กำหนด Parameters

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input="Tell me a joke",
    temperature=0.7,
    max_output_tokens=500,
    top_p=1.0
)
```

| Parameter | คำอธิบาย |
|---|---|
| `temperature` | ความสร้างสรรค์ (0-2) |
| `max_output_tokens` | จำนวน token สูงสุดของ output |
| `top_p` | Nucleus sampling |
| `frequency_penalty` | ลดการซ้ำ |
| `presence_penalty` | ส่งเสริมหัวข้อใหม่ |

## :material-text: รับ Output แบบ Stream

```python
stream = client.responses.create(
    model="gpt-4o-mini",
    input="Count from 1 to 10",
    stream=True
)

for event in stream:
    if event.type == "response.output_text.delta":
        print(event.delta, end="")
```

## :material-text: Output Structure

```python
print(response.output)
# [
#   {
#     "type": "message",
#     "role": "assistant",
#     "content": [
#       {"type": "output_text", "text": "..."}
#     ]
#   }
# ]
```
