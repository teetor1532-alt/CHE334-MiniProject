<div align="center">

# 🔥 CHE334 Mini Project ❄️
### Heat Exchanger Design for Butyl Acetate Production

**Heater · Cooler · Condenser · Reboiler · Heat Recovery**

![Course](https://img.shields.io/badge/Course-CHE334%201%2F2569-1f6feb)
![Aspen Plus](https://img.shields.io/badge/Aspen%20Plus-V14-orange)
![Aspen EDR](https://img.shields.io/badge/Aspen%20EDR-V14.2-orange)
![Method](https://img.shields.io/badge/Excel-Kern%20Method-217346)
![Progress](https://img.shields.io/badge/Progress-~78%25-yellow)

</div>

> [!WARNING]
> Repo นี้ต้องเป็น **Private** — สไลด์ EDR เตือนว่าถ้าผลแต่ละกลุ่มเหมือนกัน (โดยเฉพาะ design criteria) จะถูกปรับตกทั้งหมด

---

## 📌 โจทย์โดยย่อ

ออกแบบ heat exchanger แบบ shell & tube 4 ตัวจาก **base case** แล้วหาทาง **นำความร้อนทิ้งกลับมาใช้** เพื่อลดค่าใช้จ่าย

| ข้อกำหนด | ค่า |
|---|---|
| ความยาวท่อสูงสุด | 6 m |
| Overdesign | 10% |
| ΔP ที่ยอมให้ (shell / tube) | 0.15 / 0.3 bar |
| ผลิตภัณฑ์ BuAc ต้องเย็นลงถึง | 40 °C |
| ราคาไอน้ำ | 3–5 bar = 1,000 ฿/t · 5–10 bar = 1,200 ฿/t |
| ราคาน้ำหล่อเย็น | 1 ฿/m³ |
| CO₂ | ไอน้ำ 0.15 · น้ำหล่อเย็น 0.007 kg CO₂/kg |

---

## 🏭 Process & Heat Exchangers

```mermaid
flowchart LR
    MF([MeAc feed]) --> MM((M-M))
    BF([BuOH feed]) --> BM((B-M))
    MM -->|T-MEOH 321 K| H[🔥 HEATER<br/>MER-HP<br/>1,822 kW]
    BM -->|T-BUOH 437 K| BC[BUR-HP<br/>cooler]
    H -->|399 K| R[REACTOR<br/>394 K]
    BC -->|399 K| R
    R --> C1[C1]
    C1 -->|D1| C2[C2]
    C1 -->|B1| C3[C3]
    C2 -->|MEAC-RE| MM
    C2 --> MEOH([MeOH product])
    C3 -->|BUOH-RE| BM
    C3 -->|BUAC-P 459 K| CO[❄️ COOLER<br/>1,300 kW]
    CO -->|313 K| P([BuAc product])
    C2 -.-> CR[💧 CONDENSER<br/>13,090 kW]
    C2 -.-> RB[♨️ REBOILER<br/>10,598 kW]

    style H fill:#ffd6cc,stroke:#d9480f
    style CO fill:#d0ebff,stroke:#1971c2
    style CR fill:#d3f9d8,stroke:#2f9e44
    style RB fill:#fff3bf,stroke:#e67700
```

---

## 📊 ความคืบหน้า

| งาน | สถานะ | ความคืบหน้า |
|---|:---:|---|
| ❄️ Cooler | ✅ | `██████████` 100% — Aspen + Excel + EDR + ตารางเทียบ |
| 🔥 Heater | ✅ | `██████████` 100% — Aspen + Excel + EDR + ตารางเทียบ + bellows |
| ♻️ Heat recovery | 🟡 | `████████░░` 80% — Aspen + shortcut sizing + payback (1.5 เดือน), รอ EDR / Kern rating |
| 💧 Condenser C2 | 🟡 | `███████░░░` 70% — EDR เสร็จ (AJM × 2 shells) ⚠️ vibration, รอ Excel |
| ♨️ Reboiler C2 | 🟡 | `███████░░░` 70% — EDR เสร็จ (BKU kettle) ⚠️ overdesign 82%, รอ Excel |
| 💰 Economics | 🟡 | `█████░░░░░` 50% — ราคา EDR ครบ 4 ตัว, รอตารางรวม |
| 📝 Report | ⬜ | `█░░░░░░░░░` 10% |

---

## 🧾 ผลการออกแบบ

| | ❄️ Cooler | 🔥 Heater | 💧 Condenser C2 | ♨️ Reboiler C2 |
|---|---|---|---|---|
| **TEMA** | AES | AEM + bellows | AJM × 2 shells | BKU (kettle, U-tube) |
| **Shell × L** | 17.25" × 5.1 m | 17.25" × 3.05 m | | |
| **Tubes** | 212 × 3/4" BWG16, 2 pass | 194 × 3/4" BWG16, 4 pass | 1,320 × 3/4" BWG16, 2 pass | 284 U-tubes × 3/4" BWG16 |
| **Baffles** | 175 mm × 26 | 240 mm × 11 (cut แนวตั้ง) | | |
| **Hot / Cold** | BuAc / CW 30→40 °C | Steam 5 bar / T-MEOH | Vapor ~329 K / CW | Steam 3 bar / MeOH ~342 K |
| **Duty** | 1,300 kW | 1,824 kW | 13,090 kW | 10,598 kW |
| **Overdesign (EDR)** | 11% ✅ | 13% ✅ | 15% ✅ | 82% ⚠️ |
| **ΔP shell / tube** | 0.024 / 0.216 bar ✅ | 0.052 / 0.146 bar ✅ | 0.047 / 0.180 bar ✅ | 0.062 / 0.187 bar ✅ |
| **Cost (EDR)** | ~$31.6k | $24,743 | $189,018 (2 shells) | $70,149 |

### 🔍 Excel (Kern) vs Aspen EDR

| | Cooler | Heater |
|---|---|---|
| U fouled | 554 vs **508** W/m²K (−8%) | 1,080 vs **1,092** W/m²K (+1%) |
| h shell | Kern สูงเกิน 12% (ไม่คิด bypass/leakage) | Nusselt สูงกว่า 12% |
| ΔP shell | Kern สูงกว่า EDR ~78% | Kern สูงกว่า EDR ~63% |

---

## ♻️ Heat Recovery

```mermaid
flowchart LR
    TB[T-BUOH<br/>437 K] -->|shell| HX{{HEATX<br/>1,821 kW}}
    TM[T-MEOH<br/>321 K] -->|tube 15 atm| HX
    HX -->|399 K| R1[Reactor]
    HX -->|421 K| BUR[BUR-HP<br/>−587 kW] -->|399 K| R2[Reactor]
```

> [!TIP]
> แทน heater ไอน้ำ (MER-HP) ด้วย process–process exchanger และลด cooler BUR-HP จาก −2,409 เหลือ −587 kW โดยกระแสทุกเส้นยังเหมือน base case

| | ก่อน | หลัง | ประหยัด |
|---|---|---|---|
| ไอน้ำ (5 bar) | 3,112 kg/h | 0 | **24.9 ล้าน ฿/ปี** |
| น้ำหล่อเย็น | 209 m³/h | 51 m³/h | **1.26 ล้าน ฿/ปี** |
| **รวม** | | | **≈ 26.2 ล้าน ฿/ปี** |
| **CO₂** | 15,356 t/ปี | 2,832 t/ปี | **−12,525 t/ปี** |

---

## 🧪 ข้อค้นพบ: Azeotrope ในคอลัมน์ C2

<details>
<summary>ทำไม condenser/reboiler ของ C2 ถึงยากกว่ากลุ่มอื่น (คลิกเพื่อดู)</summary>

- MeAc/MeOH มี **minimum-boiling azeotrope** ที่ **MeOH 0.3387, 56.19 °C** (1.1 atm, NRTL — Aspen Azeotrope Search)
- Sep2 ของ base case ตั้ง MEAC-RE ที่ MeOH **0.320** ซึ่ง **เกินจุด azeotrope** — distillation ทำไม่ได้จริง
- **DSTWU** (Fenske–Underwood) สมมติ α คงที่ จึงประเมินความยากของการแยกต่ำเกินไป
- ใช้ **RadFrac** 40 stage, D = 370 kmol/h, RR = 3 → ด้านบน MeOH 0.364, ด้านล่าง MeOH **0.997**

| | DSTWU | RadFrac |
|---|---|---|
| Q condenser | −6,644 kW | **−13,090 kW** |
| Q reboiler | 4,149 kW | **10,598 kW** |

</details>

---

## 👥 ทีมและงานถัดไป

| คน | งาน |
|---|---|
| 👤 **Condenser/Reboiler** | Pseudo-stream S-C / S-R → HEATX → EDR |
| 👤 **Excel + Economics** | ราคา cooler/heater ล่าสุด → Excel condenser/reboiler → ตาราง economic รวม |
| 👤 **Heat recovery + Report** | อัปไฟล์ HEATX → flowchart ทุก HX → บทปัจจัยด้านสังคม/สิ่งแวดล้อม/ความปลอดภัย |

---

## 📁 โครงสร้างโฟลเดอร์

```
CHE334-MiniProject/
├── 00_Assignment/              📄 โจทย์ + base case ของอาจารย์
├── 01_Aspen/                   ⚙️ Aspen Plus (.bkp)
├── 02_Cooler/                  ❄️ Excel + ชีทเทียบ EDR
├── 03_Heater/                  🔥 Excel + ตารางเทียบ + EDR
├── 04_Condenser_Reboiler_C2/   💧♨️ (กำลังทำ)
├── 05_Heat_Recovery/           ♻️ ผลประหยัด
├── 06_Economics/               💰 (กำลังทำ)
└── 07_Report/                  📝 (กำลังทำ)
```

ไฟล์ `_original` = ก่อนแก้ · `_final` / `_v2` = ฉบับล่าสุด

### 📥 ไฟล์ที่ยังไม่อยู่ใน repo
- [ ] EDR ของ cooler
- [ ] .bkp ล่าสุด (DSTWU ผ่านแล้ว)
- [x] ไฟล์ heat recovery (sizing + economics)
- [ ] EDR ของ HEATX heat recovery
- [ ] ภาพ TEMA sheet และกราฟ temperature profile
