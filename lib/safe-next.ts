/**
 * ค่า ?next= มาจาก URL ซึ่งใครก็แก้ได้ จึงยอมให้พาไปเฉพาะหน้าในเว็บนี้
 * กัน javascript:… , //evil.com และ .evil.com ที่ต่อท้าย origin แล้วกลายเป็นเว็บอื่น
 */
export function safeNext(next: string | null | undefined, fallback = '/me'): string {
  if (!next || !/^\/(?![/\\])/.test(next) || /[\u0000-\u001f\\]/.test(next)) return fallback;
  return next;
}
