# Health Status Panel — วางลง kmch-screening-frontend

หน้า "สถานะสุขภาพล่าสุด" ตามดีไซน์ S1: วงล้อรายด้านที่แตะได้ + รูป LINE ตรงกลาง + การ์ดปัดขวา + ข้อย่อยที่กดได้ + แผ่นรายละเอียด

> **UX/UI เท่านั้น** — สถานะ ข้อความ และค่าทั้งหมดมาจาก `buildPatientSummary()` เดิม ไม่มีเกณฑ์ใหม่

## ไฟล์ใน zip (วางทับใน `src/` ได้ทันที)

| ไฟล์ | สถานะ |
|---|---|
| `pages/ResultsPage.tsx` | **แก้** — เพิ่ม `<HealthStatusPanel>` เหนือ `FilteredRecommendations` |
| `utils/toHealthStatus.ts` | ใหม่ — แปลง `SummaryRow[]` → ข้อมูลวงล้อ/การ์ด |
| `components/results/status/*` | ใหม่ — คอมโพเนนต์ + CSS module |
| `data/mockHealthStatus.ts` | ใหม่ — ข้อมูลตัวอย่าง (ไม่จำเป็นต้องใช้) |

```bash
npm i lucide-react
```

## สิ่งที่ต้องทำต่อ 1 จุด

`FilteredRecommendations.tsx` ยังแสดงรายการ "สรุปสุขภาพของท่าน (แยกรายด้าน)" แบบเดิมอยู่ → หน้าจะมีสรุปซ้ำ 2 ชุด
ให้ลบ/ซ่อนส่วนที่ map ผลของ `buildPatientSummary(...)` ในไฟล์นั้น เหลือไว้แค่ "บริการที่ควรได้รับ"

## การแปลง tone → สถานะ

| `Tone` ใน patientSummary | บนจอ |
|---|---|
| `good` | ✓ เรียบร้อย (ฟ้า) |
| `watch`, `act` | ! ควรใส่ใจ (ส้ม) |
| `info` | ? ยังไม่มีข้อมูล (เทาเส้นประ) |

- แถว `overall` ไม่เป็นช่องในวงล้อ — แสดงเป็นป้ายกลางวง + การ์ด "ภาพรวม" ที่ล็อกไว้จนข้อมูลครบ
- จำนวนช่องในวงล้อ = จำนวนแถวที่ engine ส่งมา (เปลี่ยนตามคำตอบ) · ลำดับตามที่ engine ส่ง
- ข้อย่อยสร้างจากฟิลด์ที่ patientSummary ใช้อยู่แล้วเท่านั้น (`fbs`, `sbp/dbp`, `bmi`, `medCount`, `helpWhenSick` ฯลฯ) — เพิ่มได้ใน `buildSubs()`

## TODO ที่ใส่ไว้ในโค้ด

- `TODO(line)` ใน ResultsPage: ส่ง `profile` จาก `liff.getProfile()` และใส่ลิงก์นัดของโรงพยาบาลใน LINE
- ข้อความ UI ของ panel (เช่น "แตะสีรอบวง…") ยังเป็นภาษาไทยอย่างเดียว ถ้าต้องการ 2 ภาษาให้ย้ายเข้า `i18n/translations.ts`
- `assessmentNo` ตอนนี้เป็น 1 — ต่อกับประวัติการประเมินเมื่อมี backend
