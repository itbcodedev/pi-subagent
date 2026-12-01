---
title: Extend Models with Tools ใน OpenAI Responses API
description: วิธีขยายความสามารถของโมเดลด้วย built-in tools และ custom tools ใน OpenAI Responses API
---

# Extend Models with Tools

OpenAI Responses API รองรับทั้ง built-in tools และ custom tools ผ่าน function calling

## :material-tools: Built-in Tools

### Web Search

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input="What are the latest news about AI?",
    tools=[{"type": "web_search"}]
)

print(response.output_text)
```

### File Search

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input="Find information about our refund policy",
    tools=[{
        "type": "file_search",
        "vector_store_ids": ["vs_xxx"]
    }]
)
```

### Computer Use

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input="Open a browser and search for Pi agent",
    tools=[{"type": "computer_use"}]
)
```

## :material-tools: Custom Tools

นอกจาก built-in tools แล้ว คุณยังสร้าง custom tools ด้วย function calling ได้:

```python
tools = [
    {
        "type": "function",
        "name": "search_database",
        "description": "Search product database",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string"},
                "limit": {"type": "integer", "default": 10}
            },
            "required": ["query"]
        }
    }
]

response = client.responses.create(
    model="gpt-4o-mini",
    input="Find products related to laptops",
    tools=tools
)
```

## :material-tools: เลือก Tools ตาม Use Case

| Use Case | Tool |
|---|---|
| ค้นหาข้อมูลล่าสุดจากเว็บ | `web_search` |
| ค้นหาข้อมูลจากเอกสาร | `file_search` |
| ควบคุมคอมพิวเตอร์ | `computer_use` |
| เชื่อมต่อระบบภายนอก | custom `function` |

## :material-alert: ข้อควรระวัง

- Built-in tools อาจมีค่าใช้จ่ายเพิ่มเติม
- ตรวจสอบการเข้าถึงข้อมูลของ custom tools
- ออกแบบ function descriptions ให้ชัดเจนเพื่อให้โมเดลเลือกใช้ถูกต้อง
