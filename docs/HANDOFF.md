# KMCH Screening PoC (PRD) — เอกสารส่งมอบงาน

สถานะ ณ 22 ธันวาคม 2569 · กิ่ง `release/poc-prd` (แตกจาก `fix/UX-UI` commit `cfee778`)

เอกสารนี้สำหรับผู้ที่รับช่วงพัฒนาต่อ โดยเฉพาะผู้ดูแลเซิร์ฟเวอร์ที่จะพัฒนา backend อธิบายว่าระบบคืออะไร ทำอะไร ส่วนใดเสร็จแล้ว ส่วนใดยังต้องทำ และต้องทำอย่างไร

เอกสารประกอบในโฟลเดอร์ `docs/`

| ไฟล์ | เนื้อหา |
| --- | --- |
| `docs/api/openapi.yaml` | สัญญา API ทุก endpoint (แหล่งอ้างอิงหลักของ backend) |
| `docs/db/schema.sql` | โครงสร้างตารางฐานข้อมูล MySQL ที่เสนอ |
| `docs/reference/KMCH_request_form_age_programmes_2569-05-27.jpg` | แบบฟอร์มขอรับบริการตรวจสุขภาพตามช่วงวัยของโรงพยาบาล (ที่มาของรายการตรวจในแพ็กเกจ) |
| `tests/engine.test.ts` | ชุดทดสอบ engine และผลอ้างอิง (snapshot) |

---

## 1. ระบบนี้คืออะไร

ระบบคัดกรองสุขภาพเชิงรุกของโรงพยาบาลพระจอมเกล้าเจ้าคุณทหาร (KMCH) เป็นส่วนหนึ่งของโครงการ Digital Healthcare Platform ประกอบด้วย 2 แอปที่แยกกัน

1. **แอปผู้รับบริการ** เปิดผ่าน LINE ของโรงพยาบาล (LIFF)
   - ผู้รับบริการตอบแบบคัดกรองสุขภาพ (องค์รวม หรือเฉพาะเรื่อง)
   - ระบบประเมินผลรายด้านและจัดทำแผนดูแลสุขภาพเป็นภาษาที่เข้าใจง่าย
   - แนะนำบริการและแพ็กเกจตรวจสุขภาพของโรงพยาบาล
   - กดจองแพ็กเกจแล้วระบบส่งรหัสแพ็กเกจต่อไปยังระบบนัดหมาย
   - ดูประวัติการคัดกรองย้อนหลัง และทำแบบคัดกรองที่ค้างไว้ต่อได้
2. **แอปสำหรับเจ้าหน้าที่ (admin)** ต้องเข้าสู่ระบบ
   - Dashboard ตัวเลขเบื้องต้น
   - รายงาน red flag แยกตามกลุ่ม พร้อมปลายทางส่งต่อ
   - ดูผลคัดกรองรายบุคคล (ระดับ รหัสกฎ รหัสบริการ)
   - ส่งออกข้อมูลเป็น CSV หรือ XLSX

**หลักการสำคัญ**

- **ผลคัดกรองคำนวณที่ backend เท่านั้น** หน้าเว็บส่งคำตอบไป backend คำนวณด้วย engine ในโฟลเดอร์ `src/engine` แล้วบันทึกคำตอบ ผลลัพธ์ และ `rule_version` ไว้ด้วยกัน ผลของการคัดกรองครั้งเก่าไม่ถูกคำนวณใหม่ (IOC G3)
- **ข้อความถึงผู้รับบริการเป็นแบบเชิญชวนให้มารับบริการ** เช่น "ควรตรวจวัดซ้ำทุก 1 เดือน", "ควรคัดกรองตามรอบ เพื่อติดตามผลสุขภาพของท่าน" ระบบไม่ใช้ข้อความว่าเจ้าหน้าที่จะติดต่อกลับ เพราะเป้าหมายคือเชิญผู้รับบริการเข้ามารับบริการ ไม่ใช่ติดตามการทำงานของเจ้าหน้าที่
- **Red flag บันทึกไว้ที่ backend** เพื่อส่งต่อการดูแลและใช้วิเคราะห์ เจ้าหน้าที่ไม่ต้องเฝ้าหน้าจอและไม่มีขั้นตอนกดรับทราบ
- **ราคามีช่องข้อมูลในระบบแต่ยังไม่แสดง** จนกว่าโรงพยาบาลยืนยัน (`VITE_SHOW_PRICES`)
- **ไม่มีข้อมูลจำลองใน build ที่ใช้งานจริง** ข้อมูลตัวอย่างและ API จำลองใช้ได้เฉพาะตอนพัฒนาบนเครื่อง

---

## 2. ภาพรวมสถาปัตยกรรม

```
 ผู้รับบริการ (LINE)                 เจ้าหน้าที่ (เบราว์เซอร์)
        │                                     │
        ▼                                     ▼
 แอปผู้รับบริการ  /                    แอป admin  /admin/
 (React, LIFF)                          (React)
        │  Bearer: LINE ID token              │  Bearer: admin token
        └──────────────┬──────────────────────┘
                       ▼
          Screening API  (ต้องพัฒนา — ยังไม่มี)
          · ตรวจ token · เรียก engine คำนวณผล
          · บันทึกผล / flag / draft / handoff
                       │
        ┌──────────────┼───────────────────────┐
        ▼              ▼                        ▼
   MySQL (DW)    ระบบนัดหมาย (ทีมอื่น)      LINE Platform
                 อ่าน handoff ผ่าน           (ตรวจ ID token)
                 เครือข่ายภายใน
```

- ทั้งสองแอปและระบบนัดหมายอยู่บนเซิร์ฟเวอร์เดียวกัน (ศูนย์คอมพิวเตอร์ของสถาบัน) และใช้รหัสแพ็กเกจชุดเดียวกัน
- หน้าเว็บทั้งสองไม่เชื่อมฐานข้อมูลหรือระบบนัดหมายโดยตรง ทุกคำขอผ่าน Screening API

---

## 3. โครงสร้างโค้ด

```
index.html                 จุดเริ่มแอปผู้รับบริการ (/)
admin/index.html           จุดเริ่มแอป admin (/admin/)
src/
  engine/                  ★ engine ที่ backend ใช้คำนวณผล (TypeScript ล้วน ไม่ใช้ React)
    index.ts               scoreScreening(), RULE_VERSION, FORM_VERSION, toCamel/toSnake
    redFlags.ts            ความหมายของ red flag สำหรับเจ้าหน้าที่ (กลุ่ม สิ่งที่พบ แนวทาง)
  utils/carePlanEngine.ts  กฎการคัดกรอง C1–C10 (เรียกผ่าน engine)
  api/                     API client ของทั้งสองแอป
    client.ts              ส่งคำขอ แปลง snake_case ↔ camelCase จัดการ error
    patient.ts / admin.ts  ฟังก์ชันเรียกแต่ละ endpoint
    types.ts               รูปแบบข้อมูล (ตรงกับ openapi.yaml)
    mapping.ts             แปลงคำตอบเป็นคำขอ POST /screenings
  line/                    LIFF: เข้าสู่ระบบ LINE, ID token, หน้า "กรุณาเปิดผ่าน LINE"
  admin/                   แอป admin (หน้า login, dashboard, red flag, ผลรายบุคคล)
  pages/ components/       หน้าจอแอปผู้รับบริการ
  data/                    ตารางกฎ รายการบริการ แพ็กเกจ (carePackages.ts) ชีตบริการ KMCH
  dev/                     ★ ใช้เฉพาะตอนพัฒนา: fixtures.ts (ผู้ป่วยตัวอย่าง 32 ราย) และ mockApi.ts
  config.ts                ค่าตั้งค่าทั้งหมดจาก VITE_* env
tests/engine.test.ts       ชุดทดสอบ engine (npm test)
docs/                      เอกสารส่งมอบ API ฐานข้อมูล ภาพอ้างอิง
```

คำสั่งที่ใช้

| คำสั่ง | ใช้ทำอะไร |
| --- | --- |
| `npm install` | ติดตั้ง dependency |
| `npm run dev:mock` | รันทั้งสองแอปบนเครื่องด้วย API จำลอง (ไม่ต้องมี backend หรือ LINE) |
| `npm run dev` | รันบนเครื่องโดยเรียก API จริงตาม `.env.development.local` |
| `npm test` | ทดสอบ engine |
| `npm run build` | build ทั้งสองแอปไปที่ `dist/` (ตรวจ TypeScript ก่อน) |
| `npm run build:engine` | รวม engine เป็นไฟล์เดียว `dist-engine/screening-engine.js` สำหรับ backend Node.js |

ทดลองใช้บนเครื่อง: `npm run dev:mock` แล้วเปิด

- แอปผู้รับบริการ http://localhost:5173/ (ใช้บัญชีทดสอบ `U-dev-0001`)
- แอป admin http://localhost:5173/admin/ (กรอกชื่อผู้ใช้และรหัสผ่านอะไรก็ได้ มีข้อมูลตัวอย่างจากผู้ป่วย 32 ราย)
- ข้อมูลจำลองเก็บใน localStorage ของเบราว์เซอร์ คีย์ `kmch.dev.mockdb` ลบคีย์นี้เพื่อเริ่มใหม่

---

## 4. สิ่งที่ทำเสร็จแล้ว (frontend และ engine)

### 4.1 แยกแอป admin และนำข้อมูลจำลองออก

| เดิม (`fix/UX-UI`) | ปัจจุบัน (`release/poc-prd`) |
| --- | --- |
| เมนู "สำหรับเจ้าหน้าที่" และหน้า `/staff` ในแอปผู้รับบริการ | ย้ายเป็นแอป admin แยกที่ `/admin/` ต้องเข้าสู่ระบบ |
| แท็บ "สำหรับเจ้าหน้าที่" ในหน้าผล | ย้ายไปหน้า "ผลคัดกรองรายบุคคล" ในแอป admin (`StaffPlanView`) |
| คิว red flag จากผู้ป่วยตัวอย่าง + ปุ่มรับทราบ | รายงาน red flag จาก API แยกกลุ่ม ไม่มีปุ่มรับทราบ |
| ผู้ป่วยตัวอย่าง 32 รายและปุ่ม "โหลดตัวอย่าง" | ย้ายไป `src/dev/fixtures.ts` ใช้ในชุดทดสอบและ API จำลองเท่านั้น |
| `useData.ts` จำลองเวลาเครือข่าย | API client จริง (`src/api`) |
| คำนวณผลบนเบราว์เซอร์แล้วเก็บใน localStorage | ส่งคำตอบไป `POST /screenings` แสดงผลที่ API ส่งกลับ |
| ประวัติและแบบที่ทำค้างใน localStorage | `GET /me/screenings`, `GET/PUT/DELETE /me/screening-draft` |
| LINE id ตัวอย่าง `U-mock-0001` | LIFF login และส่ง LINE ID token ทุกคำขอ |
| ปุ่มจองที่เปลี่ยนเป็น "จองแล้ว" โดยไม่ได้จองจริง | หน้า `/booking` เรียก `POST /booking-handoffs` แล้วเปิดระบบนัดหมาย |
| ลิงก์ LINE OA ฝังในโค้ด | ค่าเริ่มต้น `@111rtynx` (ตามแผ่นพับของโรงพยาบาล) เปลี่ยนได้ที่ `VITE_LINE_OA_URL` |
| ชื่อ "ผู้รับบริการ" ทุกคน | ชื่อจาก LINE profile |
| หน้า gallery และหน้ารอผล | ลบออก |

ตรวจแล้วว่าไฟล์ใน `dist/` ไม่มีข้อมูลจำลองหลุดไป (ค้นคำ `PATIENT_PRESETS`, `U-mock`, `kmch.dev.mockdb`, `dev-token` แล้วไม่พบ)

### 4.2 ฟิลด์และการเก็บข้อมูล

- ช่องทางการมารับบริการถามว่า "ท่านมารับบริการตรวจสุขภาพครั้งนี้ผ่านช่องทางใด" ตัวเลือกคือ "มาด้วยตนเอง" และ "มาตามสัญญาของนายจ้างหรือหน่วยงานคู่สัญญา" ถ้าเลือกแบบหลัง ต้องกรอก "ชื่อบริษัทหรือหน่วยงาน" จึงจะไปต่อได้
  - API ส่งเป็น `arrival_route` = `self` / `employer` และ `employer_name`
  - ในคำตอบยังเก็บ `through_contract` (`yes` = ผ่านนายจ้าง) เพราะกฎของ engine ใช้ฟิลด์นี้
- `person_type` มี 3 ค่า `student` / `staff` / `general` โดย `general` รวมผู้มาตามสัญญาหน่วยงาน
- คำขอ `POST /screenings` มี `form_version`, `pathway`, `targeted_module`, `person_type`, `arrival_route`, `employer_name` และ `answers` (คำตอบทุกข้อ เป็น snake_case)
- ข้อที่ไม่ได้ตอบส่งเป็น `null` ค่าตัวเลือกส่งเป็นรหัสภาษาอังกฤษ
- รายละเอียดฟิลด์อยู่ในหัวข้อ 7

### 4.3 บริการที่จองได้ (5 บริการของโรงพยาบาล)

| รหัส | ชื่อ | ราคา (ยังไม่แสดง) | รายการ | ที่มา | รูปแผ่นพับ |
| --- | --- | --- | --- | --- | --- |
| `PKG-U30` | อายุน้อยกว่า 30 ปี | 800 | 11 | แผ่นพับโรงพยาบาล | ✓ `kmch-checkup-under-30.jpg` |
| `PKG-2039` | อายุ 30–39 ปี (ตามแผ่นพับ) | 1,250 | 11 | แบบฟอร์ม 27/5/2569 + แผ่นพับ | ✓ `kmch-checkup-30-39.jpg` |
| `PKG-4049` | อายุ 40–49 ปี | 2,500 | 14 | แบบฟอร์ม 27/5/2569 | ✓ `kmch-checkup-40-49.jpg` |
| `PKG-50UP` | อายุ 50 ปีขึ้นไป | 3,500 | 17 | แบบฟอร์ม 27/5/2569 | ✗ โรงพยาบาลยังไม่มีแผ่นพับ (แสดงรายการตรวจแทน) |
| `CERT-5` | ตรวจสุขภาพออกใบรับรองแพทย์ 5 โรค | 200 (รวมค่าบริการทางการแพทย์) | 7 | แผ่นพับโรงพยาบาล | ✓ `kmch-cert-5-diseases.jpg`, `kmch-cert-5-diseases-2.jpg` (วันเวลาให้บริการ) |

แพ็กอายุน้อยกว่า 30 / 30–39 / 40–49 ปีแนบรูป "รายการตรวจเพิ่มเติมนอกเหนือจากโปรแกรม" (`kmch-extra-tests.jpg`) ด้วย ทุกรูปกดเปิดเป็น popup ซูม ลาก บันทึก และแชร์ได้

- **ระบบแนะนำตามอายุ** คือ น้อยกว่า 30 ปี → `PKG-U30`, 30–39 → `PKG-2039`, 40–49 → `PKG-4049`, 50 ขึ้นไป → `PKG-50UP`
- **ใบรับรองแพทย์ 5 โรค** แนะนำช่วงอายุ 15–24 ปี (ทำใบขับขี่ สมัครเรียน สมัครงาน) และทุกคนกดจองได้จากหัวข้อ "บริการอื่นของโรงพยาบาลที่จองได้"
- **เลือกแพ็กเกจต่างช่วงอายุได้** เพราะโรงพยาบาลรับบริการข้ามช่วงอายุ หน้าผลมีหัวข้อ "บริการอื่นของโรงพยาบาลที่จองได้" ให้กดจองได้ทุกบริการ
  - ถ้าผู้รับบริการอยู่นอกช่วงอายุของแพ็กเกจ จะมีข้อความว่า "บางรายการอาจไม่จำเป็นสำหรับช่วงอายุของท่าน"
- **ลำดับรายการตรวจ** เรียงตามแบบฟอร์ม และระบุว่าอัลตราซาวด์ช่องท้องส่วนบนต้องนัดวันตรวจกับแผนกรังสีวิทยา
- **แพ็กเกจอื่น** (ทีมออกแบบ เช่น `PKG-NCD`, `OCC-*`) แสดงเป็น "ยังไม่เปิดให้บริการ" และจองไม่ได้

### 4.4 ข้อความถึงผู้รับบริการ

ข้อความที่อ้างถึงการติดต่อจากเจ้าหน้าที่ถูกเปลี่ยนเป็นแบบเชิญชวนทั้งหมด เช่น

| เดิม | ปัจจุบัน |
| --- | --- |
| กรุณารอพบเจ้าหน้าที่ก่อนกลับ | ผลของท่านควรได้รับการตรวจประเมินเพิ่มเติมโดยเร็ว เพื่อดูแลสุขภาพอย่างเหมาะสม |
| เจ้าหน้าที่ได้ประสานทีมดูแลต่อเนื่องแล้ววันนี้ | ควรเข้ารับการประเมินกับทีมดูแลต่อเนื่องโดยเร็ว |
| ทีมดูแลต่อเนื่องจะติดต่อกลับ | ควรเข้ารับคำปรึกษากับทีมดูแลต่อเนื่อง เพื่อวางแผนการดูแลที่บ้าน |
| ทีมดูแลต่อเนื่องติดตามทุกเดือน | ควรเข้ารับการติดตามกับทีมดูแลต่อเนื่องทุก 1 เดือน |
| ได้ส่งต่อพบแพทย์แล้ววันนี้ | ควรพบแพทย์โดยเร็วเพื่อตรวจประเมินภาวะแทรกซ้อน |
| ช่วงเวลา "วันนี้ (ก่อนกลับ)" | "โดยเร็วที่สุด" |

นอกจากนี้หน้าผลทุกหน้ามีแถบ "ควรคัดกรองตามรอบ เพื่อติดตามผลสุขภาพของท่าน · ครั้งถัดไปภายใน …"

### 4.5 Red flag

| รหัส | กลุ่ม | สิ่งที่พบ (เจ้าหน้าที่อ่าน) | แนวทางที่แนะนำ | ปลายทางเริ่มต้น |
| --- | --- | --- | --- | --- |
| `CR-C2-5a` | โรคเรื้อรัง (`chronic`) | ผู้ป่วยเบาหวานหรือความดันโลหิตสูงมีภาวะแทรกซ้อนเกิดขึ้นใหม่ หรือไม่ได้ติดตามการรักษากับแพทย์เกิน 6 เดือน | ส่งต่อคลินิกโรคเรื้อรัง เพื่อนัดประเมินภาวะแทรกซ้อนและติดตามการรักษา | คลินิกโรคเรื้อรัง |
| `CR-C3-2` | ภาวะพึ่งพิง (`dependency`) | ช่วยเหลือตนเองไม่ได้ (ติดเตียง) และไม่มีผู้ดูแลประจำ หรือมีผู้ดูแลเพียงบางเวลา | ส่งต่อทีมดูแลต่อเนื่องที่บ้าน เพื่อประเมินความต้องการผู้ดูแลและวางแผนการดูแล | ทีมดูแลต่อเนื่องที่บ้าน |

- ข้อความอยู่ที่ `src/engine/redFlags.ts`
- ปลายทางจริงกำหนดในตาราง `flag_routes` ที่ backend แก้ได้โดยไม่ต้องแก้โค้ด
- แอป admin แสดงปลายทางตามที่ backend ส่งมา

### 4.6 แอป admin

| หน้า | สิ่งที่แสดง | ส่งออก |
| --- | --- | --- |
| Dashboard | จำนวนการคัดกรอง (รวม/รายวัน), ประเภทผู้รับบริการ, ช่องทางการมา, นายจ้างที่ส่งมามากที่สุด, ผลรายด้าน (ปกติ/ควรติดตาม/ควรได้รับบริการ), red flag ตามกลุ่มและปลายทาง, แพ็กเกจ แนะนำ → กดจอง → จองสำเร็จ | `summary` |
| รายงาน red flag | แท็บตามกลุ่ม, ตาราง วันที่ เลขคัดกรอง อายุ/เพศ กลุ่ม สิ่งที่พบ แนวทาง ปลายทาง | `flags` |
| ค้นหาผลคัดกรอง | ค้นด้วย `screening_id` แสดง flag และมุมมองเจ้าหน้าที่ (ระดับ C1–C10 รหัสกฎ รหัสบริการ ค่าที่แจ้งเอง) | – |

- ทุกหน้ามีตัวเลือกช่วงวันที่ และปุ่มส่งออก (CSV หรือ XLSX)
- ไฟล์ส่งออกไม่มีชื่อหรือข้อมูลระบุตัวบุคคล

### 4.7 การทดสอบที่ทำแล้ว

- `npm run build` ผ่าน (TypeScript ไม่มี error)
- `npm test`: engine คำนวณผู้ป่วยตัวอย่างทั้ง 32 รายได้ แปลง snake_case ไปกลับได้ครบ แนะนำแพ็กเกจตามช่วงอายุถูกต้อง และมี snapshot ผลอ้างอิง
- ทดสอบบนเบราว์เซอร์ด้วย API จำลอง:
  - แอปผู้รับบริการ: ส่งแบบคัดกรอง, ประวัติ, หน้าผล, หน้าแพ็กเกจ, หน้าจอง (สำเร็จ/ไม่สำเร็จ)
  - แอป admin: login, dashboard, รายงาน red flag, ส่งออก CSV, ผลรายบุคคล
- `dist-engine/screening-engine.js` รันใน Node.js ธรรมดาได้

---

## 5. สิ่งที่ต้องทำต่อ

เรียงตามลำดับที่ควรทำ

| # | งาน | ผู้รับผิดชอบ | รายละเอียด |
| --- | --- | --- | --- |
| 1 | เลือกภาษา backend และสร้างโปรเจกต์ Screening API | ผู้ดูแลเซิร์ฟเวอร์ | หัวข้อ 6.1 |
| 2 | สร้างตารางฐานข้อมูล | ผู้ดูแลเซิร์ฟเวอร์ | `docs/db/schema.sql` |
| 3 | ตรวจ LINE ID token | ผู้ดูแลเซิร์ฟเวอร์ | หัวข้อ 6.2 |
| 4 | `POST /screenings` คำนวณและบันทึก | ผู้ดูแลเซิร์ฟเวอร์ | หัวข้อ 6.3 |
| 5 | `/me/screenings`, `/me/screening-draft` | ผู้ดูแลเซิร์ฟเวอร์ | หัวข้อ 6.4 |
| 6 | Booking handoff และ endpoint ภายในสำหรับระบบนัดหมาย | ผู้ดูแลเซิร์ฟเวอร์ + ทีมระบบนัดหมาย | หัวข้อ 6.5 |
| 7 | บัญชีเจ้าหน้าที่และ `/admin/*` รวม export | ผู้ดูแลเซิร์ฟเวอร์ | หัวข้อ 6.6 |
| 8 | ตั้งค่า LINE (LIFF, LINE OA) | ผู้ดูแลระบบ LINE | หัวข้อ 6.7 |
| 9 | Build และ deploy ทั้งสองแอปบน Nginx | ผู้ดูแลเซิร์ฟเวอร์ | หัวข้อ 6.8 |
| 10 | ETL เข้าคลังข้อมูล | ทีม DW | หัวข้อ 7 |
| 11 | ทดสอบร่วมบน LINE จริง | ทุกทีม | หัวข้อ 8 |
| 12 | ประเด็นที่รอโรงพยาบาลยืนยัน | ทีมเรา | หัวข้อ 9 |

---

## 6. วิธีทำแต่ละส่วน

### 6.1 เลือกภาษา backend

| ทางเลือก | ข้อดี | สิ่งที่ต้องทำเพิ่ม |
| --- | --- | --- |
| **Node.js / TypeScript (แนะนำ)** | ใช้ engine ชุดเดียวกับหน้าเว็บได้ทันที ผลตรงกันแน่นอน | `npm run build:engine` แล้ว import `dist-engine/screening-engine.js` หรือ import `src/engine/index.ts` โดยตรงผ่าน tsx |
| Go (เหมือน backend LINE Mini App) | stack เดียวกับระบบอื่น | วิธี A: เรียก engine ผ่าน Node subprocess หรือ service เล็ก ๆ บนเครื่องเดียวกัน · วิธี B: เขียน engine ใหม่ใน Go และต้องให้ผลตรงกับ `tests/__snapshots__/engine.test.ts.snap` ทุกราย |

เมื่อแก้กฎการคัดกรอง ให้เพิ่มค่า `RULE_VERSION` ใน `src/engine/index.ts` ทุกครั้ง

ตัวอย่างการใช้ engine ใน Node.js

```js
import { scoreScreening, toCamel, toSnake } from './screening-engine.js';

// body = JSON ที่หน้าเว็บส่งมา (snake_case)
const req = toCamel(body);
const out = scoreScreening({
  pathway: req.pathway,
  targetedModule: req.targetedModule,
  answers: req.answers,
});
// out.ruleVersion, out.carePlan, out.flags[], out.recommendedPackageCodes[], out.domainResults[]
// ตอบกลับด้วย toSnake(record)
```

### 6.2 ตรวจ LINE ID token (ทุก endpoint ของผู้รับบริการ)

1. อ่าน `Authorization: Bearer <id_token>`
2. ส่งไปตรวจ: `POST https://api.line.me/oauth2/v2.1/verify` แบบ form `id_token=<token>&client_id=<LINE Login channel id>`
3. ถ้าผ่าน ใช้ค่า `sub` เป็น `line_user_id` ไม่รับ user id จาก body
4. ถ้าไม่ผ่านหรือหมดอายุ ตอบ `401` รูปแบบ `{ "error": { "code": "unauthorized", "message": "..." } }`
5. cache ผลตรวจตาม token ได้จนถึงเวลา `exp` เพื่อลดการเรียก LINE

### 6.3 `POST /screenings`

1. ตรวจ body ตาม schema `SubmitScreeningRequest` ไม่ผ่านตอบ `400 invalid_body`
2. ถ้า `arrival_route = employer` ต้องมี `employer_name`
3. เรียก `scoreScreening()`
4. ใน transaction เดียว:
   - insert `screenings` (เก็บ `answers_json`, `care_plan_json`, `rule_version` และคอลัมน์สำเนาสำหรับรายงาน)
   - insert `screening_domain_results` จาก `out.domainResults`
   - insert `screening_packages` จาก `out.recommendedPackageCodes`
   - insert `screening_flags` จาก `out.flags` (เติม `routed_to` จาก `flag_routes` และ `rule_version`)
   - delete `screening_drafts` ของผู้ใช้
5. ตอบ `201` เป็น `ScreeningRecord` (snake_case) หน้าเว็บแสดงผลจากค่านี้ทันที
6. `screening_id` ควรเป็นค่าสุ่มที่เดาไม่ได้ (UUID หรือ ULID)

### 6.4 ประวัติและแบบคัดกรองที่ทำค้าง

- `GET /me/screenings` คืนทุกรายการของผู้ใช้ (หน้าเว็บเรียงใหม่ไปเก่าเอง)
- `GET /me/screenings/{id}` ต้องตรวจว่าเป็นของผู้ใช้ ไม่ใช่ตอบ `404`
- `PUT /me/screening-draft` หน้าเว็บเรียกประมาณ 1.5 วินาทีหลังการเปลี่ยนแปลงล่าสุด ให้ upsert ตาม `line_user_id`
- `GET` ไม่มี draft ตอบ `204` · `DELETE` ตอบ `204` เสมอ

### 6.5 ส่งข้อมูลแพ็กเกจเข้าสู่ระบบนัดหมาย

ลำดับการทำงาน

1. ผู้รับบริการกด "จองคิวแพ็กเกจนี้" หน้าเว็บไปหน้า `/booking` แล้วเรียก `POST /booking-handoffs` โดยส่ง `{ screening_id, package_code, recommended_codes, price_thb }`
2. Backend ตรวจว่า:
   - `package_code` อยู่ใน `PKG-U30`, `PKG-2039`, `PKG-4049`, `PKG-50UP`, `CERT-5` ไม่ใช่ตอบ `422 package_not_bookable`
   - `screening_id` เป็นของผู้ใช้
3. สร้าง token สุ่ม (อย่างน้อย 32 byte) เก็บเฉพาะ hash SHA-256 ใน `booking_handoffs` อายุ 15 นาที
4. ตอบ `redirect_url = BOOKING_SYSTEM_URL + "?handoff=" + token` หน้าเว็บเปิดหน้านี้ภายใน LINE
5. ระบบนัดหมายเรียก `GET /internal/booking-handoffs/{token}` ผ่านเครือข่ายภายใน ได้ `package_code`, `screening_id`, `line_user_id`, `person_type`, `arrival_route`, `employer_name`, `price_thb`
   - การอ่านครั้งแรกเปลี่ยนสถานะเป็น `opened`
   - การอ่านซ้ำหรือ token หมดอายุตอบ `410`
6. เมื่อจองสำเร็จหรือยกเลิก ระบบนัดหมายเรียก `POST /internal/booking-handoffs/{handoff_id}/status` ตัวเลข "จองสำเร็จ" ใน dashboard มาจากค่านี้

หมายเหตุ

- ถ้าทีมระบบนัดหมายต้องการอ่านตาราง `booking_handoffs` โดยตรงแทนการเรียก API ก็ทำได้ ให้ตกลงชื่อตารางและฟิลด์ร่วมกัน
- ถ้า schema ของทั้งสองระบบต่างกัน ให้ทำตารางเทียบฟิลด์ก่อน
- ป้องกัน `/internal/*` ด้วยการจำกัด IP ภายใน หรือ header secret ร่วม

### 6.6 แอป admin

**การเข้าสู่ระบบ**

- `POST /admin/auth/login` ตอบ `access_token` และ `expires_at` (แนะนำไม่เกิน 8 ชั่วโมง)
- แหล่งบัญชีให้ผู้ดูแลเซิร์ฟเวอร์ตัดสินใจ (แนะนำใช้บัญชี Web Portal เดิม)
- เก็บรหัสผ่านแบบ hash (bcrypt หรือ argon2) และจำกัดจำนวนครั้งที่ลองผิด

**Dashboard** (ช่วงวันที่ใช้เวลาไทย นับตาม `submitted_at`)

| ค่า | ที่มา |
| --- | --- |
| `total_screenings`, `screenings_by_day` | `COUNT` / `GROUP BY DATE(submitted_at)` จาก `screenings` |
| `by_person_type`, `by_arrival_route`, `top_employers` (5 อันดับ) | คอลัมน์ใน `screenings` |
| `domain_results` | `screening_domain_results` นับ tone `good`=ปกติ, `watch`=ควรติดตาม, `act`=ควรได้รับบริการ (ไม่นับ `overall` และ `info`) |
| `flags_by_group`, `flags_by_route` | `screening_flags` (`routed_to` ว่างแสดงว่า "ยังไม่กำหนด") |
| `packages` | `recommended` จาก `screening_packages`, `handoffs` จาก `booking_handoffs`, `booked` = handoff สถานะ `booked` |

ตัวอย่างการคำนวณทั้งหมดอยู่ใน `src/dev/mockApi.ts` (ฟังก์ชัน `dashboard`, `flagRows`, `exportFile`) ใช้เป็นต้นแบบได้

**การส่งออกข้อมูล**

- `GET /admin/exports/{summary|flags}?from&to&format=csv|xlsx`
- CSV ต้องขึ้นต้นด้วย BOM (`\uFEFF`) เพื่อให้ Excel แสดงภาษาไทยถูกต้อง
- XLSX ใช้ไลบรารี เช่น exceljs (Node) หรือ excelize (Go)
- ส่ง `Content-Disposition: attachment; filename="..."`
- คอลัมน์ตาม `openapi.yaml`
- บันทึกการส่งออกทุกครั้งใน `admin_audit_log`

### 6.7 ตั้งค่า LINE

1. LINE Developers → LINE Login channel ของโรงพยาบาล → สร้าง LIFF app
   - Endpoint URL = URL ของแอปผู้รับบริการ (https)
   - Size = Full
   - Scope = `openid`, `profile` (จำเป็นสำหรับ ID token)
2. นำ LIFF ID ไปใส่ `VITE_LIFF_ID` และนำ channel id ไปใส่ backend สำหรับตรวจ token
3. Rich menu ของ LINE OA ลิงก์ไป `https://liff.line.me/<LIFF ID>`
4. ลิงก์ LINE OA (เช่น `https://line.me/R/ti/p/@xxxx`) ใส่ `VITE_LINE_OA_URL` สำหรับปุ่ม "สอบถามผ่าน LINE"

### 6.8 Build และ deploy

1. สร้างไฟล์ `.env.production.local` บนเครื่องที่ build (ดู `.env.example`) แล้วรัน `npm ci && npm run build`
2. `dist/` มีทั้งสองแอป: `dist/index.html` (ผู้รับบริการ) และ `dist/admin/index.html` (admin)
3. ตัวอย่าง Nginx

```nginx
server {
  listen 443 ssl;
  server_name SERVER;
  root /var/www/kmch-screening/dist;

  # ไฟล์ที่มี hash ในชื่อ cache ได้นาน
  location /assets/ { expires 30d; add_header Cache-Control "public, immutable"; }

  # แอป admin (React Router basename /admin) — แนะนำจำกัด IP เครือข่ายโรงพยาบาล
  location /admin/ { try_files $uri /admin/index.html; }

  # แอปผู้รับบริการ
  location / { try_files $uri /index.html; add_header Cache-Control "no-cache"; }

  # Screening API
  location /screening-api/ { proxy_pass http://127.0.0.1:PORT/; }
}
```

ถ้าต้องการให้แอป admin อยู่คนละโดเมน ให้ deploy `dist/admin/` แยก แต่ต้องคงไฟล์ `assets/` ที่ใช้ร่วมกันไว้ด้วย หรือแก้ `base` ใน Vite

---

## 7. ข้อมูลที่ส่งเข้าคลังข้อมูล (DW)

คำตอบทั้งหมดอยู่ใน `answers_json` (คีย์ snake_case) ฟิลด์หลักที่ควร map

| กลุ่ม | ฟิลด์ใน `answers` | หมายเหตุ |
| --- | --- | --- |
| ทั่วไป | `age_years`, `sex`, `pregnant`, `person_type`, `coverage_schemes[]`, `through_contract`, `employer_name`, `postal_code`, `geo_id`, `occupation` | `person_type`: student / staff / general |
| โรคประจำตัว | `chronic_conditions[]`, `chronic_other_text`, `on_dm_ht_med`, `dm_ht_followup_6m`, `complications[]`, `family_history[]`, `family_history_other`, `family_hx_dm` | `family_hx_dm` ได้จาก `family_history` |
| วัด | `weight_kg`, `height_cm`, `waist_cm`, `last_sbp`, `last_dbp`, `last_hr`, `last_fbs`, `last_hba_1c_percent`, `measurement_source` | รอบเอวเก็บเป็นเซนติเมตร (ผู้ใช้กรอกเป็นนิ้ว) · น้ำตาลไม่ถามผู้ใช้ ใช้ค่าจากจุดตรวจหรือ MedHIS |
| พฤติกรรม | `smoking`, `smoking_products[]`, `tobacco_types[]`, `quit_ready`, `audit_c[]`, `audit_full[]` | AUDIT-C ถาม 2 ข้อ ข้อที่ 3 เป็น `null` |
| สุขภาพจิต | `st_5[]` | ST-5 แทน 2Q/9Q/8Q |
| กิจวัตรและความจำ | `adl_gate_answer`, `barthel_items[]`, `memory_gate_answer`, `ad_8_self[]` | ถามเฉพาะผู้ที่แจ้งความเสี่ยง |
| ผู้ดูแล | `help_when_sick`, `selfcare_tasks[]`, `selfcare_ability`, `elder_in_care`, `elders_in_care[]`, `children_in_care[]` | ผู้สูงอายุในความดูแลเก็บเฉพาะอายุ |
| งาน | `work_gate_answer`, `occ_hazards[]`, `occ_work_setting`, `occ_industries[]`, `occ_chemicals[]`, `occ_physical[]`, `occ_risk_level_employer` | |
| วัคซีน | `vaccine_history[]` (`key`, `status`), `vaccine_affecting_conditions[]` | |
| ผล | ตาราง `screenings.plan_time_window`, `screening_domain_results`, `screening_flags`, `screening_packages` | |

รายชื่อฟิลด์ครบอยู่ใน `src/types/screening.ts` (`ScreeningFormData`) ส่วนที่ต่างจาก IOC v1.3.1 สรุปไว้ในแผนพัฒนา หัวข้อ 6

---

## 8. รายการทดสอบร่วมก่อนใช้งานจริง

- [ ] เปิดจาก rich menu ใน LINE แล้วเห็นชื่อจาก LINE profile
- [ ] เปิดลิงก์ในเบราว์เซอร์ทั่วไปแล้วเข้า LINE login หรือเห็นหน้า "กรุณาเปิดผ่าน LINE"
- [ ] ทำแบบคัดกรองครึ่งทาง ปิด LINE แล้วเปิดใหม่ เห็นปุ่ม "ทำต่อ" (ทดสอบข้ามเครื่องด้วย)
- [ ] ส่งแบบคัดกรองแล้ว ผลที่แสดงตรงกับ `care_plan_json` ในฐานข้อมูล และ `rule_version` ถูกต้อง
- [ ] ผู้ป่วยตัวอย่างที่มี red flag (`dev/fixtures.ts`) ส่งแล้วเห็นในรายงาน red flag พร้อมปลายทาง
- [ ] กดจองแพ็กเกจแต่ละรหัส ระบบนัดหมายได้รหัสถูกต้อง อ่าน token ซ้ำได้ `410`
- [ ] ปิด backend ระหว่างกดจอง เห็นหน้า "เปิดระบบนัดหมายไม่สำเร็จ" และปุ่มลองใหม่
- [ ] Dashboard และไฟล์ส่งออกนับตรงกับฐานข้อมูล เปิด CSV ใน Excel ภาษาไทยไม่เพี้ยน
- [ ] ผู้ใช้ LINE คนหนึ่งดูผลของอีกคนไม่ได้ (`/me/screenings/{id}` ของคนอื่นได้ `404`)
- [ ] แอป admin เข้าไม่ได้ถ้าไม่ login และ token หมดอายุแล้วกลับหน้า login

---

## 9. ประเด็นที่ยังรอข้อมูลหรือการยืนยัน

| ประเด็น | สถานะ | ผลกับระบบ |
| --- | --- | --- |
| LINE OA, LIFF ID | รอผู้ดูแลระบบ LINE | ตั้งค่า env ก่อน build |
| URL หน้าจองของระบบนัดหมาย | รอทีมระบบนัดหมาย | `BOOKING_SYSTEM_URL` ฝั่ง backend |
| path deploy และบัญชีเจ้าหน้าที่ | รอผู้ดูแลเซิร์ฟเวอร์ | หัวข้อ 6.6 และ 6.8 |
| ภาษา backend | ผู้ดูแลเซิร์ฟเวอร์ตัดสินใจ | หัวข้อ 6.1 |
| ปลายทางส่งต่อ red flag | ค่าเริ่มต้นใน `flag_routes` รอโรงพยาบาลยืนยัน | แก้ในตาราง |
| แผ่นพับ `PKG-50UP` | โรงพยาบาลยังไม่มี | แสดงรายการตรวจแทน ใส่รูปที่ `public/packages/` แล้วเพิ่มใน `images` ของแพ็กเกจใน `src/data/carePackages.ts` |
| แผ่นพับ `PKG-2039` เขียน "30–39 ปี" แต่แบบฟอร์มเขียน "20–39 ปี" | ใช้ชื่อตามแผ่นพับ (30–39 ปี) รหัสยังเป็น `PKG-2039` | แจ้งโรงพยาบาลให้ทราบ |
| ราคา | รอโรงพยาบาลยืนยัน | เปิดด้วย `VITE_SHOW_PRICES=true` |
| ถ้อยคำในแผนดูแล | ร่าง รอบุคลากรโรงพยาบาลทบทวน (Display Spec Q5) | `src/data/ruleText.ts` |

---

## 10. ความปลอดภัยและ PDPA

- ใช้ HTTPS ทุกช่องทาง และไม่บันทึก ID token หรือรหัสผ่านใน log
- ทุกคำขอของผู้รับบริการผูกกับ `line_user_id` จาก token เท่านั้น
- แอป admin แสดงเลขคัดกรองแทนชื่อ และไฟล์ส่งออกไม่มีข้อมูลระบุตัวบุคคล
- บันทึกการเปิดดูผลรายบุคคลและการส่งออกใน `admin_audit_log`
- จำกัดการเข้าถึง `/admin/` และ `/internal/` จากเครือข่ายโรงพยาบาล
- ข้อมูลที่ส่งออกนอกเครือข่ายโรงพยาบาล (เช่น LLM ภายนอก) ต้องผ่านการปกปิดข้อมูลระบุตัวตนก่อนทุกครั้ง ตามนโยบายโครงการ
