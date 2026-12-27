/** ชื่อในคลังมักเขียนเป็น "โครงงาน… โรงเรียน…" แยกออกจากกันเพื่อโชว์โรงเรียนเป็นเจ้าของโพสต์ ข้อมูลเดิมไม่เปลี่ยน */
export function splitTitle(full: string): { title: string; school: string | null } {
  const m = full.trim().match(/^(.+)\s(โรงเรียน\s*\S.*)$/s);
  const title = (m ? m[1] : full).trim().replace(/^โครงงาน\s*(?=\S)/, '').trim();
  return { title: title || full, school: m ? m[2].replace(/^โรงเรียน\s+/, 'โรงเรียน').trim() : null };
}
