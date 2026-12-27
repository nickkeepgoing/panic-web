'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { hasSupabase } from '@/lib/supabase/config';
import { browserClient } from '@/lib/supabase/browser';
import { Icon } from '@/components/Icon';
import { ThemeToggle } from '@/components/ThemeToggle';

type Auth = { signedIn: boolean; admin: boolean };

/** แถบบน: โลโก้ ช่องค้นหา และบัญชี ส่วนเมนูหลักอยู่ที่ SideNav / BottomNav */
export function SiteNav() {
  const [auth, setAuth] = useState<Auth | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!hasSupabase) { setAuth({ signedIn: false, admin: false }); return; }
    let alive = true;
    (async () => {
      const sb = browserClient();
      const { data: user } = await sb.auth.getUser();
      if (!alive) return;
      if (!user.user) { setAuth({ signedIn: false, admin: false }); return; }
      const { data } = await sb.from('profiles').select('role').eq('id', user.user.id).maybeSingle();
      if (alive) setAuth({ signedIn: true, admin: data?.role === 'editor' || data?.role === 'super_admin' });
    })();
    return () => { alive = false; };
  }, []);

  const round = 'grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink hover:bg-hover';

  return (
    <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
      <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-xl font-bold text-ink">
        <span className="flex h-8 items-center gap-px" aria-hidden>
          <i className="h-4 w-1 rounded-sm bg-sci" />
          <i className="h-5 w-1 rounded-sm bg-tech" />
          <i className="h-6 w-1 rounded-sm bg-engr" />
          <i className="h-5 w-1 rounded-sm bg-envi" />
          <i className="h-4 w-1 rounded-sm bg-soci" />
        </span>
        P.A.N.I.C.
      </Link>

      {pathname !== '/projects' && (
        <form action="/projects" role="search" className="mx-auto hidden w-full max-w-sm md:block">
          <label className="flex h-10 items-center gap-2 rounded-full bg-ground px-4 text-muted focus-within:outline focus-within:outline-2 focus-within:outline-brand">
            <Icon name="search" className="h-5 w-5" />
            <input type="search" name="q" maxLength={80} aria-label="ค้นหาโครงงาน" placeholder="ค้นหาโครงงาน"
              className="min-w-0 flex-1 bg-transparent text-ink outline-none focus-visible:outline-none" />
          </label>
        </form>
      )}

      <div className="ml-auto flex shrink-0 items-center gap-1">
        <ThemeToggle />
        {auth === null ? (
          <span className="block h-11 w-24" aria-hidden />
        ) : auth.signedIn ? (
          <>
            {auth.admin && <Link href="/admin" className={round} aria-label="หน้าผู้ดูแล" title="หน้าผู้ดูแล"><Icon name="shield" /></Link>}
            <Link href="/me" className={round} aria-label="ของฉัน" title="ของฉัน"><Icon name="user" /></Link>
          </>
        ) : (
          <Link href="/login" className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-press">
            เข้าสู่ระบบ
          </Link>
        )}
      </div>
    </div>
  );
}
