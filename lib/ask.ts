import { TAG_LABELS, type TagSlug } from './quiz';
import { fitsGrade, fitsLimits, type Limits } from './fit';
import { budgetLabel, type Project } from './types';

export const ASK_MAX_CHARS = 300;

const num = (s: string) => Number(s.replace(/,/g, ''));

/** อ่านงบ เวลา และชั้นเรียนจากข้อความด้วยกฎ ไม่ใช้ AI จึงตรวจสอบได้และกรองได้ก่อนส่งให้ AI */
export function parseLimits(text: string): Limits {
  const t = text.replace(/[๐-๙]/g, (d) => String('๐๑๒๓๔๕๖๗๘๙'.indexOf(d)));
  const out: Limits = {};

  const baht = t.match(/(\d[\d,]*)\s*(?:บาท|฿)/) ?? t.match(/(?:งบ|เงิน)[^\d\n]{0,15}(\d[\d,]*)(?!\s*(?:สัปดาห์|อาทิตย์|เดือน|วัน|คน))/);
  if (/ไม่มี(?:เงิน|งบ)|ไม่(?:อยาก)?(?:ใช้|เสีย)เงิน|ฟรี/.test(t)) out.budgetMax = 0;
  else if (baht) out.budgetMax = num(baht[1]);

  const week = t.match(/(\d+)\s*(?:สัปดาห์|อาทิตย์)/);
  const month = t.match(/(\d+)\s*เดือน/);
  const day = t.match(/(\d+)\s*วัน/);
  if (week) out.weeksMax = Number(week[1]);
  else if (month) out.weeksMax = Number(month[1]) * 4;
  else if (day) out.weeksMax = Math.floor(Number(day[1]) / 7);

  // ม/ป ที่ไม่มีจุดต้องไม่ใช่ท้ายคำอื่น เช่น "เกม 3 มิติ"
  const grade =
    t.match(/(ประถม|มัธยม)(?:ศึกษา)?(?:ปีที่)?\s*([1-6])(?!\d)/) ??
    t.match(/([ปม])\.\s*([1-6])(?!\d)/) ??
    t.match(/(?<![ก-๙])([ปม])\s*([1-6])(?!\d)/);
  if (grade) {
    const g = Number(grade[2]) + (grade[1].startsWith('ม') ? 6 : 0);
    out.grade = [g, g];
  } else if (/ประถม/.test(t)) out.grade = [4, 6];
  else if (/ม(?:ัธยม)?\.?\s*ต้น/.test(t)) out.grade = [7, 9];
  else if (/ม(?:ัธยม)?\.?\s*ปลาย/.test(t)) out.grade = [10, 12];
  return out;
}

/** คำที่นักเรียนน่าจะพิมพ์ → แท็กในคลัง ใช้ตอน AI ยังไม่เปิดหรือเรียกไม่สำเร็จ */
const WORDS: Record<TagSlug, string[]> = {
  electronics: ['อิเล็ก', 'วงจร', 'เซ็นเซอร์', 'เซนเซอร์', 'arduino', 'esp32', 'micro:bit', 'ไฟฟ้า'],
  coding: ['โปรแกรม', 'โค้ด', 'เว็บ', 'แอป', 'คอม', 'python', 'scratch'],
  ai: ['ai', 'เอไอ', 'ปัญญาประดิษฐ์'],
  robotics: ['หุ่นยนต์', 'อัตโนมัติ'],
  biology: ['ชีว', 'สัตว์', 'ต้นไม้', 'พืช'],
  chemistry: ['เคมี', 'สารละลาย'],
  physics: ['ฟิสิกส์', 'แรง', 'พลังงาน'],
  environment: ['สิ่งแวดล้อม', 'ขยะ', 'น้ำ', 'อากาศ', 'ฝุ่น', 'ต้นไม้', 'ธรรมชาติ', 'โลกร้อน'],
  agriculture: ['เกษตร', 'ปลูก', 'อาหาร', 'ผัก', 'พืช', 'ต้นไม้'],
  health: ['สุขภาพ', 'ผู้ป่วย', 'หมอ', 'แพทย์', 'นอน', 'ออกกำลัง'],
  social: ['สังคม', 'ชุมชน', 'พิการ', 'ผู้สูงอายุ', 'แบบสอบถาม'],
  data: ['ข้อมูล', 'สถิติ', 'กราฟ', 'วิเคราะห์'],
  design: ['ออกแบบ', 'วาด', 'ศิลปะ', 'คลิป', 'โปสเตอร์'],
  craft: ['ประดิษฐ์', 'งานฝีมือ', 'diy'],
};

function wordScore(text: string, p: Project) {
  const t = text.toLowerCase();
  const doc = `${p.title} ${p.summary} ${p.category}`.toLowerCase();
  let score = 0;
  for (const [tag, words] of Object.entries(WORDS)) {
    for (const w of words) {
      // คำอังกฤษสั้น ๆ อย่าง ai ต้องไม่ไปตรงกลางคำอื่น เช่น air
      const has = (s: string) => (/^[a-z]+$/.test(w) ? new RegExp(`(?<![a-z])${w}(?![a-z])`).test(s) : s.includes(w));
      if (!has(t)) continue;
      if (has(doc)) score += 2;
      if (p.tags?.includes(tag)) score += 1;
    }
  }
  return score;
}

export type Candidates = { list: Project[]; relaxed: boolean };

/** ตัดเรื่องที่เกินเงื่อนไขออกก่อนเสมอ ถ้าไม่เหลือเลยจึงคืนเรื่องใกล้เคียงพร้อมบอกว่าเกิน (ชั้นเรียนไม่ผ่อนให้) */
export function pickCandidates(text: string, projects: Project[], limits: Limits): Candidates {
  const byWords = (a: Project, b: Project) =>
    wordScore(text, b) - wordScore(text, a) || a.budget_max - b.budget_max || a.duration_weeks - b.duration_weeks;
  const fit = projects.filter((p) => fitsLimits(p, limits)).sort(byWords);
  if (fit.length > 0) return { list: fit.slice(0, 40), relaxed: false };
  return { list: projects.filter((p) => fitsGrade(p, limits.grade)).sort(byWords).slice(0, 40), relaxed: true };
}

export function plainReason(text: string, p: Project) {
  const tags = (p.tags ?? []).map((t) => TAG_LABELS[t as TagSlug]).filter(Boolean).slice(0, 2);
  const lead = wordScore(text, p) > 0 && tags.length ? `เกี่ยวกับ${tags.join('และ')} ` : '';
  return `${lead}ใช้งบ ${budgetLabel(p.budget_min, p.budget_max)} ทำเสร็จในราว ${p.duration_weeks} สัปดาห์`;
}

/** รับเฉพาะเลขที่มีอยู่จริงในรายการ AI จึงแต่งโครงงานที่ไม่มีในคลังขึ้นมาไม่ได้ */
export function readPicks(raw: string, count: number): { index: number; reason: string }[] {
  const json = JSON.parse(raw.replace(/```json|```/g, '').trim());
  const rows = Array.isArray(json) ? json : json?.picks;
  if (!Array.isArray(rows)) throw new Error('AI ตอบผิดรูปแบบ');
  const seen = new Set<number>();
  const out: { index: number; reason: string }[] = [];
  for (const r of rows) {
    const index = Number(r?.no) - 1;
    const reason = typeof r?.reason === 'string' ? r.reason.trim().slice(0, 240) : '';
    if (!Number.isInteger(index) || index < 0 || index >= count || seen.has(index) || !reason) continue;
    seen.add(index);
    out.push({ index, reason });
  }
  // มีคำตอบแต่ใช้ไม่ได้สักข้อ ไม่ใช่ "ไม่มีเรื่องที่ตรง"
  if (rows.length > 0 && out.length === 0) throw new Error('AI ตอบเลขที่ไม่มีในรายการ');
  return out.slice(0, 3);
}
