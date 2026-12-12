# CHE334 Mini Project 1/2569 — Butyl Acetate Production: Heat Exchanger Design

ออกแบบ heater, cooler, condenser, reboiler ของกระบวนการผลิต butyl acetate (base case) ด้วย Excel (Kern method) + Aspen EDR และเสนอ heat recovery เพื่อลดค่าใช้จ่าย utility

> Repo นี้ต้องเป็น **Private** — สไลด์ EDR เตือนว่าถ้าผลแต่ละกลุ่มเหมือนกันจะถูกปรับตก

## โครงสร้างโฟลเดอร์
| โฟลเดอร์ | เนื้อหา |
|---|---|
| `00_Assignment/` | โจทย์ (334.pdf) และ base case ของอาจารย์ (333_4.pdf) |
| `01_Aspen/` | ไฟล์ Aspen Plus (.bkp): base case + COOLER + DUPL + DSTWU + C2-RF |
| `02_Cooler/` | Cooler (BUAC-P → 40 °C): Excel + ชีทเทียบ EDR |
| `03_Heater/` | Heater (MER-HP): Excel, ตารางเทียบ, ไฟล์ EDR |
| `04_Condenser_Reboiler_C2/` | Condenser + reboiler ของคอลัมน์ C2 (กำลังทำ) |
| `05_Heat_Recovery/` | HEATX (BUR-HP ไปอุ่น MER-HP) และผลประหยัด |
| `06_Economics/` | ราคา HX + ค่า utility + CO₂ รวม (กำลังทำ) |
| `07_Report/` | รายงาน (กำลังทำ) |

ไฟล์ที่ลงท้าย `_original` คือไฟล์ก่อนแก้ ส่วน `_final` / `_v2` คือฉบับล่าสุด

## สรุปผล
| เครื่อง | Geometry (EDR) | Duty | Overdesign (EDR) | ΔP shell / tube (bar) | ราคา |
|---|---|---|---|---|---|
| Cooler | AES, 17.25" × 5.1 m, 212 ท่อ 3/4" BWG16, 2 pass, B 175 mm × 26 | 1,300 kW | 11% | 0.024 / 0.216 | ~$31.6k (ต้องยืนยันรอบสุดท้าย) |
| Heater | AEM + unreinforced bellows, 17.25" × 3.05 m, 194 ท่อ 3/4" BWG16, 4 pass, B 240 mm × 11 (cut แนวตั้ง) | 1,824 kW | 13% | 0.052 / 0.146 | $24,743 (ก่อนใส่ bellows) |
| Condenser C2 | (กำลังทำ) | 13,090 kW @ ~329 K | | | |
| Reboiler C2 | (กำลังทำ) Kettle, ไอน้ำ 3 bar | 10,598 kW @ ~342 K | | | |
| HEATX (heat recovery) | (เพื่อนทำ — ยังไม่ได้อัปโหลด) | 1,821 kW | | | |

**Heat recovery:** HEATX แทน MER-HP และลด BUR-HP จาก −2,409 เหลือ −587 kW → ประหยัด ~**26.2 ล้านบาท/ปี**, ลด CO₂ ~**12,525 t/ปี** (ไอน้ำ 5 bar, 8,000 h/ปี)

**คอลัมน์ C2:** MeAc/MeOH มี azeotrope ที่ MeOH 0.3387, 56.19 °C (1.1 atm) — Sep2 ของ base case ตั้ง MEAC-RE ที่ MeOH 0.320 ซึ่งเกินจุด azeotrope จึงใช้ RadFrac 40 stage, D = 370 kmol/h, RR = 3 (B-C2RF ได้ MeOH 0.997)

## สถานะ
- [x] Cooler: Aspen + Excel + EDR + ตารางเทียบ
- [x] Heater: Aspen + Excel + EDR + ตารางเทียบ + bellows
- [x] Heat recovery: Aspen + ผลประหยัด
- [ ] Heat recovery: EDR + Excel + payback (เพื่อนทำเสร็จแล้ว รออัปโหลด)
- [ ] Condenser + reboiler C2: pseudo-stream → HEATX → EDR → Excel
- [ ] Economics รวม
- [ ] รายงาน (flowchart, ปัจจัยด้านสังคม/สิ่งแวดล้อม/ความปลอดภัย, รวมเล่ม)

## ไฟล์ที่ยังไม่อยู่ใน repo
- ไฟล์ EDR ของ cooler
- ไฟล์ .bkp ล่าสุดในเครื่อง (ที่มี DSTWU ผ่านแล้ว)
- ไฟล์ heat recovery ของเพื่อน (EDR / Excel)
- ภาพแคป TEMA sheet และกราฟ
