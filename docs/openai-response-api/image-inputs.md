---
title: Image Inputs ใน OpenAI Responses API
description: วิธีส่งรูปภาพเป็น input เพื่อให้โมเดลวิเคราะห์และตอบคำถาม
---

# Image Inputs

OpenAI Responses API รองรับการส่งรูปภาพควบคู่กับข้อความ

## ส่งรูปภาพจาก URL

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": "What is in this image?"},
                {"type": "input_image", "image_url": "https://example.com/image.jpg"}
            ]
        }
    ]
)

print(response.output_text)
```

## ส่งรูปภาพจาก Base64

```python
import base64

with open("image.jpg", "rb") as f:
    image_base64 = base64.b64encode(f.read()).decode("utf-8")

response = client.responses.create(
    model="gpt-4o-mini",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": "Describe this image"},
                {
                    "type": "input_image",
                    "image_url": f"data:image/jpeg;base64,{image_base64}"
                }
            ]
        }
    ]
)
```

## ส่งหลายรูปภาพ

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": "Compare these two images"},
                {"type": "input_image", "image_url": "https://example.com/a.jpg"},
                {"type": "input_image", "image_url": "https://example.com/b.jpg"}
            ]
        }
    ]
)
```

## :material-alert: ข้อควรระวัง

- โมเดลที่รองรับ vision เท่านั้น (เช่น gpt-4o, gpt-4o-mini)
- ขนาดรูปภาพมีผลต่อ token count
- คุณภาพของรูปภาพสูงจะใช้ token มากกว่า
