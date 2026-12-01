---
title: Structured Outputs ใน OpenAI Responses API
description: วิธีบังคับให้ OpenAI Responses API ส่งผลลัพธ์ในรูปแบบ JSON ตาม schema ที่กำหนด
---

# Structured Outputs

Structured Outputs ช่วยให้โมเดลส่งผลลัพธ์ในรูปแบบ JSON ที่ตรงกับ schema ที่คุณกำหนด

## กำหนด JSON Schema

```python
response = client.responses.create(
    model="gpt-4o-mini",
    input="Extract the name and age from: John is 30 years old",
    text={
        "format": {
            "type": "json_schema",
            "name": "person",
            "schema": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "age": {"type": "integer"}
                },
                "required": ["name", "age"],
                "additionalProperties": False
            }
        }
    }
)

import json
data = json.loads(response.output_text)
print(data)
# {"name": "John", "age": 30}
```

## :material-brain: ใช้ Pydantic Model

```python
from pydantic import BaseModel

class Person(BaseModel):
    name: str
    age: int

response = client.responses.create(
    model="gpt-4o-mini",
    input="Extract the name and age from: John is 30 years old",
    text={
        "format": {
            "type": "json_schema",
            "name": "person",
            "schema": Person.model_json_schema()
        }
    }
)

person = Person.model_validate_json(response.output_text)
print(person)
```

## :material-alert: ข้อควรระวัง

- ต้องระบุ `"additionalProperties": false` ใน schema
- ต้องระบุ `required` สำหรับทุก property
- รองรับ nested objects และ arrays
