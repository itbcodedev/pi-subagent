---
title: คู่มือการใช้งาน OpenAI Responses API
description: ภาพรวม OpenAI Responses API สำหรับสร้างโมเดล responses แบบ stateful พร้อมรองรับ text image inputs function calling และ built-in tools
---

# OpenAI Responses API

OpenAI Responses API คืออินเทอร์เฟซขั้นสูงสุดสำหรับสร้าง responses จากโมเดล รองรับทั้ง text และ image inputs พร้อมสร้าง text outputs

## :material-star: จุดเด่นหลัก

- **Stateful interactions**: ใช้ output จาก responses ก่อนหน้าเป็น input ของรอบถัดไป
- **Multimodal inputs**: รองรับทั้งข้อความและรูปภาพ
- **Built-in tools**: มีเครื่องมือในตัว เช่น file search, web search, computer use
- **Function calling**: เชื่อมต่อโมเดลกับระบบและข้อมูลภายนอก
- **Extensible**: ขยายความสามารถของโมเดลได้ด้วย custom tools

## หัวข้อที่ครอบคลุม ตาม API

- [Quickstart](quickstart.md)
- [Text Inputs and Outputs](text-inputs.md)
- [Image Inputs](image-inputs.md)
- [Structured Outputs](structured-outputs.md)
- [Function Calling](function-calling.md)
- [Conversation State](conversation-state.md)
- [Extend Models with Tools](tools.md)


## เรียนรู้เพิ่ม

- [Function Calling: Advance](advance-patterns.md)
- [Open SDK](agent-sdk.md)
- [Open SDK Advance](agent-sdk-advance.md)

## :material-code-block-tags: ตัวอย่างพื้นฐาน

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model="gpt-4o-mini",
    input="What is the capital of France?"
)

print(response.output_text)
# Output: Paris
```

## เมื่อใช้ร่วมกับ Pi

Pi สามารถใช้งานโมเดลของ OpenAI ได้ผ่าน `/login` หรือการตั้งค่า `OPENAI_API_KEY` การเข้าใจ Responses API จะช่วยให้คุณ:

- เข้าใจวิธีที่ OpenAI โมเดลประมวลผลข้อมูล
- ออกแบบ prompts และ tools ได้มีประสิทธิภาพมากขึ้น
- ใช้งาน built-in tools เช่น web search หรือ file search ผ่าน Pi ได้อย่างเหมาะสม
