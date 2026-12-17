// CHE334 Mini Project report — format follows the group's CHE343 report (ชายสี่_final_16.pdf)
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType,
  BorderStyle, ImageRun, PageBreak, Header, PageNumber, NumberFormat, TabStopType, VerticalAlign,
  SectionType,
} = require('/opt/node-tools/node_modules/docx');

const DIR = __dirname;
const FONT = 'TH SarabunPSK';
const TW = 9360; // letter, 1" margins
const TOC = fs.existsSync(path.join(DIR, 'toc.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'toc.json'))) : {};

// ---------- helpers ----------
const run = (t, o = {}) => new TextRun({ text: t, font: FONT, size: 32, ...o });
const TODO = (t) => run(`[รอข้อมูล: ${t}]`, { highlight: 'yellow', bold: true });
const rich = (t, o) => (Array.isArray(t) ? t : [run(t, o)]);
const P = (t, o = {}) => new Paragraph({
  alignment: o.align || AlignmentType.THAI_DISTRIBUTE || AlignmentType.JUSTIFIED,
  spacing: { after: o.after ?? 120, line: 276 },
  indent: o.first === false ? (o.left ? { left: o.left } : undefined) : { firstLine: 720, left: o.left || 0 },
  keepNext: o.keepNext,
  children: rich(t, o.run),
});
const PL = (t, o = {}) => P(t, { ...o, first: false }); // no first-line indent
const EQ = (t) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80, line: 276 }, children: rich(t) });
const STEP = (t, lvl = 0) => new Paragraph({
  spacing: { after: 60, line: 276 }, indent: { left: 720 + 360 * lvl, hanging: 360 },
  children: rich(t),
});
const BUL = (t) => new Paragraph({
  spacing: { after: 60, line: 276 }, indent: { left: 1080, hanging: 360 },
  children: [run('•\t'), ...rich(t)], tabStops: [{ type: TabStopType.LEFT, position: 1080 }],
});
const brk = () => new Paragraph({ children: [new PageBreak()] });
const blank = (n = 1) => Array.from({ length: n }, () => new Paragraph({ children: [run('')] }));

// headings (plain style like the example: bold, black, left)
const toc = []; // {level, text}
function H(level, text, opts = {}) {
  if (opts.toc !== false) toc.push({ level, text: opts.tocText || text });
  const size = level === 1 ? 36 : 32;
  return new Paragraph({
    spacing: { before: level === 1 ? 120 : 200, after: 120, line: 276 },
    keepNext: true, pageBreakBefore: !!opts.newPage,
    alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
    indent: level === 3 ? { left: 360 } : undefined,
    children: [run(text, { bold: true, size })],
  });
}

// captions & numbering
let nT = 0, nF = 0;
const TCAP = (t) => { nT++; return new Paragraph({ keepNext: true, spacing: { before: 120, after: 80 }, indent: { left: 360 }, children: [run(`ตารางที่ ${nT} ${t}`)] }); };
const FCAP = (t) => { nF++; return new Paragraph({ spacing: { before: 60, after: 200 }, alignment: AlignmentType.CENTER, children: [run(`รูปที่ ${nF} ${t}`)] }); };
const nextT = () => nT + 1, nextF = () => nF + 1;

const bd = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: bd, bottom: bd, left: bd, right: bd };
function T(rows, widths, o = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: widths, alignment: AlignmentType.CENTER,
    rows: rows.map((r, i) => new TableRow({
      tableHeader: i === 0, cantSplit: true,
      children: r.map((c, j) => new TableCell({
        width: { size: widths[j], type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER,
        margins: { top: 30, bottom: 30, left: 90, right: 90 },
        shading: o.hl && o.hl.includes(i) ? { fill: 'F2F2F2', type: 'clear', color: 'auto' } : undefined,
        children: [new Paragraph({
          alignment: (o.left && o.left.includes(j) && i > 0) ? AlignmentType.LEFT : AlignmentType.CENTER,
          spacing: { line: 252 },
          children: typeof c === 'string' ? [run(c, { size: o.size || 28, bold: i === 0 && o.boldHead !== false })] : c,
        })],
      })),
    })),
  });
}
function IMG(file, widthIn, maxHIn = 7.6) {
  const buf = fs.readFileSync(path.join(DIR, file));
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  let W = widthIn * 96, Hh = W * h / w;
  if (Hh > maxHIn * 96) { Hh = maxHIn * 96; W = Hh * w / h; }
  return new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 120 }, keepNext: true,
    children: [new ImageRun({ type: 'png', data: buf, transformation: { width: Math.round(W), height: Math.round(Hh) } })],
  });
}
const R = (n) => `[${n}]`;

// =====================================================================
// COVER
// =====================================================================
const cover = [];
cover.push(...blank(1));
cover.push(IMG('logo.png', 1.75));
cover.push(...blank(1));
const C = (t, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 160 }, children: [run(t, { size: 36, ...o })] });
cover.push(...blank(1));
cover.push(C('Report', { size: 36, after: 240 }));
cover.push(C('Heat Exchanger Design Mini-Project', { size: 36, after: 300 }));
cover.push(C('กลุ่มที่ 8', { size: 36, bold: true, after: 400 }));
cover.push(C('จัดทำโดย', { bold: true, after: 240 }));
const members = [
  ['นางสาวญาณาภรณ์', 'สรรพสุข', '67070500010'],
  ['นายธนกร', 'ถาวรพิศาลเกษม', '67070500017'],
  ['นายปัณณวัฒน์', 'ม่า', '67070500030'],
];
members.forEach(([f, l, id]) => cover.push(new Paragraph({
  spacing: { after: 240 },
  tabStops: [{ type: TabStopType.LEFT, position: 1700 }, { type: TabStopType.LEFT, position: 4300 }, { type: TabStopType.LEFT, position: 6500 }],
  children: [run(`\t${f}\t${l}\t${id}`, { size: 36 })],
})));
cover.push(C('เสนอ', { bold: true, after: 240 }));
cover.push(C('รศ. ดร.อำไพ ชนะไชย', { after: 600 }));
cover.push(C('โครงงานนี้เป็นส่วนหนึ่งของรายวิชา CHE334 Heat Transfer And Equipment Design', { after: 240 }));
cover.push(C('ภาคเรียนที่ 1 ปีการศึกษา 2569', { after: 240 }));
cover.push(C('มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าธนบุรี', { after: 240 }));

// =====================================================================
// FRONT MATTER
// =====================================================================
const front = [];
front.push(H(1, 'คำนำ', { center: true, tocText: 'คำนำ' }));
front.push(P('รายงานฉบับนี้จัดทำขึ้นเป็นส่วนหนึ่งของรายวิชา CHE334 เพื่อศึกษาการออกแบบเครื่องแลกเปลี่ยนความร้อนแบบเปลือกและท่อ (shell-and-tube heat exchanger) สำหรับกระบวนการผลิตบิวทิลอะซีเตต โดยนำหลักการถ่ายเทความร้อน การควบแน่น การเดือด และการคำนวณความดันลดมาประยุกต์ใช้กับเครื่องแลกเปลี่ยนความร้อนจริงในกระบวนการ'));
front.push(P('เนื้อหาครอบคลุมการออกแบบเบื้องต้นและการ rating ของ heater, cooler, condenser และ reboiler ด้วย Excel และ Aspen EDR การเปรียบเทียบผลของทั้งสองวิธี การนำความร้อนทิ้งกลับมาใช้ (heat recovery) เพื่อลดค่าใช้จ่ายด้านพลังงาน การวิเคราะห์ทางเศรษฐศาสตร์และการปล่อยก๊าซคาร์บอนไดออกไซด์ ตลอดจนการพิจารณาผลกระทบด้านสุขภาพ ความปลอดภัย สังคม และสิ่งแวดล้อม'));
front.push(P('คณะผู้จัดทำหวังว่ารายงานฉบับนี้จะช่วยให้ผู้อ่านเห็นความเชื่อมโยงระหว่างทฤษฎีการถ่ายเทความร้อน การเลือกชนิดเครื่องตามมาตรฐาน TEMA และผลกระทบของการออกแบบต่อต้นทุนและสิ่งแวดล้อมของโรงงาน'));
front.push(new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 200 }, children: [run('คณะผู้จัดทำ')] }));

front.push(H(1, 'บทคัดย่อ', { center: true, newPage: true, tocText: 'บทคัดย่อ' }));
front.push(P('รายงานนี้นำเสนอการออกแบบเครื่องแลกเปลี่ยนความร้อนแบบเปลือกและท่อ 4 เครื่องของกระบวนการผลิตบิวทิลอะซีเตตจากปฏิกิริยาทรานส์เอสเทอริฟิเคชันระหว่างเมทิลอะซีเตตกับ 1-บิวทานอล ตามอัตราการไหลและสภาวะของกรณีฐาน ได้แก่ heater ของสายป้อน T-MEOH (1,821 kW), cooler ที่ลดอุณหภูมิผลิตภัณฑ์บิวทิลอะซีเตตลงเหลือ 40 °C (1,292 kW) และ condenser (13,194 kW) กับ reboiler (10,593 kW) ของคอลัมน์ C2 ภายใต้ข้อกำหนดความยาวท่อไม่เกิน 6 m ความดันลดฝั่ง shell และ tube ไม่เกิน 0.15 และ 0.30 bar และ overdesign อย่างน้อย 10% การออกแบบเบื้องต้นและการ rating ใน Excel ใช้วิธี Kern และ Dittus–Boelter สำหรับของไหลที่ไม่เปลี่ยนเฟส สมการ Nusselt สำหรับการควบแน่น และสมการ Mostinski ร่วมกับ critical heat flux สำหรับการเดือดในหม้อต้มแบบ kettle จากนั้น rating ซ้ำด้วย Aspen EDR V14.2 ด้วย geometry เดียวกัน'));
front.push(P('ผลการออกแบบได้ heater แบบ TEMA AEM พร้อม expansion bellows, cooler แบบ AES, condenser แบบ AJM สอง shell ต่อขนาน และ reboiler แบบ kettle BKU ทุกเครื่องผ่านเกณฑ์ของโจทย์ใน Aspen EDR โดยปรับความยาวท่อจนได้ overdesign 10% ± 0.2% (area ratio 1.0996–1.1008) และไม่มีปัญหาการสั่นสะเทือนระดับ serious ค่า overall heat-transfer coefficient จาก Excel ต่างจาก Aspen EDR ไม่เกิน 9% แต่ overdesign จาก Excel ที่ความยาวเดียวกันแตกต่างจาก EDR ตามค่า h_o ของแต่ละสูตร แต่วิธี Kern ประเมินความดันลดฝั่ง shell สูงกว่า EDR มาก เพราะไม่คิดกระแส bypass และ leakage และใช้ความเร็วไอขาเข้าตลอดความยาวเครื่องในกรณีที่มีการควบแน่น ค่า utility รวมของทั้ง 4 เครื่องเท่ากับ 176.4 ล้านบาทต่อปี และปล่อย CO₂ 94,835 ตันต่อปี ซึ่งส่วนใหญ่มาจาก reboiler และ condenser ของคอลัมน์ C2'));
front.push(P('การนำความร้อนของสาย T-BUOH ที่เดิมต้องระบายทิ้งที่ BUR-HP มาอุ่นสาย T-MEOH แทนการใช้ไอน้ำที่ MER-HP ผ่านเครื่อง HEATX ทำให้ไม่ต้องใช้ไอน้ำประมาณ 3,110 kg/h ประหยัดค่า utility ได้ 26.15 ล้านบาทต่อปี ลดการปล่อย CO₂ 12,510 ตันต่อปี และมีระยะคืนทุนประมาณ 1.9 เดือน โดยไม่เปลี่ยนสภาวะของกระแสใดในกรณีฐาน'));

// TOC page
const tocPage = [];
tocPage.push(new Paragraph({ pageBreakBefore: true, alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [run('สารบัญ', { bold: true, size: 36 })] }));
const TOC_PLACE = []; // filled at the end

// =====================================================================
// BODY
// =====================================================================
const b = [];

// ---------------- PART A ----------------
b.push(H(1, 'Part A: Process Description and Design Basis'));
b.push(H(2, 'Part A1: Base-Case Process and Heat Duties'));
b.push(P(`กระบวนการผลิตบิวทิลอะซีเตต (BuAc) ใช้ปฏิกิริยาทรานส์เอสเทอริฟิเคชันแบบผันกลับได้ในวัฏภาคของเหลว MeAc + BuOH ⇌ MeOH + BuAc ในเครื่องปฏิกรณ์ CSTR (10 m³, 394 K, 5 atm) แล้วแยกผลิตภัณฑ์ด้วยคอลัมน์ C1, C2 และ C3 พร้อมนำ MeAc และ BuOH ที่ยังไม่ทำปฏิกิริยากลับไปใช้ใหม่ ${R(2)} กลุ่มจำลองกรณีฐานด้วย Aspen Plus V14 ${R(10)} โดยใช้ property method NRTL ตามไฟล์ของโจทย์ (RCSTR สำหรับเครื่องปฏิกรณ์ และ Sep2 สำหรับคอลัมน์) ผลการจำลองตรงกับกรณีฐานทุกกระแส และเพิ่ม block COOLER บนสาย BUAC-P เพื่อลดอุณหภูมิผลิตภัณฑ์ลงเหลือ 40 °C ตามโจทย์`));
b.push(IMG('flow_base.png', 6.3));
b.push(FCAP('Flowsheet ของกรณีฐานใน Aspen Plus พร้อม cooler ที่เพิ่มบนสาย BUAC-P'));
b.push(P(`เครื่องที่ต้องออกแบบในงานนี้คือ heater, cooler, condenser และ reboiler อย่างละ 1 เครื่อง กลุ่มเลือก heater MER-HP, cooler ของผลิตภัณฑ์ BUAC-P และ condenser กับ reboiler ของคอลัมน์ C2 (แยก MeAc/MeOH) โดยเลือก C2 เพื่อให้แตกต่างจากตัวอย่างในชั้นเรียน (C3) และเพราะ reboiler ใช้ไอน้ำความดันต่ำ 3 bar ได้ ภาระความร้อนของ block หลักแสดงในตารางที่ ${nextT()}`));
b.push(TCAP('Heat duty ของ block หลักในกรณีฐาน (Aspen Plus)'));
b.push(T([
  ['Block', 'หน้าที่', 'Q (kW)', 'สภาวะกระแสเข้า → ออก'],
  ['MER-HP', 'Heater อุ่นสาย T-MEOH', '1,821', 'T-MEOH 320.5 K → TM-H 399 K, 15 atm'],
  ['BUR-HP', 'Cooler สาย T-BUOH', '−2,409', 'T-BUOH 437 K (VF 0.37) → TB-H 399 K'],
  ['REACTOR', 'RCSTR 10 m³', '707', 'R-OUT 394 K, 5 atm'],
  ['C2 (Sep2)', 'แยก MeAc/MeOH', '−548 (สุทธิ)', 'D1 → MEAC-RE / MEOH-P'],
  ['COOLER (เพิ่ม)', 'ลดอุณหภูมิผลิตภัณฑ์ BuAc', '−1,300', 'BUAC-P 459 K → 313.15 K'],
], [1500, 2500, 1300, 4060], { left: [1, 3] }));

b.push(H(2, 'Part A2: Design Criteria and Assumptions'));
b.push(TCAP('เกณฑ์การออกแบบและสมมติฐานที่ใช้'));
b.push(T([
  ['รายการ', 'ค่าที่ใช้', 'ที่มา'],
  ['ความยาวท่อสูงสุด', '6 m', 'โจทย์ (ข้อจำกัดพื้นที่)'],
  ['Overdesign ที่ต้องการ', '10% ± 0.2% (area ratio 1.098–1.102)', 'โจทย์ และอาจารย์ผู้สอน (consult)'],
  ['ΔP ที่ยอมให้ ฝั่ง shell / tube', '0.15 / 0.30 bar', 'โจทย์'],
  ['ราคาไอน้ำ', '3–5 bar = 1,000 บาท/ตัน\n5–10 bar = 1,200 บาท/ตัน', 'โจทย์'],
  ['ราคาน้ำหล่อเย็น', '1 บาท/m³ (30 → 40 °C)', 'โจทย์ / สมมติ ΔT = 10 K'],
  ['ตัวคูณ CO₂ equivalent', 'ไอน้ำ 0.15 kg/kg, น้ำหล่อเย็น 0.007 kg/kg', 'โจทย์'],
  ['ชั่วโมงทำงาน', '8,000 h/ปี', 'สมมติฐาน'],
  ['ท่อมาตรฐาน', '3/4" OD, BWG 16 (1.65 mm), carbon steel', 'TEMA / Kern'],
  ['Fouling resistance', 'ไอน้ำ 0.0001, สารอินทรีย์และน้ำหล่อเย็น 0.0002 m²·K/W', 'lecture / TEMA'],
], [2700, 3900, 2760], { left: [1] }));

b.push(H(2, 'Part A3: Design Methodology'));
b.push(H(3, 'A3.1 การออกแบบเบื้องต้นและการ rating ด้วย Excel', { toc: false }));
b.push(P(`ขั้นตอนใน Excel ใช้ตาม lecture ${R(1)}, Kern ${R(4)} และ Serth ${R(5)} ส่วนการเดือดใน kettle อ้างอิง Sinnott & Towler ${R(6)} ดังนี้`));
[
  '1. หา heat duty จาก heat balance และอัตราการไหลของ utility แล้วหา ΔT_lm และตัวแก้ F (ใช้ F = 1 เมื่อด้านใดด้านหนึ่งเปลี่ยนเฟสที่อุณหภูมิคงที่)',
  '2. ประมาณพื้นที่ A_est = Q / (U_est · F · ΔT_lm) แล้วหาจำนวนท่อ N_t = A_est / (π d_o L) และเลือก shell จากตาราง tube count',
  '3. ฝั่ง tube: Dittus–Boelter Nu = 0.023 Re^0.8 Pr^n และ ΔP_t = (4 f L N_p / d_i + 4 N_p) ρV²/2 โดย f = 0.0014 + 0.125 Re^−0.32',
  '4. ฝั่ง shell ที่ไม่เปลี่ยนเฟส: วิธี Kern ด้วย D_e, A_s = D_i C′ B / P_T และ f_s = exp(0.576 − 0.19 ln Re_s)',
  '5. การควบแน่นนอกท่อแนวนอน: h_o = 0.95 k_L [ρ_L(ρ_L − ρ_V) g / (μ_L G″)]^(1/3) N_r^(−1/6) และ ΔP_s เท่ากับครึ่งหนึ่งของสูตรปกติที่สภาวะไอขาเข้า',
  '6. การเดือดใน kettle: h_o = F_b · h_nb + h_nc (Mostinski) และตรวจ critical heat flux q_cb = 367 P_c P_r^0.35 (1 − P_r)^0.9 · φ_b โดยให้ q/q_cb ≤ 0.7',
  '7. 1/U_f = d_o/(d_i h_i) + d_o ln(d_o/d_i)/(2 k_w) + 1/h_o + R_fi d_o/d_i + R_fo แล้วหา %overdesign = (A_real − A_req)/A_req',
].forEach((x) => b.push(STEP(x)));
b.push(H(3, 'A3.2 การจัดฝั่งของไหลและการเลือกชนิด TEMA', { toc: false }));
b.push(P(`ใช้หลักการจาก lecture และ rules of thumb ใน Aspen EDR ${R(1)}, ${R(3)} คือของไหลที่มีความดันสูง สกปรก (fouling สูง) หรือกัดกร่อน ให้อยู่ฝั่ง tube เพราะทำความสะอาดและออกแบบรับความดันได้ง่ายกว่า ส่วนของไหลที่หนืด อัตราการไหลต่ำ หรือกำลังควบแน่น/เดือดให้อยู่ฝั่ง shell ถ้าอุณหภูมิขาเข้าของสองกระแสต่างกันเกินประมาณ 50 °C และใช้ fixed tubesheet ต้องมี expansion joint หรือเปลี่ยนเป็น floating head หรือ U-tube เพื่อรับการขยายตัวที่ต่างกันระหว่าง shell กับท่อ ${R(8)}`));
b.push(H(3, 'A3.3 การ rating ด้วย Aspen EDR', { toc: false }));
b.push(P(`นำ geometry จาก Excel ไปใส่ใน Aspen EDR V14.2 ${R(11)} โหมด Rating/Checking โดยใช้ property ของกระแสกระบวนการจาก Aspen Properties (NRTL) ส่วนน้ำหล่อเย็นและไอน้ำใช้ IAPWS-95 (ไอน้ำของ reboiler C2 ใช้ physical property package แบบ B-JAC) แล้วปรับ geometry (ส่วนใหญ่คือความยาวท่อ) จน area ratio อยู่ในช่วง 1.098–1.102 หรือ overdesign 10% ± 0.2% ตามที่อาจารย์กำหนดในการ consult ความดันลดผ่านเกณฑ์ และไม่มี flow-induced vibration ระดับ serious จากนั้นปรับ Excel ให้ใช้ geometry เดียวกันเพื่อเปรียบเทียบผลอย่างเป็นธรรม`));

// ---------------- PART B ----------------
b.push(H(1, 'Part B: Design of the Heat Exchangers', { newPage: true }));

// ===== B1 Heater
const ITER = (name, rows) => { b.push(TCAP(`ขั้นตอนการปรับแบบของ ${name} ใน Aspen EDR`)); b.push(T([['รอบ', 'สิ่งที่ปรับ', 'ผลใน EDR', 'เหตุผล / ขั้นต่อไป'], ...rows], [700, 3300, 2600, 2760], { size: 24, left: [1, 2, 3] })); };
b.push(H(2, 'Part B1: Heater (MER-HP)'));
b.push(H(3, 'B1.1 การวิเคราะห์เบื้องต้น (ชนิด การจัดฝั่ง และเหตุผล)', { toc: false }));
b.push(P('Heater อุ่นสาย T-MEOH (MeAc/MeOH, 32,217.5 kg/h) จาก 47.4 °C เป็น 125.9 °C ที่ความดัน 15 atm (ใน Aspen สาย T-MEOH อยู่ที่ 1.1 atm และ block MER-HP กำหนดความดันขาออก 15 atm จึงถือว่ามีปั๊มเพิ่มความดันก่อนเข้า heater) ด้วยไอน้ำอิ่มตัว 5 bar (151.8 °C) ซึ่งอยู่ในช่วงราคา 3–5 bar ไอน้ำควบแน่นที่อุณหภูมิคงที่ จึงใช้ F = 1'));
BUL; // keep reference
[
  'การจัดฝั่ง: T-MEOH อยู่ฝั่ง tube เพราะความดันสูง (15 atm) และต้องการความเร็วสูงเพื่อเพิ่ม h_i ส่วนไอน้ำที่สะอาดและควบแน่นอยู่ฝั่ง shell ระบาย condensate ได้ง่าย',
  'TEMA AEM (fixed tubesheet) ราคาถูกที่สุด เพราะฝั่ง shell เป็นไอน้ำสะอาด ไม่ต้องถอดมัดท่อล้าง แต่ไอน้ำกับสายป้อนต่างกันมากกว่า 100 °C จึงติดตั้ง unreinforced bellows (expansion joint) ตาม advisory ของ EDR',
  'ท่อ 3/4" OD BWG 16, triangular pitch 30° (P_T = 23.81 mm), 4 tube passes เพื่อให้ V_t ≥ 1 m/s, baffle แบบ single segmental cut แนวตั้ง ระยะ 262.9 mm (9 แผ่น) เพื่อให้ condensate ไหลลงด้านล่างได้ ใน EDR รอบสุดท้ายใช้ cut 46% (nominal 45%) ซึ่ง EDR เตือนว่าเกินช่วงข้อมูลที่ใช้ตรวจสอบสหสัมพันธ์ฝั่ง shell แต่ความต้านทานฝั่ง shell มีเพียง 8.6% ของความต้านทานรวม จึงแทบไม่กระทบขนาดเครื่อง',
].forEach((x) => b.push(BUL(x)));
b.push(H(3, 'B1.2 Flowchart และ temperature profile', { toc: false }));
b.push(IMG('fig_heater.png', 6.5));
b.push(FCAP('Flowchart ของกระแสทั้งสองและ temperature profile ของ heater MER-HP'));
b.push(P('กราฟ temperature profile ของทุกเครื่องแสดงอุณหภูมิเทียบกับตำแหน่งตามความยาวท่อ (x = 0 คือปลายที่กระแสเย็นเข้า) โดยคำนวณจาก dx ∝ dQ / ΔT ภายใต้สมมติฐานว่า U คงที่ตลอดเครื่อง และแสดงเป็นการไหลสวนทางเทียบเท่า (equivalent countercurrent) ลูกศรบนเส้นแสดงทิศการไหลของแต่ละกระแส'));
b.push(H(3, 'B1.3 การคำนวณขนาดและ rating ด้วย Excel', { toc: false }));
b.push(P('ผลการคำนวณใน Excel โดยสรุป (geometry เดียวกับ EDR รอบสุดท้าย คือ 215 ท่อ ยาว 2.784 m): Q = 1,821.2 kW, ไอน้ำ 3,110.2 kg/h, ΔT_lm = 56.40 K, shell 438 mm ได้ h_i = 2,323 และ h_o = 13,480 W/m²K, U_f = 1,034.1 W/m²K, overdesign 14.7% และ ΔP_t / ΔP_s = 0.135 / 0.101 bar ขั้นตอนการคำนวณทั้งหมดพร้อมการแทนค่าแสดงใน Appendix E'));

b.push(H(3, 'B1.4 Rating ด้วย Aspen EDR และการเปรียบเทียบผล', { toc: false }));
b.push(P(`รอบแรกใน EDR (baffle 263 mm cut แนวนอน ไม่มี expansion joint) พบว่า EDR เตือนว่าท่ออาจสั่น (vibration ระดับ possible) และมี advisory 1645 เรื่องการขยายตัวของท่อ จึงเปลี่ยนเป็น baffle cut แนวตั้ง ใส่ deresonating baffle 1 แผ่น และติดตั้ง unreinforced bellows ได้ area ratio 1.12 (overdesign 11.6%) ซึ่งเกินเกณฑ์ 10% ± 0.2% ที่อาจารย์กำหนดภายหลัง จึง rating ใหม่ด้วย 215 ท่อ พร้อม bellows และ baffle cut แนวตั้ง 9 แผ่น (ไม่ใส่ deresonating baffle) แล้วลดความยาวท่อจาก 2.808 m (area ratio 1.110) เหลือ 2.784 m ผลสุดท้ายได้ area ratio 1.100 (L_act / L_req = 2,784 / 2,530 mm) ไม่มี fluid-elastic instability และ resonance ทั้ง 17 จุดไม่อยู่ในระดับ serious (แอมพลิจูดสูงสุด 0.02 mm เทียบกับขีดจำกัดของ TEMA 0.38 mm) แม้ EDR มีข้อแนะนำ (Note 1615) ให้พิจารณา deresonating plate เมื่อมี acoustic resonance กลุ่มจึงระบุไว้เป็นทางเลือกเสริมขณะติดตั้งจริง ราคาเครื่อง 25,346 USD (รวม bellows) ผลการเปรียบเทียบแสดงในตารางที่ ${nextT()}`));
b.push(TCAP('เปรียบเทียบผล heater ระหว่าง Excel และ Aspen EDR (geometry เดียวกัน)'));
b.push(T([
  ['Parameter', 'หน่วย', 'Excel', 'Aspen EDR', '% ต่าง'],
  ['Heat duty, Q', 'kW', '1,821.2', '1,823.9', '+0.1'],
  ['F·ΔT_lm', 'K', '56.40', '54.69', '−3.0'],
  ['h_i (ID basis)', 'W/m²K', '2,323', '2,471', '+6.4'],
  ['h_o (shell)', 'W/m²K', '13,480', '12,324', '−8.6'],
  ['U_c', 'W/m²K', '1,600', '1,649', '+3.1'],
  ['U_f', 'W/m²K', '1,034.1', '1,054.6', '+2.0'],
  ['A_req', 'm²', '31.22', '31.62', '+1.3'],
  ['A_real / A_eff', 'm²', '35.82', '34.80', '−2.8'],
  ['Overdesign', '%', '14.7', '10.0 (ratio 1.100)', '–'],
  ['V_t', 'm/s', '1.037', '1.04', '+0.3'],
  ['ΔP_t / ΔP_s', 'bar', '0.135 / 0.101', '0.118 / 0.030', '–'],
  ['Vibration', '–', '–', 'Possible, 0 serious', '–'],
], [2300, 1100, 2000, 2300, 1660], { left: [0] }));
b.push(P('ค่า U_f ของทั้งสองวิธีต่างกันเพียง 2% เพราะความต้านทานหลักอยู่ฝั่ง tube ซึ่งเป็นของเหลวไหลปั่นป่วน และ Dittus–Boelter ทำนายได้ใกล้เคียงกับ EDR ส่วน h_o จาก Nusselt สูงกว่า EDR เพราะ EDR คำนวณแบบแบ่งโซน และคิดผลของท่อแถวล่างที่จมอยู่ในชั้น condensate ก้น shell (condensate flooding) ซึ่งถ่ายเทความร้อนได้น้อยลง รวมทั้งกระแส bypass ความดันลดฝั่ง shell จาก Excel สูงกว่า EDR มาก เพราะสูตรใน Excel ใช้ความเร็วไอขาเข้าตลอดความยาวเครื่อง ขณะที่ในเครื่องจริงไอควบแน่นจนความเร็วลดลงเรื่อย ๆ ส่วน overdesign ของ Excel (14.7%) สูงกว่า EDR (10.0%) เพราะใช้พื้นที่รวม (gross) และ MTD (mean temperature difference คือผลต่างอุณหภูมิเฉลี่ยระหว่างสองกระแสที่ใช้ใน Q = U A MTD เท่ากับ F·ΔT_lm) สูงกว่า EDR ซึ่งหักความหนาของ tubesheet กลุ่มจึงใช้ EDR เป็นตัวตัดสินความยาวท่อตามเกณฑ์ 10% ± 0.2%'));
ITER('Heater MER-HP', [["1", "Geometry จาก Excel: 215 ท่อ ยาว 2.85 m, baffle 263 mm cut แนวนอน, ไม่มี expansion joint", "Vibration ระดับ possible และ advisory 1645 เรื่องการขยายตัวของท่อ", "ต้องแก้การสั่นและการขยายตัว"], ["2", "เปลี่ยน baffle cut เป็นแนวตั้ง, เพิ่ม deresonating baffle 1 แผ่น และติดตั้ง unreinforced bellows", "Area ratio 1.12, ΔP 0.039 / 0.119 bar, 0 serious, 25,430 USD", "Vibration และการขยายตัวผ่าน แต่ overdesign 11.6% เกินเกณฑ์ 10% ± 0.2%"], ["3", "Rating ใหม่: 215 ท่อ + unreinforced bellows, baffle 262.9 mm cut แนวตั้ง 9 แผ่น (ไม่มี deresonating baffle) ยาว 2.808 m", "Area ratio 1.110, 0 serious", "ยังเกิน 1.102 จึงลดความยาวเป็น L = 2,808 × 1.10 / 1.110 ≈ 2,784 mm"], ["4", "ลดความยาวท่อเหลือ 2.784 m", "Area ratio 1.100, ΔP 0.030 / 0.118 bar, FEI 0 warning, resonance 0 serious, 25,346 USD", "ผ่านเกณฑ์ 10% ± 0.2%"]]);
b.push(IMG('plan_heater.png', 6.3));
b.push(FCAP('Setting plan ของ heater MER-HP จาก Aspen EDR (AEM 438 × 2,784 mm พร้อม bellows)'));

// ===== B2 Cooler
b.push(H(2, 'Part B2: Cooler (ผลิตภัณฑ์ BUAC-P)', { newPage: true }));
b.push(H(3, 'B2.1 การวิเคราะห์เบื้องต้น', { toc: false }));
b.push(P('Cooler ลดอุณหภูมิผลิตภัณฑ์ BuAc (13,688.5 kg/h) จาก 459 K (185.9 °C) เหลือ 313.15 K (40 °C) เพื่อเก็บในถัง โดยใช้น้ำหล่อเย็น 30 → 40 °C จำนวน 110,665 kg/h (111.3 m³/h) ปลายเย็นของเครื่องมี ΔT เพียง 10 K และค่า F ของเครื่องแบบ 1-2 เท่ากับ 0.84 ซึ่งยังมากกว่า 0.75 จึงใช้ shell เดียวได้'));
[
  'การจัดฝั่ง: น้ำหล่อเย็นอยู่ฝั่ง tube เพราะมีแนวโน้มเกิดตะกรันและกัดกร่อน ทำความสะอาดในท่อได้ง่าย ส่วน BuAc ซึ่งสะอาด อัตราการไหลน้อยกว่า และหนืดกว่าอยู่ฝั่ง shell เพื่อใช้ baffle เพิ่มความปั่นป่วน',
  'TEMA AES (split-ring floating head) เพราะอุณหภูมิขาเข้าของสองกระแสต่างกัน 156 °C เกินขีดของ fixed tubesheet และถอดมัดท่อล้างภายนอกได้',
  'Geometry: D_i 438 mm (17.25"), 212 ท่อ 3/4" BWG 16 ยาว 5.064 m, 2 passes, baffle spacing 175 mm (B/D_i = 0.4) จำนวน 26 แผ่น, cut 36.6%',
].forEach((x) => b.push(BUL(x)));
b.push(H(3, 'B2.2 Flowchart และ temperature profile', { toc: false }));
b.push(IMG('fig_cooler.png', 6.5));
b.push(FCAP('Flowchart ของกระแสทั้งสองและ temperature profile ของ cooler'));
b.push(H(3, 'B2.3 การคำนวณขนาดและ rating ด้วย Excel', { toc: false }));
b.push(P('ผลการคำนวณใน Excel โดยสรุป: Q = 1,284.6 kW, น้ำหล่อเย็น 30.74 kg/s, F·ΔT_lm = 42.46 K (F = 0.838), h_io = 5,739 และ h_o = 863 W/m²K, U_f = 553.9 W/m²K, overdesign 17.6% และ ΔP_t / ΔP_s = 0.258 / 0.110 bar (L = 5.064 m) ขั้นตอนการคำนวณทั้งหมดพร้อมการแทนค่าแสดงใน Appendix E'));

b.push(H(3, 'B2.4 Rating ด้วย Aspen EDR และการเปรียบเทียบผล', { toc: false }));
b.push(TCAP('เปรียบเทียบผล cooler ระหว่าง Excel (Kern) และ Aspen EDR'));
b.push(T([
  ['Parameter', 'หน่วย', 'Excel', 'Aspen EDR', '% ต่าง'],
  ['Heat duty, Q', 'kW', '1,284.6', '1,291.6', '+0.5'],
  ['F / F·ΔT_lm', '– / K', '0.838 / 42.46', '0.897 / 45.46', '+7.1'],
  ['h_io (tube)', 'W/m²K', '5,739', '5,910', '+3.0'],
  ['h_o (shell)', 'W/m²K', '863', '757', '−12.3'],
  ['U_c', 'W/m²K', '733.5', '655.3', '−10.7'],
  ['U_f', 'W/m²K', '553.9', '508.1', '−8.3'],
  ['A_real / A_eff', 'm²', '64.25', '61.55', '−4.2'],
  ['Overdesign', '%', '17.6', '10.1 (ratio 1.101)', '–'],
  ['V_t / V_s', 'm/s', '1.498 / 0.317', '1.497 / 0.152', '–'],
  ['ΔP_t / ΔP_s', 'bar', '0.258 / 0.110', '0.214 / 0.024', '–'],
  ['Vibration', '–', '–', 'No', '–'],
], [2300, 1100, 2000, 2300, 1660], { left: [0] }));
b.push(P('ความต้านทานหลักของ cooler อยู่ฝั่ง shell (ประมาณ 67%) วิธี Kern ใช้ความเร็วตัดขวางมัดท่อทั้งหมด และไม่แยกกระแส bypass และ leakage ที่ไหลเลี่ยงมัดท่อ จึงได้ V_s, h_o และ ΔP_s สูงเกินจริง ถ้าออกแบบด้วย Excel อย่างเดียว เครื่องจะเล็กเกินไป จึงใช้ผล EDR (stream analysis) เป็นตัวตัดสินและปรับความยาวท่อจนได้ area ratio 1.101 (L_act / L_req = 5,064 / 4,600 mm) นอกจากนี้ช่วงอุณหภูมิกว้างถึง 146 K ทำให้ความหนืดของ BuAc เปลี่ยนจาก 0.57 เป็น 0.17 cP การใช้ property ที่อุณหภูมิเฉลี่ยใน Excel จึงไม่แม่นเท่าการแบ่งโซนคำนวณของ EDR และตาราง tube count ของ Kern ไม่คิดระยะเผื่อของ floating head จึงประมาณจำนวนท่อเกินจริงราว 5% (224 เทียบกับ 212 ท่อ) ราคาเครื่องจาก EDR เท่ากับ 31,609 USD'));
ITER('Cooler', [["1", "224 ท่อ ยาว 4.55 m, 25 baffles (geometry เริ่มต้นจาก Excel)", "Excess area 3%", "พื้นที่ไม่พอ เพราะ Kern ประเมิน h_o สูงเกินจริง"], ["2", "212 ท่อ (เผื่อพื้นที่ floating head) ยาว 4.8 m, BWG 14, 24 baffles", "Excess area 3%", "ยังไม่ถึง 10% ต้องเพิ่มพื้นที่"], ["3", "ยาว 5.1 m, เปลี่ยนเป็น BWG 16 ให้เหมือนเครื่องอื่น, baffle 175 mm 26 แผ่น", "Area ratio 1.108, ΔP 0.024 / 0.216 bar, vibration No, 31,682 USD", "Overdesign 10.8% เกินเกณฑ์ 10% ± 0.2%"], ["4", "ลดความยาวท่อเหลือ 5.064 m (L = 5,100 × 1.10 / 1.108)", "Area ratio 1.101, ΔP 0.024 / 0.214 bar, vibration No, 31,609 USD", "ผ่านเกณฑ์ 10% ± 0.2%"]]);
b.push(IMG('plan_cooler.png', 6.3));
b.push(FCAP('Setting plan ของ cooler จาก Aspen EDR (AES 438 × 5,064 mm)'));

// ===== B3 Condenser
b.push(H(2, 'Part B3: Condenser of Column C2', { newPage: true }));
b.push(H(3, 'B3.1 การหา duty ของ condenser และ reboiler', { toc: false }));
b.push(P(`คอลัมน์ในกรณีฐานเป็น block Sep2 ซึ่งให้เพียงภาระความร้อนสุทธิ จึงใช้ block DUPL คัดลอกสาย D1 ไปจำลองด้วย DSTWU และ RadFrac ตามวิธีในสไลด์ Aspen EDR ${R(3)} โดยไม่เปลี่ยนกระบวนการหลัก การค้นหา azeotrope ใน Aspen พบว่า MeAc/MeOH มี minimum-boiling azeotrope ที่ MeOH 0.3387 mol fraction, 56.19 °C (1.1 atm) ขณะที่ Sep2 ของกรณีฐานกำหนดสาย MEAC-RE ที่ MeOH 0.320 ซึ่งต่ำกว่าองค์ประกอบ azeotrope (0.3387) จึงกลั่นให้ได้จริงไม่ได้ กลุ่มจึงออกแบบ RadFrac 40 stage, feed stage 20, D = 370 kmol/h, RR = 3 ได้ด้านล่างเป็น MeOH 0.997 (มากกว่า 0.984 ของกรณีฐาน)`));
b.push(IMG('azeo.png', 5.0));
b.push(FCAP('ผล Azeotrope Search ของ MeAc/MeOH ที่ 1.1 atm (NRTL)'));
b.push(TCAP('เปรียบเทียบ duty ของคอลัมน์ C2 จาก DSTWU และ RadFrac'));
b.push(T([
  ['', 'DSTWU (shortcut)', 'RadFrac (rigorous)'],
  ['Q condenser (kW)', '−6,644', '−13,194'],
  ['Q reboiler (kW)', '4,149', '10,593'],
], [3000, 3000, 3000]));
b.push(P('DSTWU ใช้สมการ Fenske–Underwood–Gilliland ซึ่งสมมติ relative volatility คงที่ แต่ใกล้จุด azeotrope ค่า α เข้าใกล้ 1 จึงประเมินความยากของการแยกและภาระความร้อนต่ำเกินจริงประมาณครึ่งหนึ่ง กลุ่มจึงใช้ duty จาก RadFrac ในการออกแบบ'));
b.push(H(3, 'B3.2 การวิเคราะห์เบื้องต้น', { toc: false }));
b.push(P('ไอด้านบน 87,019 kg/h (MeAc 80.2 / MeOH 19.8 wt%) ที่ 1.115 bar ควบแน่นเกือบที่อุณหภูมิคงที่ 56.3 → 55.5 °C เพราะอยู่ใกล้ azeotrope ใช้น้ำหล่อเย็น 30 → 40 °C จำนวน 1,137,112 kg/h (1,143.8 m³/h) ΔT_lm = 20.5 K'));
[
  'แบ่งเป็น 2 shells ต่อขนาน (6,597 kW ต่อ shell) เพื่อคุมความยาวท่อไม่เกิน 6 m และลดความดันลดของไอ',
  'TEMA AJM (divided-flow J-shell): ไอเข้าตรงกลางแล้วแยกไหลสองทาง ความเร็วลดลงครึ่งหนึ่งและ ΔP_s ลดลงเหลือประมาณ 1/8 ของ E-shell เหมาะกับไอความดันต่ำ ไอใน shell และน้ำหล่อเย็นในท่อ',
  'Geometry: D_i 1,067 mm, 1,487 ท่อต่อ shell 3/4" BWG 16 ยาว 4.757 m, 2 passes, double-segmental baffle spacing 350 mm (10 แผ่นต่อ shell) และ deresonating baffle 3 แผ่น',
].forEach((x) => b.push(BUL(x)));
b.push(H(3, 'B3.3 Flowchart และ temperature profile', { toc: false }));
b.push(IMG('fig_cond.png', 6.5));
b.push(FCAP('Flowchart ของกระแสทั้งสองและ temperature profile ของ condenser C2'));
b.push(H(3, 'B3.4 การคำนวณขนาดและ rating ด้วย Excel (ต่อ 1 shell)', { toc: false }));
b.push(P('ผลการคำนวณใน Excel โดยสรุป: Q = 6,597.2 kW ต่อ shell, ΔT_lm = 20.53 K, h_i = 5,403 และ h_o = 1,930 W/m²K, U_f = 820.5 W/m²K, overdesign 5.5% ที่ความยาว 4.757 m เท่ากับ EDR (ต่ำกว่า EDR เพราะสมการ Nusselt ให้ h_o ต่ำกว่า ดู B3.5) และ ΔP_t / ΔP_s = 0.140 / 0.209 bar (ค่า ΔP_s เป็นค่าประมาณแบบ conservative) ขั้นตอนการคำนวณทั้งหมดพร้อมการแทนค่าแสดงใน Appendix E'));

b.push(H(3, 'B3.5 Rating ด้วย Aspen EDR และการเปรียบเทียบผล', { toc: false }));
b.push(P('EDR รอบแรกใช้ single segmental baffle แล้วพบ resonance ที่ EDR ระบุว่าเกิดขึ้นจริง (ระดับ yes) จึงเปลี่ยนเป็น double-segmental baffle spacing 350 mm (lecture: ΔP ประมาณ 0.3 เท่าของ single segmental และช่วงที่ท่อไม่มีตัวรองรับสั้นลง) ร่วมกับ deresonating baffle 3 แผ่น ผลเหลือเพียงระดับ possible และไม่มีจุดใดอยู่ในระดับ serious แต่ area ratio 1.15 เกินเกณฑ์ 10% ± 0.2% จึงลดความยาวท่อจาก 5.0 m เป็น 4.771 m (area ratio 1.103) และ 4.757 m ได้ area ratio 1.100 (L_act / L_req = 4,757 / 4,323.4 mm) ส่วน vibration ระดับ possible มาจาก resonance ช่วงกลางระหว่าง baffle (F_v/F_n ≈ 0.99) แต่แอมพลิจูดเพียง 0.04 mm เทียบกับขีดจำกัดของ TEMA 0.38 mm และ fluid-elastic instability ไม่มีทุกตำแหน่ง'));
b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
b.push(TCAP('เปรียบเทียบผล condenser C2 ระหว่าง Excel และ Aspen EDR (ต่อ 1 shell)'));
b.push(T([
  ['Parameter', 'หน่วย', 'Excel', 'Aspen EDR', '% ต่าง'],
  ['Heat duty (รวม 2 shells)', 'kW', '13,194.3', '13,194.3', '0'],
  ['F·ΔT_lm', 'K', '20.53', '20.28', '−1.2'],
  ['h_i (ID basis)', 'W/m²K', '5,403', '5,553', '+2.8'],
  ['h_o (shell)', 'W/m²K', '1,930', '2,176', '+12.7'],
  ['U_c', 'W/m²K', '1,287.2', '1,403.9', '+9.1'],
  ['U_f', 'W/m²K', '820.5', '866.4', '+5.6'],
  ['A_req ต่อ shell', 'm²', '391.6', '375.5', '−4.1'],
  ['A_eff ต่อ shell', 'm²', '413.2', '413.2', '0'],
  ['Overdesign', '%', '5.5', '10.0 (ratio 1.100)', '–'],
  ['V_t', 'm/s', '1.097', '1.09', '−0.6'],
  ['ΔP_t / ΔP_s', 'bar', '0.140 / 0.209*', '0.138 / 0.032', '–'],
  ['Vibration', '–', '–', 'Possible, 0 serious', '–'],
], [2300, 1100, 2000, 2300, 1660], { left: [0] }));
b.push(PL([run('* ค่าประมาณจาก Kern × 0.3 เกินเกณฑ์ 0.15 bar แต่ค่าจริงจาก EDR ผ่านเกณฑ์ (ดูคำอธิบาย)', { size: 28, italics: true })]));
b.push(P('ค่า U_f ต่างกันประมาณ 6% เพราะทั้งสองวิธีใช้ property ชุดเดียวกันจาก EDR และฝั่ง tube เป็นน้ำหล่อเย็นที่ Dittus–Boelter ทำนายได้ดี h_o จาก Nusselt ต่ำกว่า EDR ประมาณ 11% เพราะสมการไม่คิดผลของ vapor shear ที่ทำให้ฟิล์ม condensate บางลง ที่ความยาวเดียวกัน Excel จึงได้ overdesign เพียง 5.5% ขณะที่ EDR ได้ 10.0% กลุ่มใช้ EDR เป็นตัวตัดสินเพราะคำนวณแบบแบ่งช่วงและคิดผลของ vapor shear ส่วนความดันลดฝั่ง shell ต่างกันมาก เพราะ Excel ใช้สูตร Kern ของ E-shell คูณ 0.3 และคิดที่ความเร็วไอขาเข้า (33.8 m/s) ตลอดความยาว ขณะที่ EDR คิดการแยกไหลของ J-shell และความเร็วไอที่ลดลงตามการควบแน่น ค่า L/D_i = 4.5 ต่ำกว่าช่วงแนะนำ 5–15 เล็กน้อย ซึ่งยอมรับได้สำหรับ J-shell เพราะไอไหลจริงเพียงครึ่งหนึ่งของความยาวท่อ ราคา 2 shells จาก EDR เท่ากับ 202,714 USD และความยาวรวมของเครื่อง (overall length รวม head และ nozzle) เท่ากับ 6.45 m แม้ความยาวท่อไม่เกิน 6 m ตามโจทย์ แต่ต้องเผื่อพื้นที่ติดตั้งและพื้นที่ถอดมัดท่อ'));
ITER('Condenser C2', [["1", "2 shells AJM ขนาน, 1,487 ท่อ/shell ยาว 5.0 m, single-segmental baffle", "Resonance ระดับ yes", "ท่อสั่นจริง ต้องแก้"], ["2", "เปลี่ยนเป็น double-segmental baffle 350 mm และเพิ่ม deresonating baffle 3 แผ่น", "Area ratio 1.15, ΔP 0.031 / 0.143 bar, possible 0 serious, 205,464 USD", "Vibration ผ่าน แต่ overdesign 15% เกินเกณฑ์ 10% ± 0.2%"], ["3", "ลดความยาวท่อเหลือ 4.771 m", "Area ratio 1.103, ΔP 0.032 / 0.139 bar, possible 0 serious, 202,872 USD", "สูงกว่า 1.102 เล็กน้อย ลดความยาวต่อ"], ["4", "ลดความยาวท่อเหลือ 4.757 m", "Area ratio 1.100, ΔP 0.032 / 0.138 bar, possible 0 serious, 202,714 USD", "ผ่านเกณฑ์ 10% ± 0.2%"]]);
b.push(IMG('plan_cond.png', 6.3));
b.push(FCAP('Setting plan ของ condenser C2 จาก Aspen EDR (AJM 1,067 × 4,757 mm, 1 ใน 2 shells)'));

// ===== B4 Reboiler
b.push(H(2, 'Part B4: Reboiler of Column C2', { newPage: true }));
b.push(H(3, 'B4.1 การวิเคราะห์เบื้องต้น', { toc: false }));
b.push(P('ของเหลวจาก stage 39 (40,617 kg/h, MeOH 98.9 wt%) เดือดที่ 69.2 °C (1.216 bar) ได้ boil-up 35,116 kg/h ใช้ไอน้ำอิ่มตัว 3 bar (133.6 °C) ประมาณ 17,689 kg/h ในท่อ ΔT ≈ 64 K ทั้งสองด้านเปลี่ยนเฟส จึงใช้ F = 1'));
[
  'TEMA BKU (kettle, U-tube): ท่อ U ขยายตัวได้อิสระ ถอดมัดท่อล้างได้ มีพื้นที่ว่างเหนือมัดท่อเพื่อแยกไอและของเหลว และเหมาะกับสารที่เกือบบริสุทธิ์ (boiling range แคบ) ตามตารางเลือก reboiler ใน lecture',
  'การจัดฝั่ง: ไอน้ำอยู่ในท่อ (ความดันสูงกว่า ควบแน่นในท่อ) และ MeOH เดือดฝั่ง shell (pool boiling)',
  'Geometry: 281 U-tubes (562 legs) 3/4" BWG 16 บน 1" square pitch, ความยาวตรง 2.64 m, bundle 736.6 mm, kettle shell 1,600 mm',
  'ต้องตรวจ critical heat flux ควบคู่กับ overdesign เพื่อป้องกัน film boiling: เมื่อลดความยาวท่อให้ได้ overdesign 10% ± 0.2% ค่า local/critical flux จาก EDR เท่ากับ 0.51 ยังต่ำกว่าเกณฑ์ 0.7 แต่สูตร Palen–Small ใน lecture (Excel) ให้ q/q_cb = 0.83 ซึ่งเกิน 0.7 (อภิปรายใน B4.4)',
].forEach((x) => b.push(BUL(x)));
b.push(H(3, 'B4.2 Flowchart และ temperature profile', { toc: false }));
b.push(IMG('fig_reb.png', 6.5));
b.push(FCAP('Flowchart ของกระแสทั้งสองและ temperature profile ของ kettle reboiler C2'));
b.push(H(3, 'B4.3 การคำนวณขนาดและ rating ด้วย Excel', { toc: false }));
b.push(P('ผลการคำนวณใน Excel โดยสรุป (ช่วงตรง 2.64 m เท่ากับ EDR): Q = 10,593.3 kW, ไอน้ำ 17,689 kg/h, ΔT = 64.34 K, q = 119.3 kW/m² และ q/q_cb = 0.83 (เกิน 0.70), h_o = 12,854 และ h_i = 11,800 W/m²K, U_f = 1,859.4 W/m²K, overdesign 0.3% (คิดเฉพาะท่อตรง) และ ΔP_t / ΔP_s = 0.177 / 0.065 bar ขั้นตอนการคำนวณทั้งหมดพร้อมการแทนค่าแสดงใน Appendix E'));

b.push(H(3, 'B4.4 Rating ด้วย Aspen EDR และการเปรียบเทียบผล', { toc: false }));
b.push(TCAP('เปรียบเทียบผล reboiler C2 ระหว่าง Excel และ Aspen EDR'));
b.push(T([
  ['Parameter', 'หน่วย', 'Excel', 'Aspen EDR', '% ต่าง'],
  ['Heat duty, Q', 'kW', '10,593.3', '10,593.3', '0'],
  ['F·ΔT', 'K', '64.34', '63.29', '−1.6'],
  ['h_o (boiling)', 'W/m²K', '12,854', '9,668', '−24.8'],
  ['U_c', 'W/m²K', '4,612', '5,084', '+10.2'],
  ['U_f', 'W/m²K', '1,859.4', '1,931.8', '+3.9'],
  ['A_req', 'm²', '88.55', '86.66', '−2.1'],
  ['พื้นที่จริง', 'm²', '88.79 (ท่อตรง)', '95.40 (รวม U-bend)', '+7.4'],
  ['Overdesign', '%', '0.3', '10.1 (ratio 1.101)', '–'],
  ['q / q_cb', '–', '0.831', '0.51', '–'],
  ['ΔP_t / ΔP_s', 'bar', '0.177 / 0.065', '0.130 / 0.065', '–'],
  ['Vibration', '–', '–', 'No', '–'],
], [2300, 1100, 2100, 2200, 1660], { left: [0] }));
b.push(P('EDR รอบแรกใช้ท่อตรง 4.5 m ได้ overdesign เกิน 80% จึงลดความยาวลงเหลือ 3.2 m ซึ่งเป็นความยาวที่สั้นที่สุดที่ q/q_cb ใน Excel ยังไม่เกิน 0.7 (area ratio 1.31) แต่เมื่ออาจารย์กำหนดให้ overdesign อยู่ในช่วง 10% ± 0.2% จึงลดช่วงตรงต่อเป็น 2.681 m (area ratio 1.116) และ 2.64 m ได้ area ratio 1.101 (L_act / L_req = 2,640 / 2,398.2 mm) ที่ความยาวนี้ EDR ให้ local/critical flux สูงสุด 0.51 ซึ่งยังห่างจาก film boiling มาก ขณะที่สูตร Palen–Small ใน Excel ให้ q/q_cb = 0.83 เกินเกณฑ์ 0.7 ของ lecture เหตุที่ต่างกันคือ q_cb ของ EDR (คิดแบบแบ่งช่วงตามตำแหน่งในมัดท่อ) สูงกว่าค่าจากสูตรใน lecture (143.5 kW/m²) ซึ่งอนุรักษ์นิยมกว่ามาก กลุ่มจึงยึดผล EDR และระบุไว้ว่าถ้าใช้เกณฑ์ของ lecture อย่างเดียวต้องใช้ช่วงตรงอย่างน้อยประมาณ 3.2 m นอกจากนี้ overdesign ของ Excel ที่ความยาวเดียวกันเหลือเพียง 0.3% เพราะคิดเฉพาะพื้นที่ช่วงท่อตรง (88.79 m²) ส่วน EDR รวมพื้นที่ส่วนโค้ง U-bend ด้วย (95.40 m²) ค่า U_f ต่างกัน 3.9% แต่ h_o ของ Mostinski × F_b สูงกว่า EDR เพราะ F_b (bundle circulation factor) เป็นค่าประมาณ และ EDR คิดผลของ vapor blanketing ในมัดท่อ ราคาเครื่องจาก EDR เท่ากับ 62,910 USD'));
ITER('Reboiler C2', [["1", "Kettle BKU 281 U-tubes ช่วงตรงยาว 4.5 m", "Overdesign เกิน 80%", "เครื่องใหญ่เกินไป"], ["2", "ลดช่วงตรงเหลือ 3.2 m (สั้นที่สุดที่ q/q_cb ใน Excel ≤ 0.7)", "Area ratio 1.31, q/q_cb 0.514, ΔP 0.065 / 0.148 bar, 65,819 USD", "Overdesign 31% เกินเกณฑ์ 10% ± 0.2%"], ["3", "ลดช่วงตรงเหลือ 2.681 m", "Area ratio 1.116, local/critical flux 0.51, ΔP 0.065 / 0.131 bar, 63,103 USD", "ยังเกิน 1.102 ลดความยาวต่อ"], ["4", "ลดช่วงตรงเหลือ 2.640 m", "Area ratio 1.101, local/critical flux 0.51, ΔP 0.065 / 0.130 bar, vibration No, 62,910 USD", "ผ่านเกณฑ์ 10% ± 0.2% (q/q_cb จาก Excel = 0.83 อนุรักษ์นิยมกว่า EDR)"]]);
b.push(IMG('plan_reb.png', 6.3));
b.push(FCAP('Setting plan ของ kettle reboiler C2 จาก Aspen EDR (BKU 737 / 1,600 × 2,640 mm)'));

// ===== B5 Summary
b.push(H(2, 'Part B5: Summary of the Final Designs', { newPage: true }));
b.push(TCAP('สรุปการออกแบบเครื่องแลกเปลี่ยนความร้อนทั้ง 4 เครื่อง (ค่าจาก Aspen EDR)'));
b.push(T([
  ['รายการ', 'Heater MER-HP', 'Cooler', 'Condenser C2', 'Reboiler C2'],
  ['TEMA / shells', 'AEM + bellows ×1', 'AES ×1', 'AJM ×2 (ขนาน)', 'BKU ×1'],
  ['Shell ID (mm)', '438', '438', '1,067', '737 / 1,600'],
  ['ความยาวท่อ (m)', '2.784', '5.064', '4.757', '2.640'],
  ['จำนวนท่อ', '215', '212', '1,487 / shell', '281 U-tubes'],
  ['Tube passes', '4', '2', '2', '2'],
  ['Baffle', 'SS 46% V, 262.9 mm', 'SS 36.6%, 175 mm', 'DS 350 mm + 3 deres.', '6 supports'],
  ['Q (kW)', '1,824', '1,292', '13,194', '10,593'],
  ['U_f (W/m²K)', '1,055', '508', '866', '1,932'],
  ['Area ratio', '1.100', '1.101', '1.100', '1.101'],
  ['ΔP_s / ΔP_t (bar)', '0.030 / 0.118', '0.024 / 0.214', '0.032 / 0.138', '0.065 / 0.130'],
  ['Vibration', 'Possible (0 serious)', 'No', 'Possible (0 serious)', 'No'],
  ['ราคา (USD)', '25,346', '31,609', '202,714', '62,910'],
], [1900, 1865, 1865, 1865, 1865], { size: 26, left: [0] }));
b.push(P('ทุกเครื่องมีความยาวท่อไม่เกิน 6 m ความดันลดไม่เกิน 0.15/0.30 bar และ area ratio อยู่ในช่วง 1.098–1.102 (overdesign 10% ± 0.2%) ตามที่โจทย์และอาจารย์กำหนด และใช้ท่อมาตรฐาน 3/4" OD BWG 16 ชนิด plain (bare) tube ทำจาก carbon steel เหมือนกันทุกเครื่อง เพื่อให้สำรองอะไหล่และบำรุงรักษาได้ง่าย'));
b.push(H(3, 'B5.1 Design standard, standard configuration และชนิดท่อ', { toc: false }));
b.push(P('มาตรฐานที่ใช้ออกแบบเครื่องทั้งหมดคือ TEMA Standards class R (งานกระบวนการปิโตรเคมีที่มีสารไวไฟ) ร่วมกับ API 660 สำหรับ shell-and-tube ในอุตสาหกรรม และ ASME BPVC Section VIII Div. 1 สำหรับการออกแบบส่วนรับความดัน (shell, channel, tubesheet) รูปแบบเครื่องมาตรฐาน (TEMA designation) และชนิดท่อของแต่ละเครื่องสรุปในตารางที่ ' + String(nextT())));
b.push(TCAP('Design standard, standard configuration และชนิดท่อของแต่ละเครื่อง'));
b.push(T([
  ['เครื่อง', 'Design standard', 'Standard configuration', 'ชนิดท่อ (tube type)'],
  ['Heater MER-HP', 'TEMA class R, API 660, ASME VIII Div. 1', 'AEM 1 shell, fixed tubesheet + bellows, 4 tube passes (1-4)', 'Plain (bare) straight tube, CS, 3/4" OD BWG 16, triangular 30°, P_T 23.81 mm'],
  ['Cooler', 'TEMA class R, API 660, ASME VIII Div. 1', 'AES 1 shell, split-ring floating head, 2 tube passes (1-2)', 'Plain (bare) straight tube, CS, 3/4" OD BWG 16, triangular 30°, P_T 23.81 mm'],
  ['Condenser C2', 'TEMA class R, API 660, ASME VIII Div. 1', 'AJM 2 shells ขนาน, divided flow, fixed tubesheet, 2 tube passes', 'Plain (bare) straight tube, CS, 3/4" OD BWG 16, triangular 30°, P_T 23.81 mm'],
  ['Reboiler C2', 'TEMA class R, API 660, ASME VIII Div. 1', 'BKU kettle 1 shell, U-tube bundle, 2 tube passes', 'Plain (bare) U-tube, CS, 3/4" OD BWG 16, square 90°, P_T 25.4 mm'],
  ['HEATX', 'TEMA class R, API 660, ASME VIII Div. 1', 'BEM 1 shell, fixed tubesheet + bellows, 4 tube passes', 'Plain (bare) straight tube, CS, 3/4" OD BWG 16, triangular 30°, P_T 23.81 mm'],
], [1500, 2100, 2900, 2860], { size: 24, left: [0, 1, 2, 3] }));
b.push(P('เลือกท่อแบบ plain (bare) แทนท่อครีบ (low-fin) เพราะค่า h ทั้งสองฝั่งของทุกเครื่องอยู่ในระดับใกล้เคียงกัน (ไม่มีฝั่งที่เป็นแก๊สซึ่ง h ต่ำมาก) และฝั่ง shell บางเครื่องมี fouling 0.0002 m²K/W ซึ่งครีบจะสะสมตะกรันและทำความสะอาดยาก ใช้ triangular pitch เมื่อฝั่ง shell สะอาดเพื่อวางท่อได้มากที่สุดต่อขนาด shell และใช้ square pitch ใน kettle reboiler เพื่อให้ไอที่เกิดลอยขึ้นได้สะดวกและทำความสะอาดระหว่างท่อได้'));

// ---------------- PART C ----------------
b.push(H(1, 'Part C: Waste-Heat Recovery', { newPage: true }));
b.push(H(2, 'Part C1: Heat-Recovery Concept'));
b.push(P('ขั้นแรกกลุ่มไล่หาจุดที่กรณีฐานทิ้งความร้อนให้น้ำหล่อเย็น แล้วจับคู่กับจุดที่ต้องซื้อไอน้ำ โดยใช้เกณฑ์ว่าต้องมี ΔT_min อย่างน้อย 10 K และไม่เปลี่ยนสภาวะกระแสของกรณีฐาน ผลการคัดเลือกแสดงในตารางที่ ' + String(nextT())));
b.push(TCAP('โอกาสนำความร้อนทิ้งกลับมาใช้และลดค่าใช้จ่ายดำเนินการ'));
b.push(T([
  ['แหล่งความร้อนทิ้ง', 'ผู้รับความร้อนที่เป็นไปได้', 'ประเมิน', 'ผล'],
  ['T-BUOH ที่ BUR-HP 163.6 → 125.9 °C, 2,409 kW (ทิ้งให้น้ำหล่อเย็น)', 'T-MEOH ที่ MER-HP 47.4 → 125.9 °C, 1,821 kW (ไอน้ำ 5 bar)', 'ΔT_min 37.7 K รับได้ 100% ของ MER-HP และกระแสอยู่ติดกันก่อนเข้าเครื่องปฏิกรณ์', 'เลือกทำ (HEATX) ประหยัด 26.15 ล้านบาท/ปี'],
  ['BUAC-P ที่ COOLER 185.9 → 40 °C, ~1,285 kW', 'Reboiler C2 เดือดที่ 69.2 °C (ไอน้ำ 3 bar)', 'ใช้ได้เฉพาะช่วงที่ร้อนกว่า ~79 °C ประมาณ 940 kW (Cp คงที่) ลดไอน้ำได้ ~1,570 kg/h หรือ ~12.5 ล้านบาท/ปี แต่ต้องเพิ่มเครื่องและเดินท่อข้ามส่วนกระบวนการ และยังต้องมี cooler', 'ข้อเสนอแนะในอนาคต'],
  ['ไอยอดคอลัมน์ C2 ที่ condenser 56 °C, 13,194 kW', 'Reboiler C2 (69 °C) หรือ T-MEOH (เข้า 47 °C)', 'อุณหภูมิต่ำกว่าผู้รับทุกจุดหรือ ΔT < 10 K จึงใช้ตรงไม่ได้ ต้องใช้ heat pump หรือ vapor recompression', 'ไม่คุ้มในขอบเขตงานนี้'],
  ['T-BUOH ส่วนที่เหลือ 147.5 → 125.9 °C, 587 kW (หลัง HEATX)', 'เครื่องปฏิกรณ์ หรือ reboiler C2', 'ถ้าส่งเข้าเครื่องปฏิกรณ์ต้องเปลี่ยน TB-H เป็น 421 K ซึ่งโจทย์ไม่อนุญาต (ดู Part D3)', 'ไม่ทำ (คงกรณีฐาน)'],
], [2450, 2250, 3060, 1600], { size: 24, left: [0, 1, 2, 3] }));
b.push(P('ในกรณีฐานสาย T-BUOH (437 K, 4 atm, vapor fraction 0.37) ต้องถูกระบายความร้อนที่ BUR-HP ด้วยน้ำหล่อเย็น (−2,409 kW) ขณะที่ MER-HP ต้องใช้ไอน้ำอุ่นสาย T-MEOH จาก 320.5 K เป็น 399 K (1,821 kW) กลุ่มจึงเสนอให้ทั้งสองกระแสแลกเปลี่ยนความร้อนกันโดยตรงผ่านเครื่อง HEATX แบบสวนทาง (T-BUOH ควบแน่นบางส่วนฝั่ง shell, T-MEOH 15 atm ฝั่ง tube)'));
b.push(IMG('flow_hr_aspen2.png', 6.5));
b.push(FCAP('Flowsheet หลังทำ heat recovery จาก Aspen Plus: HEATX (Q = 1,821 kW) แทน MER-HP และ BUR-HP เหลือเป็น trim cooler (Q = −587 kW) ตัวเลขบนกระแสคืออุณหภูมิ (K), อัตราการไหล (kmol/h) และสัดส่วนโมลของ MeOH (สีน้ำเงิน) และ BuAc (สีเขียว)'));
[
  'HEATX รับภาระ 1,821 kW เท่ากับ duty เดิมของ MER-HP จึงไม่ต้องใช้ไอน้ำเลย ΔT ต่ำสุดที่ปลายร้อนเท่ากับ 37.7 K (> 10 K) จึงไม่เกิด temperature cross',
  'T-BUOH ออกจาก HEATX ที่ 421 K แล้ว BUR-HP ระบายความร้อนส่วนที่เหลือ 587 kW ให้ TB-H เข้าเครื่องปฏิกรณ์ที่ 399 K, 15 atm เท่ากรณีฐาน ทุกกระแสจึงไม่เปลี่ยนตามข้อกำหนดของโจทย์',
  'ฝั่ง tube ต้องอยู่ที่ 15 atm โดยปั๊มสาย T-MEOH (1.1 atm ใน Aspen) ขึ้นเป็น 15 atm ก่อนเข้า HEATX ซึ่งเป็นความดันขาออกเดียวกับ MER-HP ในกรณีฐาน ถ้าใช้ 1.1 atm สายป้อน MeAc/MeOH จะเดือดที่ประมาณ 329 K และเกิด temperature crossover',
].forEach((x) => b.push(BUL(x)));
b.push(H(2, 'Part C2: HEATX Design'));
b.push(P('HEATX ใช้ TEMA BEM (fixed tubesheet) พร้อม expansion bellows เพราะอุณหภูมิขาเข้าต่างกันประมาณ 116 °C สาย T-MEOH ความดันสูง (15 atm) อยู่ฝั่ง tube ส่วน T-BUOH ที่ควบแน่นบางส่วนอยู่ฝั่ง shell geometry สุดท้ายใน EDR คือ shell 489 mm (OD 508 mm), ท่อ 3/4" BWG 16 จำนวน 244 ท่อ ยาว 3,205 mm, 4 passes, single-segmental baffle 25% cut แนวตั้ง ระยะ 391 mm (7 แผ่น, ระยะช่องขาเข้า 385 mm) และ fouling 0.0002 m²·K/W ทั้งสองฝั่ง'));
b.push(P('การประมาณขนาดเบื้องต้นใน Excel: Q = 1,821.5 kW (duty ของ HEATX ใน Aspen), ΔT_1 = 436.74 − 399.00 = 37.74 K และ ΔT_2 = 420.58 − 320.51 = 100.07 K จึงได้ ΔT_lm = 63.92 K และ F = 0.943 (1 shell, 4 tube passes) สมมติ U_est = 850 W/m²K จะได้ A_req = 1,821,469 / (850 × 0.943 × 63.92) = 35.5 m² และเผื่อ overdesign 10% เป็น A_design = 39.1 m² รอบแรกเลือกท่อยาว 5.5 m จึงต้องใช้ท่อประมาณ 39.1 / (π × 0.01905 × 5.5) ≈ 119 ท่อ และเลือก shell มาตรฐาน 387 mm ที่วางได้ 148 ท่อ (A = 48.7 m²) แล้วนำไป rating ใน EDR'));
b.push(IMG('fig_hx.png', 6.5));
b.push(FCAP('Flowchart ของกระแสทั้งสองและ temperature profile ของ HEATX'));
b.push(P('การปรับแบบมีหลายรอบ (สรุปในตารางถัดไป) รอบแรก (shell 387 mm, 148 ท่อ ยาว 5.5 m) area ratio 1.14 แต่เกิด resonance กลาง shell รอบที่สองขยาย shell เป็น 489 mm (253 ท่อ) ทำให้ความเร็วฝั่ง shell ลดลงจน vibration ไม่มีระดับ serious แต่พื้นที่เกินมาก (area ratio 1.71) จึงปรับจำนวนท่อเป็น 244 ท่อให้สอดคล้องกับแบบใน Excel ที่ยาว 3.30 m ได้ area ratio 1.11 ซึ่งยังเกินเกณฑ์ 10% ± 0.2% เมื่อลดความยาวต่อ พบว่าที่ 3.27 และ 3.238 m ได้ area ratio 1.111 เท่าเดิม เพราะ U_f เพิ่มขึ้นตามระยะช่อง baffle ขาออกที่สั้นลง แต่ที่ 3.205 m ช่องขาออกแคบจนใส่ baffle แผ่นที่ 7 ไม่ได้ EDR จึงเหลือ 6 แผ่น ช่องขาออกยาวขึ้นเป็น 767 mm ความเร็วฝั่ง shell ลดลง U_f ตกจาก 671.5 เหลือ 650.3 W/m²K และ area ratio ลดเหลือ 1.064 รอบสุดท้ายจึงลดระยะช่องขาเข้าจาก 405 เป็น 385 mm ทำให้ใส่ baffle ได้ 7 แผ่นที่ความยาว 3.205 m (ช่องขาออก 396 mm) ได้ area ratio 1.0996 (L_act / L_req = 3,205 / 2,914.7 mm) อยู่ในเกณฑ์ 10% ± 0.2%'));ITER('HEATX', [["1", "Shell 387 mm, 148 ท่อ ยาว 5.5 m", "Area ratio 1.14, resonance กลาง shell", "ต้องลดความเร็วฝั่ง shell"], ["2", "ขยาย shell เป็น 489 mm (253 ท่อ) ยาว 4.877 m", "Area ratio 1.71, ไม่มีจุด serious", "พื้นที่เกินมาก"], ["3", "ลดความยาวเหลือ 4.267 m", "Area ratio 1.48, resonance ระดับ yes", "ยังเกินและสั่น"], ["4", "ลดความยาวเหลือ 3.353 m, baffle 391 mm 7 แผ่น cut แนวตั้ง", "Area ratio 1.17, ΔP 0.074 / 0.106 bar, possible 0 serious, 24,721 USD", "Overdesign 17% เกินเกณฑ์ 10% ± 0.2%"], ["5", "ปรับเป็น 244 ท่อ (เท่ากับแบบใน Excel) ยาว 3.30 m", "Area ratio 1.11, ΔP 0.075 / 0.110 bar, possible 0 serious, 24,460 USD", "Overdesign 11% เกินเกณฑ์ 10% ± 0.2%"], ["6", "ลดความยาวเหลือ 3.270 และ 3.238 m", "Area ratio 1.111 ทั้งสองรอบ (U_f 665.8 → 671.5 W/m²K)", "U_f เพิ่มตามความยาวที่ลดลง ต้องลดต่อ"], ["7", "ลดความยาวเหลือ 3.205 m", "Area ratio 1.064, baffle เหลือ 6 แผ่น, U_f 650.3 W/m²K", "ช่องขาออกยาว 767 mm ความเร็วฝั่ง shell ตก"], ["8", "ยาว 3.205 m และลดระยะช่อง baffle ขาเข้าจาก 405 เป็น 385 mm (baffle 7 แผ่น)", "Area ratio 1.0996, ΔP 0.074 / 0.108 bar, possible 0 serious, 25,758 USD", "ผ่านเกณฑ์ 10% ± 0.2%"]]);

b.push(TCAP('ผล rating ของ HEATX จาก Aspen EDR'));
b.push(T([
  ['Parameter', 'ค่า', 'เกณฑ์', 'สถานะ'],
  ['Heat duty', '1,821.9 kW', '1,821 kW', 'ผ่าน'],
  ['Area ratio (dirty)', '1.0996 (A_req 41.6 / A_eff 45.7 m²)', '1.098 – 1.102', 'ผ่าน'],
  ['U_f / U_c', '672.5 / 956.8 W/m²K', '–', '–'],
  ['MTD (F·ΔT_lm)', '65.2 K', '–', '–'],
  ['ΔP_s / ΔP_t', '0.074 / 0.108 bar', '≤ 0.15 / 0.30', 'ผ่าน'],
  ['ความยาวท่อ', '3.205 m (244 ท่อ)', '≤ 6 m', 'ผ่าน'],
  ['Expansion joint', 'Bellows', 'ต้องมี (ΔT > 50 °C)', 'ผ่าน'],
  ['Vibration', 'Possible (FEI และ resonance), 0 serious', '0 serious', 'ผ่าน'],
  ['ρV² inlet nozzle / bundle entrance', '483 / 1,088 kg/m·s²', '≤ 2,230 / 5,950', 'ผ่าน'],
  ['ราคา / น้ำหนักเปล่า', '25,758 USD / 1,538 kg', '–', '–'],
], [2500, 3200, 1900, 1760], { left: [0, 1] }));
b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
b.push(H(3, 'การ rating ด้วย Excel และเปรียบเทียบกับ EDR', { toc: false }));
b.push(P('ใน Excel ใช้ Dittus–Boelter ฝั่ง tube และ Nusselt (การควบแน่นบนมัดท่อแนวนอน) ฝั่ง shell โดยคิด condensate loading จากส่วนที่เป็นไอ 2.804 kg/s (37% ของ T-BUOH) และ ΔP_s จากวิธี Kern ด้วยสมบัติของเหลว'));
b.push(P('ในการ rating ด้วย Excel ปรับขนาดโดยคงความยาวท่อมาตรฐาน 14 ft (4.27 m) และใช้ท่อ 244 ท่อ (4 passes, 61 ท่อต่อ pass) ได้พื้นที่ถ่ายเทจริง 62.3 m² เทียบกับพื้นที่ที่ Excel คำนวณว่าต้องใช้ 56.3 m² จึงได้ overdesign +10.6% ใกล้ 10% ส่วนใน Aspen EDR ใช้มัดท่อ 244 ท่อเท่ากัน แต่คำนวณละเอียดแบบแบ่งช่วง (incremental) และรวมผลของ vapor shear ทำให้ได้ค่า h_o สูงกว่าและพื้นที่ที่ต้องใช้ลดเหลือเพียง 41.6 m² จึงลดความยาวท่อลงเหลือ 3.205 m (A_eff = 45.7 m²) ได้ overdesign +10.0% (area ratio 1.0996) ผลการเปรียบเทียบแสดงในตารางที่ ' + String(nextT())));
b.push(TCAP('เปรียบเทียบผล rating ของ HEATX ระหว่าง Excel และ Aspen EDR'));
b.push(T([
  ['Parameter', 'หน่วย', 'Excel (244 ท่อ, 4.27 m)', 'Aspen EDR (244 ท่อ, 3.205 m)'],
  ['h_i (tube)', 'W/m²K', '1,658', '1,825'],
  ['h_o (shell)', 'W/m²K', '1,523', '2,168'],
  ['U_c / U_f', 'W/m²K', '703 / 537', '957 / 673'],
  ['ความเร็วในท่อ', 'm/s', '0.85', '0.92'],
  ['พื้นที่ที่ต้องการ', 'm²', '56.3', '41.6'],
  ['พื้นที่ถ่ายเทจริง (A_real / A_eff)', 'm²', '62.3', '45.7'],
  ['Overdesign', '%', '+10.6', '+10.0'],
  ['ΔP_t / ΔP_s', 'bar', '0.131 / 0.029', '0.108 / 0.074'],
], [2600, 1300, 2700, 2760], { left: [0] }));
b.push(P('ค่า h_o ของ Excel (1,523 W/m²K) ต่ำกว่า EDR (2,168 W/m²K) ประมาณ 30% เพราะสมการ Nusselt คิดเฉพาะฟิล์มควบแน่นที่ไหลด้วยแรงโน้มถ่วง ไม่รวมผลของ vapor shear และการไหลแบบสองเฟสที่ EDR คำนวณแบบแบ่งช่วง (incremental) ทำให้ Excel ต้องใช้ความยาวท่อมากกว่า (4.27 m เทียบกับ 3.205 m ใน EDR) เพื่อให้ได้ overdesign ประมาณ 10% เช่นเดียวกัน ค่า ΔP_t ของ Excel (0.131 bar) จึงสูงกว่า EDR (0.108 bar) ตามความยาวท่อที่มากกว่า ส่วน ΔP_s ของ EDR (0.074 bar) สูงกว่า Excel (0.029 bar) เพราะรวมผลของไอ 37% ที่ขาเข้าและ nozzle กลุ่มจึงใช้ผล EDR เป็นเกณฑ์ตัดสินขนาดสุดท้าย ซึ่งยังเหลือ margin ของ ΔP_s ประมาณครึ่งหนึ่งของข้อจำกัด (TEMA sheet และ setting plan ของ HEATX อยู่ใน Appendix B)'));

b.push(H(2, 'Part C3: Utility Savings'));
b.push(TCAP('ผลประหยัดจากการทำ heat recovery (8,000 h/ปี)'));
b.push(T([
  ['รายการ', 'กรณีฐาน', 'หลัง heat recovery', 'ประหยัดต่อปี'],
  ['ไอน้ำ 5 bar ที่ MER-HP', '3,110.7 kg/h', '0', '24.89 ล้านบาท'],
  ['น้ำหล่อเย็นที่ BUR-HP', '2,409 kW', '587 kW (ลด 157.6 m³/h)', '1.26 ล้านบาท'],
  ['รวมค่า utility', '–', '–', '26.15 ล้านบาท'],
  ['CO₂ equivalent', '–', '–', '12,510 ตัน'],
], [2600, 1900, 2560, 2300], { hl: [3], left: [0] }));
b.push(P('หมายเหตุ: ไอน้ำ 3,110.7 kg/h ในตารางที่ 18 และตารางที่ 19 คิดจาก duty ของ HEATX ใน Aspen (1,821.5 kW) ด้วย λ = 2,108 kJ/kg ของไอน้ำ 5 bar ส่วนค่า 3,110.2 kg/h ใน B1.3 คิดจาก duty ที่คำนวณใน Excel (1,821.2 kW) ต่างกันเพียง 0.02% น้ำหล่อเย็นที่ลดลงที่ BUR-HP คิดจาก ṁ_CW = Q_HEATX / (C_p ΔT_CW) = 1,821.5 × 3,600 / (4.184 × 10) = 156,723 kg/h หรือ 156,723 ÷ 994.3 = 157.6 m³/h (ρ = 994.3 kg/m³ ที่ 35 °C เท่ากับที่ใช้กับ cooler และ condenser) ซึ่งเท่ากับภาระของ BUR-HP ที่ลดลงจาก 2,409 kW เหลือ 587 kW'));

// ---------------- PART D ----------------
b.push(H(1, 'Part D: Economic Analysis', { newPage: true }));
b.push(H(2, 'Part D1: Utility Cost and CO₂ Emission'));
b.push(TCAP('ค่า utility และการปล่อย CO₂ ของเครื่องที่ออกแบบ (กรณีฐาน, 8,000 h/ปี)'));
b.push(T([
  ['เครื่อง', 'Utility', 'อัตราการใช้', 'ค่าใช้จ่าย (ล้านบาท/ปี)', 'CO₂ (ตัน/ปี)'],
  ['Heater MER-HP', 'ไอน้ำ 5 bar', '3,110.7 kg/h', '24.89', '3,733'],
  ['Cooler', 'น้ำหล่อเย็น', '111.3 m³/h', '0.89', '6,197'],
  ['Condenser C2', 'น้ำหล่อเย็น', '1,143.8 m³/h', '9.15', '63,678'],
  ['Reboiler C2', 'ไอน้ำ 3 bar', '17,689 kg/h', '141.52', '21,227'],
  ['รวม', '', '', '176.44', '94,835'],
], [1900, 1700, 1800, 2160, 1800], { hl: [5], left: [0] }));
b.push(P('Reboiler ของ C2 คิดเป็น 80% ของค่า utility ทั้งหมด เพราะต้องใช้ reflux สูงเพื่อแยก MeOH ออกจากบริเวณ azeotrope ส่วน condenser ใช้น้ำหล่อเย็นปริมาณมากจึงปล่อย CO₂ สูงที่สุดตามตัวคูณของโจทย์ (0.007 kg CO₂/kg น้ำ) ทั้งสองเครื่องจึงเป็นเป้าหมายสำคัญของการลดพลังงานในอนาคต'));
b.push(H(2, 'Part D2: Equipment Cost'));
b.push(P('ราคาและน้ำหนักของแต่ละเครื่องนำมาจาก Aspen EDR (รายละเอียด Costs/Weights และวิธีคำนวณค่า utility กับ CO₂ ทีละเครื่องแสดงใน Appendix D)'));
b.push(TCAP('ราคาเครื่องแลกเปลี่ยนความร้อนจาก Aspen EDR'));
b.push(T([
  ['เครื่อง', 'TEMA', 'น้ำหนักเปล่า (kg)', 'ราคา (USD)'],
  ['Heater MER-HP', 'AEM + bellows', '1,323', '25,346'],
  ['Cooler', 'AES', '1,880', '31,609'],
  ['Condenser C2', 'AJM ×2', '18,531', '202,714'],
  ['Reboiler C2', 'BKU', '4,379', '62,910'],
  ['รวม 4 เครื่อง', '', '26,113', '322,579'],
  ['HEATX (heat recovery)', 'BEM + bellows', '1,538', '25,758 (EDR)'],
], [2600, 2200, 2200, 2360], { hl: [5], left: [0] }));
b.push(H(2, 'Part D3: Heat-Recovery Economics'));
b.push(P(`ต้นทุนติดตั้งของ HEATX ประมาณด้วย correlation ของ Turton et al. ${R(7)} ที่พื้นที่ 46.8 m² (พื้นที่รวมของท่อ 244 ท่อ ยาว 3.205 m) ได้ราคาซื้อ (CEPCI 397) 18,813 USD และต้นทุนติดตั้ง (F_BM = 3.29, CEPCI 800) 124,726 USD หรือประมาณ 4.24 ล้านบาท (33.96 บาท/USD) เมื่อเทียบกับผลประหยัด 26.15 ล้านบาทต่อปี ระยะคืนทุนอย่างง่าย = 4.24 / 26.15 × 12 ≈ 1.9 เดือน ราคาจาก EDR (25,758 USD) เป็นราคาซื้อเครื่องเท่านั้น (purchased cost) ส่วนค่าจาก Turton เป็นต้นทุนติดตั้งรวม (bare module cost, F_BM = 3.29) ซึ่งรวมฐานราก ท่อ เครื่องวัด และค่าติดตั้งแล้ว จึงสูงกว่าประมาณ 4.8 เท่า ถ้าคิด pressure factor ของฝั่งท่อที่ 15 atm (14.2 barg) ด้วยค่าคงที่แบบ tube side only ใน Turton Table A.2 จะได้ F_P = 1.017 (ฝั่ง shell ที่ 4 atm ต่ำกว่า 5 barg จึงได้ F_P = 1) และ F_BM = 1.63 + 1.66 × 1.017 ≈ 3.32 ระยะคืนทุนยังประมาณ 2 เดือน`));
b.push(P('ทางเลือกเพิ่มเติมที่ไม่ได้เลือก: ถ้ายอมให้ TB-H เข้าเครื่องปฏิกรณ์ที่ 421 K จะไม่ต้องใช้ BUR-HP และประหยัดเพิ่มอีกประมาณ 8.4 ล้านบาทต่อปี ซึ่งมาจากสองส่วน คือ (1) ความร้อน 587 kW ที่ไม่ต้องระบายทิ้งจะเข้าไปช่วยเครื่องปฏิกรณ์ ลดไอน้ำได้ 587 × 3,600 / 2,108 ≈ 1,002 kg/h หรือ 8.02 ล้านบาทต่อปี และ (2) น้ำหล่อเย็นที่ BUR-HP ยังใช้อยู่หลังติดตั้ง HEATX (ภาระ 587 kW: 587 × 3,600 / (4.184 × 10) = 50,507 kg/h ÷ 994.3 = 50.8 m³/h) จะไม่ต้องใช้อีก คิดเป็น 0.41 ล้านบาทต่อปี แต่เป็นการเปลี่ยนสภาวะของกรณีฐาน ซึ่งโจทย์ไม่อนุญาต อีกแนวทางคือใช้ความร้อนของผลิตภัณฑ์ BUAC-P (185.9 °C) ไปช่วยอุ่นของเหลวที่ reboiler ของคอลัมน์ C2 ซึ่งต้องคง cooler ไว้หลังจุดนั้นเพื่อให้ผลิตภัณฑ์ออกที่ 40 °C'));

// ---------------- PART E ----------------
b.push(H(1, 'Part E: Design Considerations and Responsibility', { newPage: true }));
b.push(H(2, 'i. ดีไซน์ตอบโจทย์ปัจจัย a–h อย่างไร'));
b.push(P('สารในกระบวนการทั้งหมด (MeAc, MeOH, BuOH, BuAc) เป็นของเหลวไวไฟ และ MeOH เป็นพิษ การออกแบบจึงเน้นป้องกันการรั่วไหลและความล้มเหลวของท่อ ขณะเดียวกันลดการใช้พลังงานและการปล่อย CO₂'));
b.push(TCAP('การรับมือกับปัจจัย a–h ของการออกแบบ'));
const fac = [
  ['a) Public health', 'MeOH เป็นพิษต่อระบบประสาทและตา MeAc และ BuAc เป็น VOC', 'สารกระบวนการอยู่ในระบบปิด ใช้ gasket แบบ flat metal jacket และ tube-to-tubesheet joint แบบ expanded 2 grooves ลดการรั่ว heat recovery ลดการเผาเชื้อเพลิงผลิตไอน้ำและมลพิษทางอากาศต่อชุมชน'],
  ['b) Safety', 'ท่อแตกจาก vibration หรือ thermal stress ทำให้สารไวไฟผสมกับไอน้ำหรือน้ำ ไอน้ำ 152 °C อาจทำให้ผิวไหม้', 'ตรวจ flow-induced vibration ทุกเครื่องจนไม่มีระดับ serious ใช้ bellows, floating head และ U-tube รับการขยายตัว ตรวจ ρV² ที่ nozzle และ critical heat flux ของ reboiler ใช้ design pressure ตาม ASME VIII Div. 1 และ TEMA class R หุ้มฉนวนผิวร้อน'],
  ['c) Welfare', 'ความปลอดภัยและภาระงานบำรุงรักษาของพนักงาน', 'เลือก TEMA ที่ถอดล้างได้ (AES, BKU) และให้น้ำหล่อเย็นอยู่ในท่อ ล้างตะกรันได้ง่าย ลดเวลาและการสัมผัสสารของพนักงาน'],
  ['d) Global', 'การปล่อยก๊าซเรือนกระจกและการใช้พลังงาน', 'heat recovery ลด CO₂ 12,510 ตันต่อปี สอดคล้องกับ SDG 7, 9, 12, 13 และเป้าหมาย carbon neutrality ของประเทศไทย ใช้มาตรฐานสากล TEMA/ASME ทำให้จัดซื้อได้ทั่วโลก'],
  ['e) Cultural', 'วัฒนธรรมความปลอดภัยและการใช้พลังงานอย่างคุ้มค่าในองค์กร', 'การเพิ่ม HEATX ต้องผ่าน Management of Change (MOC) และ HAZOP พร้อมฝึกอบรมพนักงาน และใช้ภาษามาตรฐาน (TEMA) ร่วมกับผู้รับเหมา'],
  ['f) Social', 'ชุมชนรอบโรงงานกังวลเรื่องไฟไหม้ กลิ่น และการใช้น้ำ', 'ไม่เพิ่มสารเคมีชนิดใหม่หรือความดันใหม่ ลดการใช้น้ำหล่อเย็นและไอน้ำ ช่วยให้โรงงานแข่งขันได้และรักษาการจ้างงาน'],
  ['g) Environmental', 'การใช้น้ำ ความร้อนทิ้งจาก cooling tower และ VOC', 'heat recovery ลดไอน้ำประมาณ 3,110 kg/h และน้ำหล่อเย็น 157.6 m³/h condenser C2 ยังใช้น้ำมาก (1,144 m³/h) จึงเสนอ heat integration หรือ air cooler ในอนาคต'],
  ['h) Economic', 'ค่าพลังงานและเงินลงทุน', 'heat recovery ประหยัด 26.15 ล้านบาทต่อปี คืนทุนประมาณ 1.9 เดือน การตรวจผลด้วย EDR ป้องกันเครื่องเล็กเกินไป (cooler) หรือใหญ่เกินไป (reboiler)'],
];
b.push(T([['ปัจจัย', 'ประเด็นที่เกี่ยวข้อง', 'ดีไซน์รับมืออย่างไร'], ...fac], [1500, 2900, 4960], { left: [0, 1, 2], size: 28 }));
b.push(H(2, 'ii. Ethics & Responsibility'));
b.push(PL('1. Codes และมาตรฐานที่เกี่ยวข้อง'));
b.push(TCAP('Codes และมาตรฐานที่เกี่ยวข้องกับงานออกแบบ'));
b.push(T([
  ['ด้าน', 'Code / มาตรฐาน', 'ใช้กับงานนี้อย่างไร'],
  ['จรรยาบรรณวิชาชีพ', `พ.ร.บ.วิศวกร พ.ศ. 2542 และข้อบังคับสภาวิศวกรว่าด้วยจรรยาบรรณ; AIChE Code of Ethics ${R(12)}, ${R(13)}, ${R(14)}`, 'ให้ความปลอดภัยของสาธารณะมาก่อน รายงานผลตามจริง รวมถึงกรณีที่ Excel กับ EDR ไม่ตรงกัน และไม่แก้ตัวเลขให้ผ่านเกณฑ์โดยไม่มีเหตุผล'],
  ['เครื่องแลกเปลี่ยนความร้อน', `TEMA Standards ${R(8)}; API 660 ${R(15)}`, 'เลือกชนิดเครื่อง (AEM, AES, AJM, BKU, BEM), class R, ระยะ baffle และ tube support สูงสุด และเกณฑ์ ρV²'],
  ['ภาชนะรับความดัน', `ASME BPVC Section VIII Div. 1 ${R(9)}`, 'กำหนด design pressure/temperature ของ shell และ channel ความหนา corrosion allowance 3.175 mm'],
  ['ของเหลวไวไฟ', `NFPA 30 ${R(16)}`, 'การจัดวาง ระยะห่าง และการระบายอากาศรอบเครื่องที่มีสารไวไฟ'],
  ['ความปลอดภัยกระบวนการ', 'HAZOP, Management of Change', 'ทำ HAZOP ก่อนติดตั้ง HEATX เช่น กรณีท่อรั่วทำให้สายความดันสูง (15 atm) ไหลเข้าฝั่ง shell'],
  ['กฎหมายโรงงาน', `พ.ร.บ.โรงงาน พ.ศ. 2535 ${R(17)}`, 'แจ้งการเปลี่ยนแปลงเครื่องจักร และควบคุมการปล่อยมลพิษ'],
], [1900, 3300, 4160], { left: [0, 1, 2], size: 28 }));
b.push(PL('2. ความรับผิดชอบของผู้ออกแบบ', { keepNext: true }));
[
  'แจ้งข้อจำกัดของแบบจำลองอย่างตรงไปตรงมา เช่น Sep2 ของกรณีฐานกำหนดสาย MEAC-RE ที่ MeOH 0.320 ซึ่งต่ำกว่าองค์ประกอบ azeotrope (0.3387) จึงกลั่นให้ได้จริงไม่ได้ในคอลัมน์เดียว และวิธี Kern ประเมินความดันลดฝั่ง shell สูงเกินจริง',
  'ไม่ปิดบังผลที่ไม่ผ่านระหว่างออกแบบ เช่น vibration ของ HEATX ในรอบแรก และความแตกต่างของความยาวท่อกับค่า h_o ระหว่างวิธี Nusselt ใน Excel กับ Aspen EDR ระบุไว้ชัดเจนพร้อมเหตุผล',
  'ปรับขนาดทุกเครื่องด้วยการ rating ใน EDR จริงทีละรอบจน area ratio อยู่ในช่วง 1.098–1.102 และบันทึกทุกรอบไว้ในตารางขั้นตอนการปรับแบบ รวมถึงรายงานกรณีที่ผล Excel ไม่ผ่านเกณฑ์ เช่น q/q_cb ของ reboiler จากสูตรใน lecture = 0.83 พร้อมเหตุผลที่ยึดผล EDR',
  'คงสภาวะของกรณีฐานตามที่โจทย์กำหนด แม้ทางเลือกอื่นจะประหยัดได้มากกว่า',
].forEach((x) => b.push(BUL(x)));

// ---------------- Conclusion ----------------
b.push(H(1, 'สรุปผล', { newPage: true }));
[
  'ทุกเครื่องปรับความยาวท่อใน Aspen EDR จนได้ overdesign 10% ± 0.2% (area ratio 1.0996–1.1008) ตามเกณฑ์ที่อาจารย์กำหนด',
  'Heater MER-HP: TEMA AEM + bellows, 215 ท่อ × 2.784 m, area ratio 1.100 ค่า U_f จาก Excel และ EDR ต่างกันเพียง 2%',
  'Cooler: TEMA AES, 212 ท่อ × 5.064 m, area ratio 1.101 วิธี Kern ประเมินฝั่ง shell สูงเกินจริง จึงต้องยืนยันด้วย EDR',
  'Condenser C2: TEMA AJM 2 shells ต่อขนาน, 1,487 ท่อ × 4.757 m ต่อ shell, area ratio 1.100 ใช้ double-segmental baffle และ deresonating baffle แก้ปัญหา vibration',
  'Reboiler C2: kettle BKU 281 U-tubes × 2.64 m, area ratio 1.101 local/critical flux จาก EDR = 0.51 (ปลอดภัย) แต่สูตรใน lecture ให้ q/q_cb = 0.83 ซึ่งอนุรักษ์นิยมกว่า',
  'HEATX: TEMA BEM + bellows, 244 ท่อ × 3.205 m, area ratio 1.0996 ต้องปรับระยะ baffle ขาเข้าเพื่อคงจำนวน baffle 7 แผ่น',
  'ค่า utility ของ 4 เครื่องรวม 176.4 ล้านบาทต่อปี และ CO₂ 94,835 ตันต่อปี ราคาเครื่องรวม 322,579 USD',
  'Heat recovery ระหว่าง T-BUOH และ T-MEOH ประหยัด 26.15 ล้านบาทต่อปี ลด CO₂ 12,510 ตันต่อปี คืนทุนประมาณ 1.9 เดือน โดยไม่เปลี่ยนสภาวะของกรณีฐาน',
  'ข้อเสนอแนะ: ลด reflux ของ C2 หรือทำ heat integration กับ condenser/reboiler ของคอลัมน์อื่น เพราะ reboiler C2 เป็นค่าใช้จ่าย utility หลักของกระบวนการ',
].forEach((x) => b.push(BUL(x)));

// ---------------- References ----------------
b.push(H(1, 'เอกสารอ้างอิง', { newPage: true, center: true }));
const refs = [
  'Department of Chemical Engineering, King Mongkut’s University of Technology Thonburi. (2026). CHE334 lecture notes: Shell-and-tube heat exchangers, condensers and reboilers [Course handout].',
  'Department of Chemical Engineering, King Mongkut’s University of Technology Thonburi. (2026). Mini Project CHE334 1/2569: Butyl acetate production base case [Course handout].',
  'Department of Chemical Engineering, King Mongkut’s University of Technology Thonburi. (2026). Aspen EDR for Chem-Eng [Lecture slides].',
  'Kern, D. Q. (1950). Process heat transfer. McGraw-Hill.',
  'Serth, R. W. (2007). Process heat transfer: Principles and applications. Academic Press.',
  'Sinnott, R., & Towler, G. (2020). Chemical engineering design (6th ed.). Butterworth-Heinemann.',
  'Turton, R., Shaeiwitz, J. A., Bhattacharyya, D., & Whiting, W. B. (2018). Analysis, synthesis, and design of chemical processes (5th ed.). Prentice Hall.',
  'Tubular Exchanger Manufacturers Association. (2019). Standards of the Tubular Exchanger Manufacturers Association (10th ed.).',
  'American Society of Mechanical Engineers. (2023). ASME boiler and pressure vessel code, Section VIII: Rules for construction of pressure vessels.',
  'Aspen Technology, Inc. (2022). Aspen Plus (Version 14) [Computer software].',
  'Aspen Technology, Inc. (2023). Aspen Exchanger Design and Rating (Version 14.2) [Computer software].',
  'พระราชบัญญัติวิศวกร พ.ศ. 2542. (2542, 30 พฤศจิกายน). ราชกิจจานุเบกษา. เล่ม 116 ตอนที่ 120 ก.',
  'สภาวิศวกร. (2543). ข้อบังคับสภาวิศวกร ว่าด้วยจรรยาบรรณแห่งวิชาชีพวิศวกรรมและการประพฤติผิดจรรยาบรรณอันจะนำมาซึ่งความเสื่อมเสียเกียรติศักดิ์แห่งวิชาชีพ พ.ศ. 2543.',
  'American Institute of Chemical Engineers. (2015). AIChE code of ethics. https://www.aiche.org/about/governance/policies/code-ethics',
  'American Petroleum Institute. (2015). API Standard 660: Shell-and-tube heat exchangers (9th ed.).',
  'National Fire Protection Association. (2024). NFPA 30: Flammable and combustible liquids code.',
  'พระราชบัญญัติโรงงาน พ.ศ. 2535. (2535). ราชกิจจานุเบกษา. เล่ม 109 ตอนที่ 44.',
];
refs.forEach((r, i) => b.push(new Paragraph({ spacing: { after: 120, line: 276 }, indent: { left: 0 }, children: [run(`[${i + 1}] ${r}`)] })));

// ---------------- Appendix ----------------
b.push(new Paragraph({ pageBreakBefore: true, children: [run('')] }));
b.push(...blank(11));
toc.push({ level: 1, text: 'ภาคผนวก' });
b.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run('ภาคผนวก', { bold: true, size: 40 })] }));

b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
b.push(H(2, 'Appendix A', { center: true }));
b.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run('ข้อมูลตั้งต้นจากโจทย์', { bold: true })] }));
b.push(IMG('assign-1.png', 5.6, 8.0));
b.push(FCAP('โจทย์ Mini Project CHE334 1/2569 (หน้า 1)'));
b.push(IMG('assign-2.png', 5.6, 8.0));
b.push(FCAP('โจทย์ Mini Project CHE334 1/2569 (หน้า 2)'));

b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
b.push(H(2, 'Appendix B', { center: true }));
b.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run('TEMA specification sheets จาก Aspen EDR V14.2', { bold: true })] }));
[['tema_heater.png', 'Heater MER-HP (AEM)'], ['tema_cooler.png', 'Cooler (AES)'], ['tema_cond.png', 'Condenser C2 (AJM ×2)'], ['tema_reb.png', 'Reboiler C2 (BKU)']]
  .forEach(([f, t], i) => {
    if (i > 0) b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
    b.push(f === 'tema_cooler.png' ? IMG(f, 5.6, 7.3) : IMG(f, 6.2, 8.1)); b.push(FCAP(`TEMA specification sheet ของ ${t}`));
    if (f === 'tema_cooler.png') b.push(P('หมายเหตุ: TEMA sheet ของ cooler พิมพ์จาก EDR ในหน่วย US (BTU/h, °F, psi) และไม่ได้ตั้งชื่อของไหล ฝั่ง shell คือผลิตภัณฑ์ BUAC-P ฝั่ง tube คือน้ำหล่อเย็น ค่าในหน่วย SI แสดงไว้ในตารางที่ 5 และตารางที่ 12 (Part B)'));
  });
b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
b.push(IMG('tema_hx.png', 6.2, 8.1)); b.push(FCAP('TEMA specification sheet ของ HEATX (BEM + bellows)'));
b.push(IMG('plan_hx.png', 6.3)); b.push(FCAP('Setting plan ของ HEATX จาก Aspen EDR'));

b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
b.push(H(2, 'Appendix C', { center: true }));
b.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run('Aspen Plus flowsheet สำหรับหา duty ของคอลัมน์ C2 และไฟล์ประกอบ', { bold: true })] }));
b.push(IMG('flow_c2.png', 6.3));
b.push(FCAP('Flowsheet พร้อม DUPL, DSTWU และ RadFrac (C2-RF) ที่ใช้หา duty ของ condenser และ reboiler'));
b.push(P('หมายเหตุ: QC = −13,090 kW และ QR = 10,596 kW ในรูปเป็นผลของรอบ simulation ที่แสดง ค่าที่ใช้ออกแบบ (ตารางที่ 7) คือ −13,194 kW และ 10,593 kW ซึ่งเป็น duty ที่นำเข้า Aspen EDR หลังปรับ C2-RF รอบสุดท้าย ต่างกันไม่เกิน 0.8%'));
b.push(PL('ไฟล์ที่ส่งประกอบรายงาน ได้แก่'));
[
  'Excel: ไฟล์คำนวณ heater, cooler, condenser และ reboiler พร้อมตารางเปรียบเทียบกับ EDR และไฟล์คำนวณ HEATX (sizing, Excel vs EDR, economics)',
  'Aspen Plus: ไฟล์กรณีฐานพร้อมคอลัมน์ C2-RF',
  'Aspen EDR: ไฟล์ rating ของ heater, cooler, condenser C2, reboiler C2 และ HEATX สำหรับ heat recovery (BEM 489 × 3,205 mm, 244 ท่อ)',
].forEach((x) => b.push(BUL(x)));

// ---------------- Appendix D: economic details ----------------
b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
b.push(H(2, 'Appendix D', { center: true }));
b.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [run('รายละเอียดการคำนวณทางเศรษฐศาสตร์ (Economic Analysis)', { bold: true })] }));
b.push(P('ตาราง Costs/Weights ของแต่ละเครื่องนำมาจากหน้า Results → Mechanical Summary → Cost/Weights ของ Aspen EDR V14.2 ส่วนค่า utility คิดที่ 8,000 ชั่วโมงต่อปี ราคาไอน้ำ 3–5 bar = 1,000 บาท/ตัน น้ำหล่อเย็น 1 บาท/m³ และตัวคูณ CO₂ equivalent ไอน้ำ 0.15 kg/kg และน้ำหล่อเย็น 0.007 kg/kg ตามโจทย์'));
const CW = (rows) => T([['Weights', 'kg', 'Cost data', 'Dollar(US)'], ...rows], [2700, 1500, 3360, 1800], { size: 24, left: [0, 2] });
const ECO = [
  { t: '1. Heater MER-HP (AEM + bellows)', rows: [
      ['Shell', '494.7', 'Labor cost', '18,813'], ['Front head', '199.0', 'Tube material cost', '1,766'], ['Rear head', '82.8', 'Material cost (except tubes)', '4,767'],
      ['Bundle', '546.7', '', ''], ['Total weight - empty', '1,323.3', 'Total cost (1 shell)', '25,346'], ['Total weight - filled with water', '1,751.3', 'Total cost (all shells)', '25,346']],
    calc: [
      'ไอน้ำ 5 bar: ṁ_steam = 3,110.7 kg/h (ตารางที่ 19)',
      'ค่าไอน้ำ = 3,110.7 kg/h × (1 ตัน / 1,000 kg) × 1,000 บาท/ตัน × 8,000 h/ปี = 24,885,600 บาท/ปี',
      'CO₂ equivalent = 0.15 kg CO₂/kg ไอน้ำ × 3,110.7 kg/h × 8,000 h/ปี = 3,732,840 kg/ปี ≈ 3,733 ตัน/ปี'] },
  { t: '2. Cooler (AES)', note: 'EDR พิมพ์น้ำหนักของ cooler เป็นหน่วย lb แปลงเป็น kg ด้วย 1 lb = 0.4536 kg', rows: [
      ['Shell', '743.9', 'Labor cost', '22,291'], ['Front head', '147.5', 'Tube material cost', '3,169'], ['Rear head', '64.3', 'Material cost (except tubes)', '6,148'],
      ['Bundle', '924.2', '', ''], ['Total weight - empty', '1,879.9', 'Total cost (1 shell)', '31,609'], ['Total weight - filled with water', '2,682.4', 'Total cost (all shells)', '31,609']],
    calc: [
      'น้ำหล่อเย็น: ṁ_CW = 110,665 kg/h → อัตราไหลเชิงปริมาตร = 110,665 kg/h ÷ 994.3 kg/m³ = 111.3 m³/h',
      'ค่าน้ำหล่อเย็น = 111.3 m³/h × 1 บาท/m³ × 8,000 h/ปี = 890,400 บาท/ปี',
      'CO₂ equivalent = 0.007 kg CO₂/kg น้ำ × 110,665 kg/h × 8,000 h/ปี = 6,197,240 kg/ปี ≈ 6,197 ตัน/ปี'] },
  { t: '3. Condenser C2 (AJM × 2 shells)', rows: [
      ['Shell', '1,891.0', 'Labor cost', '122,612'], ['Front head', '981.4', 'Tube material cost', '41,736'], ['Rear head', '476.7', 'Material cost (except tubes)', '38,365'],
      ['Bundle', '5,916.1', '', ''], ['Total weight - empty', '9,265.3', 'Total cost (1 shell)', '101,357'], ['Total weight - filled with water', '13,950.3', 'Total cost (all shells)', '202,714']],
    calc: [
      'น้ำหล่อเย็น: ṁ_CW = 1,137,112 kg/h → อัตราไหลเชิงปริมาตร = 1,137,112 kg/h ÷ 994.2 kg/m³ = 1,143.8 m³/h',
      'ค่าน้ำหล่อเย็น = 1,143.8 m³/h × 1 บาท/m³ × 8,000 h/ปี = 9,150,400 บาท/ปี',
      'CO₂ equivalent = 0.007 kg CO₂/kg น้ำ × 1,137,112 kg/h × 8,000 h/ปี = 63,678,272 kg/ปี ≈ 63,678 ตัน/ปี',
      'น้ำหนักในตารางเป็นค่าต่อ 1 shell น้ำหนักเปล่ารวม 2 shells = 2 × 9,265.3 = 18,531 kg'] },
  { t: '4. Reboiler C2 (BKU kettle)', rows: [
      ['Shell', '2,665.1', 'Labor cost', '45,550'], ['Front head', '264.9', 'Tube material cost', '4,824'], ['Rear head', '0', 'Material cost (except tubes)', '12,536'],
      ['Bundle', '1,449.0', '', ''], ['Total weight - empty', '4,379.1', 'Total cost (1 shell)', '62,910'], ['Total weight - filled with water', '11,789.1', 'Total cost (all shells)', '62,910']],
    calc: [
      'ไอน้ำ 3 bar: ṁ_steam = 17,689 kg/h',
      'ค่าไอน้ำ = 17,689 kg/h × (1 ตัน / 1,000 kg) × 1,000 บาท/ตัน × 8,000 h/ปี = 141,512,000 บาท/ปี',
      'CO₂ equivalent = 0.15 kg CO₂/kg ไอน้ำ × 17,689 kg/h × 8,000 h/ปี = 21,226,800 kg/ปี ≈ 21,227 ตัน/ปี'] },
  { t: '5. HEATX สำหรับ heat recovery (BEM + bellows)', note: 'ราคาและน้ำหนักจาก EDR รอบสุดท้าย (244 ท่อ ยาว 3.205 m)', rows: [
      ['Shell', '619.8', 'Labor cost', '18,395'], ['Front head', '102.2', 'Tube material cost', '2,309'], ['Rear head', '100.8', 'Material cost (except tubes)', '5,054'],
      ['Bundle', '715.1', '', ''], ['Total weight - empty', '1,537.9', 'Total cost (1 shell)', '25,758'], ['Total weight - filled with water', '2,151.8', 'Total cost (all shells)', '25,758']],
    calc: [
      'ไอน้ำที่ประหยัดได้ที่ MER-HP = 3,110.7 kg/h × (1 ตัน / 1,000 kg) × 1,000 บาท/ตัน × 8,000 h/ปี = 24,885,600 บาท/ปี',
      'น้ำหล่อเย็นที่ลดลงที่ BUR-HP: ṁ_CW = 1,821.5 kW × 3,600 / (4.184 × 10) = 156,723 kg/h → 156,723 ÷ 994.3 = 157.6 m³/h → 157.6 m³/h × 1 บาท/m³ × 8,000 h/ปี = 1,260,971 บาท/ปี',
      'รวมผลประหยัด = 24,885,600 + 1,260,971 = 26,146,571 บาท/ปี ≈ 26.15 ล้านบาท/ปี',
      'CO₂ ที่ลดได้ = (0.15 × 3,110.7 + 0.007 × 156,723) kg/h × 8,000 h/ปี = 12,509,287 kg/ปี ≈ 12,510 ตัน/ปี',
      'ต้นทุนติดตั้ง (Turton): A = π × 0.01905 × 3.205 × 244 = 46.8 m²; log C_p° = 4.3247 − 0.3030 log(46.8) + 0.1634 [log(46.8)]² → C_p° = 18,813 USD (CEPCI 397); C_BM = 18,813 × 3.29 × 800/397 = 124,726 USD × 33.96 บาท/USD = 4.24 ล้านบาท',
      'ระยะคืนทุนอย่างง่าย = 4.24 / 26.15 × 12 ≈ 1.9 เดือน'] },
];
ECO.forEach((e, i) => {
  if (i > 0) b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
  b.push(new Paragraph({ keepNext: true, spacing: { before: 120, after: 80 }, children: [run(e.t, { bold: true })] }));
  b.push(TCAP(`Costs/Weights ของ ${e.t.replace(/^\d\. /, '')} จาก Aspen EDR`));
  b.push(CW(e.rows));
  if (e.note) b.push(P('หมายเหตุ: ' + e.note));
  b.push(new Paragraph({ keepNext: true, spacing: { before: 160, after: 60 }, children: [run('ค่า utility และ CO₂ equivalent (8,000 h/ปี)', { bold: true })] }));
  e.calc.forEach((x) => b.push(BUL(x)));
});

// ---------------- Appendix E: detailed Excel calculations ----------------
const CALC_HEATER = [
  ['1. Heat duty', 'Q = ṁ (H_out − H_in) = 8.949 × (−6,007.7 + 6,211.2) = 1,821.2 kW'],
  ['2. ไอน้ำที่ใช้', 'ṁ_steam = Q / h_fg = 1,821.2 / 2,108 = 0.864 kg/s = 3,110.2 kg/h'],
  ['3. LMTD', 'ΔT₁ = 151.83 − 47.36 = 104.47 K, ΔT₂ = 151.83 − 125.85 = 25.98 K, ΔT_lm = 56.40 K'],
  ['4. พื้นที่โดยประมาณ', 'A_est = 1,821,183 / (1,000 × 1 × 56.40) = 32.29 m² → N_t = 194 ท่อ (L = 2.784 m)'],
  ['5. เลือก shell', 'D_i = 17.25" (438.15 mm), 4 passes → N_t = 215 ท่อ, L/D_i = 6.4, B = 0.6 D_i = 262.9 mm, N_b = 9'],
  ['6. ฝั่ง tube', 'V_t = 1.037 m/s, Re = 58,951, Pr = 4.39, Nu = 272.4 → h_i = 2,323 W/m²K'],
  ['7. ฝั่ง shell', 'G″ = 0.00144 kg/m·s, N_r = 12.3 → h_o (Nusselt) = 13,480 W/m²K'],
  ['8. U และ overdesign', 'U_c = 1,600, U_f = 1,034.1 W/m²K, A_req = 31.22 m², A_real = π × 0.01905 × 2.784 × 215 = 35.82 m² → overdesign 14.7%'],
  ['9. ความดันลด', 'ΔP_t = 0.135 bar (≤ 0.30), ΔP_s (½ × สูตรปกติ ที่ไอขาเข้า V_s = 14.1 m/s) = 0.101 bar (≤ 0.15)'],];
const CALC_COOLER = [
  ['1. Heat duty', 'Q = ṁ C_p ΔT = 3.802 × 2.316 × (459 − 313.15) = 1,284.6 kW'],
  ['2. น้ำหล่อเย็น', 'ṁ_CW = Q / (C_p ΔT) = 1,284.6 / (4.179 × 10) = 30.74 kg/s'],
  ['3. LMTD และ F', 'ΔT₁ = 145.85 K, ΔT₂ = 10 K → ΔT_lm = 50.69 K; R = 14.59, P = 0.064 → F = 0.838, F·ΔT_lm = 42.46 K'],
  ['4. พื้นที่โดยประมาณ', 'A_est = 1,284,638 / (500 × 42.46) = 60.5 m² → N_t ≈ 200 ท่อ (L = 5.064 m) → shell 17.25" (EDR วางท่อได้ 212 ท่อ)'],
  ['5. ฝั่ง tube', 'V_t = 1.498 m/s, Re = 32,565 → h_io = 5,739 W/m²K'],
  ['6. ฝั่ง shell (Kern)', 'V_s = 0.317 m/s → h_o = 863 W/m²K'],
  ['7. U และ overdesign', 'U_c = 733.5, U_f = 553.9 W/m²K, A_req = 54.61 m², A_real = π × 0.01905 × 5.064 × 212 = 64.25 m² → overdesign 17.6%'],
  ['8. ความดันลด', 'ΔP_t = 0.258 bar (≤ 0.30), ΔP_s = 0.110 bar (≤ 0.15)'],];
const CALC_COND = [
  ['1. Heat duty', 'Q_shell = 13,194.3 / 2 = 6,597.2 kW, ṁ_vap = 12.09 kg/s ต่อ shell'],
  ['2. LMTD', 'ΔT₁ = 56.29 − 40.0 = 16.29 K, ΔT₂ = 55.45 − 30.0 = 25.45 K → ΔT_lm = 20.53 K, F = 1'],
  ['3. ฝั่ง tube', 'V_t = 1.097 m/s, Re = 23,685, Pr = 4.87 → h_i = 5,403 W/m²K'],
  ['4. ฝั่ง shell', 'G″ = 0.00171 kg/m·s (L = 4.757 m), N_r = 29.9 → h_o (Nusselt) = 1,930 W/m²K'],
  ['5. U และ overdesign', 'U_c = 1,287.2, U_f = 820.5 W/m²K, A_req = 391.6 m², A_eff = π × 0.01905 × 4.643 × 1,487 = 413.2 m² (L_eff หักความหนา tubesheet) → overdesign 5.5%'],
  ['6. ความดันลด', 'ΔP_t = 0.140 bar; ΔP_s (Kern single segmental) = 0.697 bar × 0.3 (double segmental) = 0.209 bar'],];
const CALC_REB = [
  ['1. Heat duty และไอน้ำ', 'Q = 10,593.3 kW, ṁ_steam = 10,593.3 / 2,155.9 = 4.914 kg/s = 17,689 kg/h'],
  ['2. ΔT', 'ΔT = 133.55 − 69.21 = 64.34 K, F = 1'],
  ['3. Heat flux', 'A_real = π d_o L N_t = π × 0.01905 × 2.64 × 562 = 88.79 m² → q = 119.3 kW/m²'],
  ['4. Critical heat flux', 'P_r = 1.216/80.68 = 0.0151 → q_c1 = 672.8 kW/m², φ_b = 0.213 → q_cb = 143.5 kW/m², q/q_cb = 0.831 > 0.70 (เกินเกณฑ์ของ lecture แต่ EDR ให้ local/critical flux = 0.51 ดู B4.4)'],
  ['5. ฝั่ง shell (เดือด)', 'h_nb (Mostinski) = 6,991, F_b = 1.803, h_nc = 250 → h_o = 12,854 W/m²K'],
  ['6. ฝั่ง tube (ไอน้ำควบแน่น)', 'h_i = 11,800 W/m²K'],
  ['7. U และ overdesign', 'U_c = 4,612, U_f = 1,859.4 W/m²K, A_req = 88.55 m² → overdesign 0.3% (ท่อตรง)'],
  ['8. ความดันลด', 'ΔP_t = 0.177 bar (ไอน้ำควบแน่นในท่อ ใช้สูตรท่อตรงรวม return loss แล้วคูณ ½ ที่ความเร็วไอขาเข้า 56.2 m/s ตามวิธีของ Kern), ΔP_s = 0.065 bar (ใช้ค่าจาก EDR เพราะฝั่ง shell ของ kettle เป็น pool boiling ซึ่งความดันลดส่วนใหญ่เป็น static head ของของเหลว และไม่มีสหสัมพันธ์ใน lecture)'],];
b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
b.push(H(2, 'Appendix E', { center: true }));
b.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [run('รายละเอียดการคำนวณขนาดและ rating ด้วย Excel', { bold: true })] }));
b.push(P('ขั้นตอนการคำนวณด้านล่างใช้วิธีตาม Part A3.1 และ geometry สุดท้ายเดียวกับที่ใช้ rating ใน Aspen EDR ผลสรุปของแต่ละเครื่องและการเปรียบเทียบกับ EDR อยู่ใน Part B'));
b.push(new Paragraph({ keepNext: true, spacing: { before: 200, after: 80 }, children: [run('E.1 Heater MER-HP', { bold: true })] }));
CALC_HEATER.forEach(([a, c]) => b.push(STEP([run(a + ': ', { bold: true }), run(c)])));
b.push(new Paragraph({ keepNext: true, spacing: { before: 200, after: 80 }, children: [run('E.2 Cooler', { bold: true })] }));
CALC_COOLER.forEach(([a, c]) => b.push(STEP([run(a + ': ', { bold: true }), run(c)])));
b.push(new Paragraph({ keepNext: true, spacing: { before: 200, after: 80 }, children: [run('E.3 Condenser C2 (ต่อ 1 shell)', { bold: true })] }));
CALC_COND.forEach(([a, c]) => b.push(STEP([run(a + ': ', { bold: true }), run(c)])));
b.push(new Paragraph({ keepNext: true, spacing: { before: 200, after: 80 }, children: [run('E.4 Reboiler C2', { bold: true })] }));
CALC_REB.forEach(([a, c]) => b.push(STEP([run(a + ': ', { bold: true }), run(c)])));

// ---------------- Appendix F: revisions after consult ----------------
b.push(new Paragraph({ pageBreakBefore: true, children: [] }));
b.push(H(2, 'Appendix F', { center: true }));
b.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [run('สรุปสิ่งที่แก้ไขหลังการ consult กับอาจารย์', { bold: true })] }));
b.push(P('ตารางด้านล่างสรุปสิ่งที่กลุ่มแก้ไขในรายงาน ไฟล์ Excel และไฟล์ Aspen EDR หลังรับคำแนะนำจากการ consult โดยรายละเอียดของแต่ละรอบการปรับแบบอยู่ในตารางขั้นตอนการปรับแบบของแต่ละเครื่องใน Part B และ Part C2'));
b.push(TCAP('สรุปสิ่งที่แก้ไขหลังการ consult'));
b.push(T([
  ['หัวข้อ', 'ก่อนแก้ไข', 'หลังแก้ไข'],
  ['เกณฑ์ overdesign', 'area ratio ≥ 1.10 (overdesign 10–31%)', '10% ± 0.2% (area ratio 1.098–1.102) ทุกเครื่อง ปรับความยาวท่อใน Aspen EDR จนผ่าน'],
  ['Heater MER-HP', 'L 2.85 m, area ratio 1.12, 25,430 USD', 'L 2.784 m, area ratio 1.1004, 25,346 USD'],
  ['Cooler', 'L 5.10 m, area ratio 1.108, 31,682 USD', 'L 5.064 m, area ratio 1.1008, 31,609 USD'],
  ['Condenser C2', 'L 5.00 m, area ratio 1.15, 205,464 USD', 'L 4.757 m, area ratio 1.1003, 202,714 USD'],
  ['Reboiler C2', 'ช่วงตรง 3.20 m, area ratio 1.31, 65,819 USD', 'ช่วงตรง 2.64 m, area ratio 1.1008, 62,910 USD'],
  ['HEATX', '244 ท่อ × 3.30 m, area ratio 1.11, 24,460 USD', '244 ท่อ × 3.205 m, baffle ขาเข้า 385 mm, area ratio 1.0996, 25,758 USD; คืนทุน 1.9 เดือน'],
  ['การเปรียบเทียบ Excel กับ EDR', 'Excel ใช้ความยาวเดิม', 'คำนวณ Excel ใหม่ที่ความยาวเดียวกับ EDR ทุกเครื่อง และใส่ค่า EDR รอบสุดท้ายในทุกตาราง'],
  ['ขั้นตอนการคำนวณ', 'แสดงทีละขั้นในเนื้อหา Part B', 'ย้ายไป Appendix E เนื้อหาหลักเหลือผลสรุป'],
  ['ขั้นตอนการปรับแบบ', 'ไม่มี', 'เพิ่มตารางขั้นตอนการปรับแบบของทุกเครื่อง (สิ่งที่ปรับ ผลใน EDR และเหตุผล)'],
  ['Temperature profile', 'แกน x เป็นภาระความร้อน (Q)', 'แกน x เป็นตำแหน่งตามความยาวเครื่อง (m)'],
  ['ภาคผนวก B และ D', 'TEMA sheet, setting plan และ Costs/Weights ชุดเดิม', 'แทนด้วยผล EDR รอบสุดท้ายของทุกเครื่อง'],
  ['ไฟล์ Excel', 'เกณฑ์ overdesign 10–20%', 'ใส่ค่า EDR รอบสุดท้าย เกณฑ์ 10% ± 0.2% และเพิ่มกราฟ overdesign ของ EDR เทียบเส้นเกณฑ์'],
  ['หน้าปก', 'ไม่มีเลขกลุ่ม', 'เพิ่ม “กลุ่มที่ 8”'],
], [2200, 3200, 3960], { size: 24, left: [0, 1, 2] }));

// =====================================================================
// TOC (from toc.json page map when available)
// =====================================================================
const pageOf = (e) => (TOC[e.text] !== undefined ? String(TOC[e.text]) : '0');
const frontToc = [{ level: 1, text: 'คำนำ', p: 'i' }, { level: 1, text: 'บทคัดย่อ', p: 'ii' }];
const entries = [...frontToc, ...toc.filter((e) => !['คำนำ', 'บทคัดย่อ', 'คำย่อและสัญลักษณ์'].includes(e.text)).map((e) => ({ ...e, p: pageOf(e) }))];
entries.forEach((e) => tocPage.push(new Paragraph({
  spacing: { after: 100, line: 276 },
  indent: { left: e.level === 1 ? 0 : 360 },
  tabStops: [{ type: TabStopType.RIGHT, position: 8640 }],
  children: [run(`${e.text}\t${e.p}`, { size: 30 })],
})));


// ---------- nomenclature ----------
const nomPage = [];
nomPage.push(new Paragraph({ pageBreakBefore: true, alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [run('คำย่อและสัญลักษณ์', { bold: true, size: 36 })] }));
const NT = (rows) => T([['คำย่อ / สัญลักษณ์', 'ความหมาย', 'หน่วย'], ...rows], [2000, 5600, 1760], { left: [1], size: 26 });
nomPage.push(new Paragraph({ spacing: { after: 80 }, children: [run('คำย่อ', { bold: true })] }));
nomPage.push(NT([
  ['EDR', 'Aspen Exchanger Design and Rating โปรแกรม rating เครื่องแลกเปลี่ยนความร้อน', '–'],
  ['TEMA', 'Tubular Exchanger Manufacturers Association; ชนิดเครื่องเขียนเป็นตัวอักษร 3 ตัว (front head / shell / rear head) เช่น AEM, AES, AJM, BKU, BEM', '–'],
  ['LMTD', 'log mean temperature difference ผลต่างอุณหภูมิเฉลี่ยแบบลอการิทึม', 'K'],
  ['MTD', 'mean temperature difference ที่ใช้จริงใน Q = U A MTD เท่ากับ F·ΔT_lm', 'K'],
  ['CW', 'cooling water น้ำหล่อเย็น', '–'],
  ['VF', 'vapor fraction สัดส่วนไอในกระแส', '–'],
  ['FEI', 'fluid-elastic instability การสั่นของท่อจากแรงของไหล', '–'],
  ['CHF', 'critical heat flux ฟลักซ์ความร้อนสูงสุดก่อนเกิด film boiling', 'kW/m²'],
  ['SS / DS', 'single / double segmental baffle', '–'],
  ['BWG', 'Birmingham wire gauge บอกความหนาผนังท่อ', '–'],
  ['CEPCI', 'Chemical Engineering Plant Cost Index ดัชนีปรับราคาอุปกรณ์', '–'],
  ['HAZOP / MOC', 'hazard and operability study / management of change', '–'],
]));
nomPage.push(new Paragraph({ spacing: { before: 200, after: 80 }, children: [run('สัญลักษณ์', { bold: true })] }));
nomPage.push(NT([
  ['Q', 'ภาระความร้อน (heat duty)', 'kW'],
  ['U_c / U_f', 'สัมประสิทธิ์การถ่ายเทความร้อนรวม แบบสะอาด / แบบมี fouling', 'W/m²K'],
  ['h_i, h_io / h_o', 'สัมประสิทธิ์การพาความร้อนฝั่งท่อ (อิงพื้นที่ใน / นอก) / ฝั่ง shell', 'W/m²K'],
  ['A_req, A_real, A_eff', 'พื้นที่ที่ต้องการ / พื้นที่จริงของเครื่อง / พื้นที่ใช้งานจริงใน EDR', 'm²'],
  ['Area ratio', 'A_eff / A_req (1.10 = overdesign 10%)', '–'],
  ['F', 'ตัวแก้ LMTD สำหรับการไหลหลาย pass', '–'],
  ['ΔT₁, ΔT₂, ΔT_lm', 'ผลต่างอุณหภูมิที่ปลายทั้งสองข้าง และ LMTD', 'K'],
  ['ΔP_t / ΔP_s', 'ความดันลดฝั่งท่อ / ฝั่ง shell', 'bar'],
  ['ṁ', 'อัตราการไหลโดยมวล', 'kg/s, kg/h'],
  ['G″', 'condensate loading อัตราการควบแน่นต่อความยาวท่อ ใช้ในสมการ Nusselt', 'kg/m·s'],
  ['d_o, d_i, D_i, D_e', 'เส้นผ่านศูนย์กลางนอก / ในของท่อ, เส้นผ่านศูนย์กลางในของ shell, equivalent diameter', 'mm'],
  ['L, B, P_T', 'ความยาวท่อ, ระยะห่าง baffle, tube pitch', 'm, mm'],
  ['N_t, N_p, N_b, N_r', 'จำนวนท่อ, จำนวน tube pass, จำนวน baffle, จำนวนแถวท่อในแนวดิ่ง', '–'],
  ['V_t / V_s', 'ความเร็วในท่อ / ความเร็วฝั่ง shell', 'm/s'],
  ['Re, Pr, Nu', 'Reynolds, Prandtl, Nusselt number', '–'],
  ['q, q_cb', 'heat flux และ critical heat flux ของมัดท่อ', 'kW/m²'],
  ['h_nb, h_nc, F_b', 'สัมประสิทธิ์ nucleate boiling, natural convection และตัวคูณผลของมัดท่อ', 'W/m²K, –'],
  ['P_c, P_r', 'ความดันวิกฤต และความดันลดรูป (P/P_c)', 'bar, –'],
  ['λ, h_fg', 'ความร้อนแฝงของการกลายเป็นไอ', 'kJ/kg'],
  ['ρ, μ, k', 'ความหนาแน่น, ความหนืด, การนำความร้อน (ตัวห้อย L = ของเหลว, V = ไอ)', 'kg/m³, Pa·s, W/m·K'],
  ['R_fi, R_fo', 'fouling resistance ฝั่งในและนอกท่อ', 'm²·K/W'],
  ['ρV²', 'momentum flux ใช้ตรวจการกัดเซาะที่ nozzle และทางเข้ามัดท่อ', 'kg/m·s²'],
  ['F_BM', 'bare module factor ของ Turton', '–'],
]));
// =====================================================================
const hdr = new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 28 })] })] });
const page = { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440, header: 708 } };
const spaced = (arr) => arr.flatMap((x, i) => (x instanceof Table ? [x, new Paragraph({ spacing: { before: 0, after: 0, line: 240 }, children: [run('', { size: 16 })] })] : [x]));
b.splice(0, b.length, ...spaced(b));
const doc = new Document({
  creator: 'CHE334 group', title: 'CHE334 Heat Exchanger Design Mini-Project',
  styles: { default: { document: { run: { font: FONT, size: 32 } } } },
  sections: [
    { properties: { page }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, page: { ...page, pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN } } }, headers: { default: hdr }, children: [...front, ...tocPage] },
    { properties: { type: SectionType.NEXT_PAGE, page: { ...page, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } } }, headers: { default: hdr }, children: b },
  ],
});
fs.writeFileSync(path.join(DIR, 'toc_entries.json'), JSON.stringify(toc));
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(path.join(DIR, 'CHE334_MiniProject_Report.docx'), buf); console.log('ok tables', nT, 'figs', nF); });
