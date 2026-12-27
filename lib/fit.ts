import type { Project } from './types';

/** เงื่อนไขตายตัว ไม่ใส่ = ผู้ใช้ไม่ได้จำกัด */
export type Limits = { budgetMax?: number; weeksMax?: number; grade?: [number, number] };

/**
 * ด่านแรกของทุกช่องทางแนะนำ (แบบทดสอบ, AI, ตัวกรองในคลัง) ใช้กฎเดียวกันที่นี่ที่เดียว
 * งบเทียบกับ "ราคาสูงสุด" เพราะ "ไม่เกิน 500 บาท" ต้องแปลว่าไม่มีทางจ่ายเกิน 500
 */
export function fitsGrade(p: Project, grade?: [number, number]) {
  return !grade || (p.grade_max >= grade[0] && p.grade_min <= grade[1]);
}

export function fitsLimits(p: Project, l: Limits) {
  if (l.budgetMax !== undefined && p.budget_max > l.budgetMax) return false;
  if (l.weeksMax !== undefined && p.duration_weeks > l.weeksMax) return false;
  return fitsGrade(p, l.grade);
}
