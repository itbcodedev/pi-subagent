---
title: OpenAI Responses API Quickstart
description: เริ่มต้นใช้งาน OpenAI Responses API ด้วย Python ในไม่กี่ขั้นตอน
---

# Quickstart

## ข้อกำหนดเบื้องต้น

- มีบัญชี OpenAI
- มี API key ที่ใช้งานได้
- ติดตั้ง Python และ `openai` package

## :material-download: 1. ติดตั้ง OpenAI SDK

```bash
pip install openai
```

## :material-cog: 2. ตั้งค่า API Key

```bash
export OPENAI_API_KEY="your-api-key"
```

หรือใช้ `.env`:

```bash
OPENAI_API_KEY=your-api-key
```

## :material-api: 3. สร้าง Response แรก

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model="gpt-4o-mini",
    input="Explain quantum computing in simple terms"
)

print(response.output_text)
```

## :material-api: 4. ดูโครงสร้าง Response

```python
print(response.id)
print(response.status)
print(response.output_text)
```

## 5. สร้าง Conversation แบบ Stateful

```python
# Response แรก
response1 = client.responses.create(
    model="gpt-4o-mini",
    input="What is the capital of France?"
)

# Response ถัดไป ใช้ previous_response_id
response2 = client.responses.create(
    model="gpt-4o-mini",
    previous_response_id=response1.id,
    input="What is the population there?"
)

print(response2.output_text)
```

## ขั้นตอนถัดไป

- [Text Inputs and Outputs](text-inputs.md)
- [Image Inputs](image-inputs.md)
- [Function Calling](function-calling.md)
