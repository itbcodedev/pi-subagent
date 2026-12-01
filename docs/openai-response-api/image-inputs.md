---
title: Image Inputs ใน OpenAI Responses API
description: วิธีส่งรูปภาพเป็น input เพื่อให้โมเดลวิเคราะห์และตอบคำถาม
---

# Image Inputs

OpenAI Responses API รองรับการส่งรูปภาพ (Vision) ควบคู่กับข้อความผ่าน Content Type ชนิด `input_image` โดยสามารถส่งได้ทั้งรูปแบบ **URL สาธารณะ**, **Base64** และ **File ID** จาก Files API

## :material-link-variant: 1. ส่งรูปภาพจาก URL

เหมาะสำหรับรูปภาพที่เข้าถึงได้ผ่านลิงก์สาธารณะ (Public URL)

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model="gpt-4o-mini",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": "What is in this image?"},
                {
                    "type": "input_image",
                    "image_url": "[https://example.com/image.jpg](https://example.com/image.jpg)"
                }
            ]
        }
    ]
)

print(response.output_text)
```

## :material-file-code-outline: 2. ส่งรูปภาพจากไฟล์ในเครื่อง (Base64)

เหมาะสำหรับไฟล์ภาพในเครื่องหรือภาพจากกล้องที่ไม่ได้อัปโหลดขึ้นเว็บ โดยต้องระบุ MIME Type ให้ตรงกับไฟล์ (เช่น `image/jpeg`, `image/png`, `image/webp`)

```python
import base64
import mimetypes
from openai import OpenAI

client = OpenAI()

def encode_image_to_data_url(image_path: str) -> str:
    mime_type, _ = mimetypes.guess_type(image_path)
    mime_type = mime_type or "image/jpeg"
    with open(image_path, "rb") as f:
        b64_data = base64.b64encode(f.read()).decode("utf-8")
    return f"data:{mime_type};base64,{b64_data}"

data_url = encode_image_to_data_url("image.jpg")

response = client.responses.create(
    model="gpt-4o-mini",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": "Describe this image in Thai."},
                {
                    "type": "input_image",
                    "image_url": data_url
                }
            ]
        }
    ]
)

print(response.output_text)
```

## :material-cloud-upload-outline: 3. ส่งรูปภาพผ่าน Files API (`file_id`)

หากต้องใช้รูปภาพเดิมซ้ำหลายรอบ (เช่น ถาม-ตอบหลายคำถามบนภาพเดียวกัน) การอัปโหลดไฟล์ขึ้น OpenAI Files API ก่อนแล้วอ้างอิงด้วย `file_id` จะช่วยลด Bandwidth ไม่ต้องส่ง Base64 ซ้ำ

```python
from openai import OpenAI

client = OpenAI()

# 1. อัปโหลดไฟล์รูปภาพ (purpose="vision")
uploaded_file = client.files.create(
    file=open("diagram.png", "rb"),
    purpose="vision"
)

# 2. เรียกใช้งานผ่าน file_id
response = client.responses.create(
    model="gpt-4o-mini",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": "อธิบายโครงสร้างในภาพนี้"},
                {
                    "type": "input_image",
                    "file_id": uploaded_file.id
                }
            ]
        }
    ]
)

print(response.output_text)
```

## :material-image-multiple-outline: 4. ส่งหลายรูปภาพเพื่อเปรียบเทียบ

สามารถใส่ `input_image` หลายรายการภายใน `content` เดียวกันเพื่อให้โมเดลวิเคราะห์เปรียบเทียบความแตกต่างได้

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model="gpt-4o-mini",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": "Compare these two images and list the differences."},
                {"type": "input_image", "image_url": "[https://example.com/a.jpg](https://example.com/a.jpg)"},
                {"type": "input_image", "image_url": "[https://example.com/b.jpg](https://example.com/b.jpg)"}
            ]
        }
    ]
)

print(response.output_text)
```

## :material-tune: 5. การควบคุมระดับความละเอียด (`detail`)

สามารถกำหนดพารามิเตอร์ `"detail"` ใน `input_image` เพื่อควบคุมต้นทุน Token และความเร็วในการประมวลผล:

| ค่า `detail` | ลักษณะการทำงาน | การใช้งานที่แนะนำ |
| :--- | :--- | :--- |
| `"low"` | ย่อภาพเหลือ `512x512 px` ใช้ **Token คงที่ (ต่ำมาก)** และตอบกลับเร็ว | คัดแยกประเภทภาพ (Classification), ตรวจจับวัตถุใหญ่ๆ |
| `"high"` | วิเคราะห์ภาพความละเอียดสูงแบบแบ่ง Tile เพื่ออ่านรายละเอียดเล็กๆ | งาน OCR อ่านเอกสาร, ตารางตัวเลข, กราฟ, วงจรอิเล็กทรอนิกส์ |
| `"auto"` *(ค่าเริ่มต้น)* | ให้โมเดลตัดสินใจเลือก `low` หรือ `high` ตามขนาดภาพอัตโนมัติ | งานวิเคราะห์ภาพทั่วไป |

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": "อ่านตัวเลขมิเตอร์ในภาพนี้"},
                {
                    "type": "input_image",
                    "image_url": "[https://example.com/meter.jpg](https://example.com/meter.jpg)",
                    "detail": "high"
                }
            ]
        }
    ]
)
```

## :material-alert: ข้อควรระวัง

- **เลือกรุ่นโมเดลให้ถูกต้อง:** ต้องใช้โมเดลที่รองรับความสามารถ Vision เท่านั้น (เช่น `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `o4-mini`)
- **รูปแบบไฟล์ที่รองรับ:** รองรับไฟล์ภาพมาตรฐาน ได้แก่ `PNG`, `JPEG`, `WEBP` และ `GIF` (แบบภาพนิ่ง) โดยขนาดไฟล์ต้องไม่เกิน **20 MB** ต่อภาพ
- **ผลกระทบต่อ Token:** ภาพที่มีความละเอียดสูง (`detail: "high"`) จะถูกแบ่งเป็นตารางย่อย (Tiles) ซึ่งจะเพิ่มจำนวน Input Tokens ตามขนาดภาพ
- **ข้อจำกัดด้านเนื้อหา:** โมเดลไม่รองรับการวิเคราะห์ภาพทางการแพทย์เฉพาะทาง (เช่น CT Scan / MRI) และไม่รองรับการอ่านข้อความที่หมุนกลับหัวหรือบิดเบี้ยวรุนแรง