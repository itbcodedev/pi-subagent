:newspaper: **สรุปสั้น ๆ:** ใช้ Pi คู่กับ Git workflow โดยให้ Pi ทำงานบน working directory ที่มี Git repo Pi จะเห็นการเปลี่ยนแปลงไฟล์และสามารถ rollback ไปยัง commit ใดก็ได้ผ่านคำสั่ง Git ทำให้ session memory และ code history ทำงานร่วมกันได้อย่างปลอดภัย

![](./images/pi-git.jpg)

# ใช้งาน Pi ร่วมกับ Git Workflow

Pi ทำงานได้ดีที่สุดเมื่อรันใน Git repository ที่มีการ version control เพราะ:

- คุณสามารถตรวจสอบการเปลี่ยนแปลงที่ Pi ทำก่อนยอมรับ
- สามารถ rollback ไปยัง commit ก่อนหน้าได้
- ใช้ branch แยกงานที่ Pi ทำออกจากโค้ดหลัก
- บันทึก session memory ควบคู่กับ code history

---

## 1. เริ่มต้นใช้งาน Pi กับ Git Repo

```bash
# เข้าไปใน Git repository
cd /path/to/your/repo

# ตรวจสอบสถานะ Git
git status

# เปิด Pi
pi
```

Pi จะใช้ working directory นี้เป็นจุดศูนย์กลาง:
- ค้นหาไฟล์และ context
- โหลด `.pi/` config ถ้ามี
- จัดกลุ่ม session ตาม repo

---

## 2. ตรวจสอบการเปลี่ยนแปลงระหว่างทำงาน

ภายใน Pi ให้ใช้ `!` เพื่อรันคำสั่ง Git:

```text
!git status
```

```text
!git diff
```

หากไม่ต้องการส่ง output ให้ agent:

```text
!!git status
```

---

## 3. สร้าง Branch สำหรับ Pi Session

ควรสร้าง branch ใหม่ทุกครั้งที่ให้ Pi ทำงานสำคัญ:

```bash
git checkout -b pi/refactor-auth
```

หรือให้ Pi สร้างให้:

```text
Create a new branch named pi/feature-x and switch to it
```

Pi จะรัน:

```bash
git checkout -b pi/feature-x
```

### ข้อดีของการแยก Branch

- โค้ดหลัก (main/master) ไม่เสียหาย
- สามารถเปรียบเทียบกับ main ได้
- ง่ายต่อการ rollback
- สามารถให้ Pi ทำงานหลาย branch พร้อมกัน

---

## :material-source-branch: 4. Commit การเปลี่ยนแปลงที่ Pi ทำ

หลังจาก Pi ทำงานเสร็จ ตรวจสอบและ commit:

```bash
git status
git diff

# เลือก commit ทั้งหมด
git add .
git commit -m "feat: refactor auth module"

# หรือ commit เฉพาะไฟล์ที่ต้องการ
git add src/auth.ts
git commit -m "fix: auth middleware"
```

---

## 5. Rollback ไปยัง Commit ID

หากต้องการย้อนกลับไปยัง commit ก่อนหน้า:

### ดูประวัติ Commit

```bash
git log --oneline -10
```

ผลลัพธ์:

```
abc1234 feat: refactor auth module
 def5678 fix: update tests
 9gh0123 chore: initial setup
```

### Rollback แบบ Soft (เก็บการเปลี่ยนแปลงไว้)

```bash
git reset --soft HEAD~1
```

หรือไปยัง commit ID ใดก็ได้:

```bash
git reset --soft abc1234
```

### Rollback แบบ Hard (ลบการเปลี่ยนแปลงทิ้ง)

> ⚠️ ระวัง: ข้อมูลจะหาย!

```bash
git reset --hard abc1234
```

### ใช้ Pi ช่วย Rollback

```text
Rollback the code to commit abc1234 and summarize what will be lost
```

Pi จะรัน:

```bash
git reset --hard abc1234
```

แล้วอธิบายว่ามีอะไรเปลี่ยนแปลงบ้าง

---

## :material-source-branch: 6. ดู Diff ระหว่าง Commit

```bash
# Diff ระหว่าง commit กับปัจจุบัน
git diff abc1234

# Diff ระหว่าง 2 commits
git diff abc1234 def5678

# ดูไฟล์ที่เปลี่ยนระหว่าง commits
git diff --name-only abc1234 def5678
```

ภายใน Pi:

```text
!git diff HEAD~1
```

---

## 7. Stash การเปลี่ยนแปลงชั่วคราว

หากต้องการเปลี่ยน branch แต่ยังไม่อยาก commit:

```bash
git stash
```

กลับมาใช้งาน:

```bash
git stash pop
```

---

## :material-sitemap: 8. ใช้ Pi ร่วมกับ Pull Request Workflow

### ขั้นตอนทั่วไป

```bash
# 1. สร้าง branch ใหม่
git checkout -b pi/feature-name

# 2. เปิด Pi และให้ทำงาน
pi

# 3. ตรวจสอบการเปลี่ยนแปลง
!git diff

# 4. Commit
git add .
git commit -m "feat: feature description"

# 5. Push ขึ้น remote
git push -u origin pi/feature-name

# 6. สร้าง Pull Request บน GitHub/GitLab
```

---

## 9. การทำงานร่วมกับ Pi Session Memory

### แต่ละ Branch = แต่ละ Session แนวคิด

หากคุณให้ Pi ทำงานหลาย branch ควรใช้ session แยกกัน:

```bash
# Branch ที่ 1
git checkout -b pi/feature-a
pi
# ... ทำงาน ...
# จบ session นี้

# Branch ที่ 2
git checkout -b pi/feature-b
pi
# ... ทำงาน ...
# จบ session นี้
```

### กลับมาทำต่อบน Branch เดิม

```bash
git checkout pi/feature-a
pi --continue
```

Pi จะเปิด session ล่าสุดของ working directory นี้ ซึ่งตรงกับ branch `pi/feature-a`

### ใช้ `/fork` เมื่อต้องการลองหลายทางบน branch เดียวกัน

```text
You: Refactor the auth module on this branch
Agent: I found two approaches...
You: /fork
You: Try approach B instead
```

`/fork` สร้าง session ใหม่แต่ยังอยู่บน branch เดิม

---

## :material-database: 10. Rollback Code + Session Memory

หากต้องการ rollback code และเริ่ม session ใหม่:

```bash
# Rollback code
git reset --hard abc1234

# เริ่ม Pi session ใหม่
pi
```

ภายใน Pi:

```text
/new
```

หรือหากต้องการเก็บ session เก่าไว้แต่ rollback code:

```bash
# Rollback code แต่ session ยังคงอยู่
git reset --hard abc1234

# กลับมาทำต่อ session เดิม
pi --continue
```

---

## 11. ตัวอย่างสถานการณ์จริง

### สถานการณ์ 1: Pi ทำงานผิดพลาด ต้อง rollback

```text
You: Refactor auth.ts
[Pi แก้ไขหลายไฟล์]

You: !git diff
[ดูแล้วไม่ถูกใจ]

You: Rollback to the state before this session started
```

Pi จะรัน:

```bash
git reset --hard HEAD
```

หรือถ้าต้องการ commit ก่อนหน้า:

```text
Rollback to commit abc1234
```

### สถานการณ์ 2: แยกงานออกเป็น branch

```text
You: Create a new branch for the Redis caching feature and switch to it
```

Pi จะรัน:

```bash
git checkout -b pi/redis-caching
```

### สถานการณ์ 3: ตรวจสอบ PR ก่อน merge

```text
You: Show me the diff between this branch and main
```

Pi จะรัน:

```bash
git diff main...HEAD
```

### สถานการณ์ 4: ทำงานหลาย branch พร้อมกัน

```bash
# สร้าง branch สำหรับงาน A
git checkout -b pi/refactor-api
pi
# ทำงาน...

# สร้าง branch สำหรับงาน B
git checkout main
git checkout -b pi/update-ui
pi
# ทำงาน...
```

---

## :material-keyboard: 12. คำสั่ง Git ที่ใช้บ่อยกับ Pi

| คำสั่ง | ใช้เมื่อ |
|---|---|
| `git status` | ตรวจสอบไฟล์ที่เปลี่ยน |
| `git diff` | ดูการเปลี่ยนแปลง |
| `git log --oneline` | ดูประวัติ commit |
| `git checkout -b <branch>` | สร้าง branch ใหม่ |
| `git add .` | stage การเปลี่ยนแปลง |
| `git commit -m "msg"` | commit |
| `git reset --soft <id>` | rollback แบบเก็บ changes |
| `git reset --hard <id>` | rollback แบบลบ changes |
| `git stash` | ซ่อน changes ชั่วคราว |
| `git stash pop` | นำ changes กลับมา |
| `git diff <id1> <id2>` | เปรียบเทียบ 2 commits |

---

## 13. Best Practices

1. **สร้าง branch ใหม่ทุกครั้ง** ที่ให้ Pi ทำงานสำคัญ
2. **Commit บ่อย ๆ** อย่างน้อยทุกครั้งที่ Pi ทำงานเสร็จส่วนหนึ่ง
3. **ตรวจสอบ diff ก่อน commit** ด้วย `!git diff`
4. **ตั้งชื่อ session ให้สอดคล้องกับ branch** เช่น `/name redis-caching`
5. **ใช้ `--no-session` สำหรับงานทดลอง** ที่ไม่อยากบันทึก
6. **อย่าให้ Pi ทำงานบน main/master โดยตรง**

---

## :material-book-open: 14. สรุป

การใช้ Pi ร่วมกับ Git workflow ทำให้คุณ:

- ทดลองให้ Pi ทำงานได้อย่างปลอดภัย
- ย้อนกลับไปยัง commit ใดก็ได้
- จัดการหลายงานพร้อมกันด้วย branch
- เชื่อมโยง session memory กับ code history
- ตรวจสอบและควบคุมคุณภาพของโค้ดที่ Pi สร้าง
