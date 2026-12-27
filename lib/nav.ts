/**
 * รายการเมนู แหล่งเดียวที่ใช้ร่วมกันทั้งเมนูข้าง (จอกว้าง) และแถบล่าง (มือถือ)
 * ไม่มี 'use client' เพราะ server component ต้องอ่านค่านี้ได้ตรง ๆ
 * tab = อยู่ในแถบล่างของมือถือ ซึ่งวางได้สบายไม่เกิน 5 ปุ่ม
 */
export const NAV = [
  { href: '/', label: 'หน้าแรก', short: 'หน้าแรก', icon: 'home', tab: true },
  { href: '/projects', label: 'คลังโครงงาน', short: 'ค้นหา', icon: 'search', tab: true },
  { href: '/ask', label: 'AI ช่วยเลือก', short: 'ถาม AI', icon: 'spark', tab: true },
  { href: '/quiz', label: 'แบบทดสอบ', short: 'แบบทดสอบ', icon: 'quiz', tab: false },
  { href: '/career', label: 'ค้นหาอาชีพ', short: 'อาชีพ', icon: 'career', tab: false },
  { href: '/calendar', label: 'ปฏิทินกิจกรรม', short: 'ปฏิทิน', icon: 'calendar', tab: true },
  { href: '/me', label: 'ของฉัน', short: 'ฉัน', icon: 'user', tab: true },
] as const;

export function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}
