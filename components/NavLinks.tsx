'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { NAV, isActive } from '@/lib/nav';

// ไอคอนที่ทึบแล้วยังดูออก ตัวอื่นมีเส้นข้างในซึ่งจะหายไป
const FILLABLE: string[] = ['home', 'spark', 'user'];

/** จอกว้าง: เมนูไอคอนด้านซ้าย หน้าแอดมินมีเมนูของตัวเองจึงไม่แสดงซ้อน */
export function SideNav() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;
  return (
    <aside className="hidden w-56 shrink-0 lg:block">
      <nav className="sticky top-20 flex flex-col gap-1" aria-label="เมนูหลัก">
        {NAV.map((n) => {
          const on = isActive(pathname, n.href);
          return (
            <Link key={n.href} href={n.href} aria-current={on ? 'page' : undefined}
              className={`flex min-h-[48px] items-center gap-3 rounded-xl px-3 hover:bg-hover ${on ? 'font-semibold text-ink' : 'text-ink/80'}`}>
              <span className={on ? 'text-brand' : 'text-muted'}><Icon name={n.icon} filled={on && FILLABLE.includes(n.icon)} /></span>
              {n.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

/** มือถือและแท็บเล็ต: แถบเมนูล่าง กดด้วยนิ้วโป้งถึง */
export function BottomNav() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;
  return (
    <nav aria-label="เมนูหลัก" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {NAV.filter((n) => n.tab).map((n) => {
          const on = isActive(pathname, n.href);
          return (
            <li key={n.href}>
              <Link href={n.href} aria-current={on ? 'page' : undefined}
                className={`flex h-14 flex-col items-center justify-center gap-0.5 text-xs leading-none ${on ? 'font-semibold text-brand' : 'text-muted'}`}>
                <Icon name={n.icon} filled={on && FILLABLE.includes(n.icon)} />
                {n.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
