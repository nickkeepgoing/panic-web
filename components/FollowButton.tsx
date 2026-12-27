'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { hasSupabase } from '@/lib/supabase/config';
import { browserClient } from '@/lib/supabase/browser';

/** ติดตามกิจกรรม เพื่อให้เว็บเตือนเมื่อเหลือไม่เกิน 7 วันก่อนปิดรับ (ดูรายการได้ที่หน้า "ของฉัน") */
export function FollowButton({ competitionId }: { competitionId: string }) {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [following, setFollowing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!hasSupabase) return;
    let alive = true;
    (async () => {
      const sb = browserClient();
      // getSession อ่านจากเครื่อง ไม่ยิงเน็ตซ้ำทุกการ์ด สิทธิ์จริงตรวจที่ RLS ของฐานข้อมูล
      const { data } = await sb.auth.getSession();
      const uid = data.session?.user.id;
      if (!alive || !uid) return;
      setUserId(uid);
      const { data: row } = await sb.from('competition_follows').select('competition_id')
        .eq('user_id', uid).eq('competition_id', competitionId).maybeSingle();
      if (alive) setFollowing(Boolean(row));
    })();
    return () => { alive = false; };
  }, [competitionId]);

  async function toggle() {
    if (!userId) { router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`); return; }
    setBusy(true);
    setError('');
    const table = browserClient().from('competition_follows');
    const { error: e } = following
      ? await table.delete().eq('user_id', userId).eq('competition_id', competitionId)
      : await table.insert({ user_id: userId, competition_id: competitionId });
    setBusy(false);
    if (e) { setError('บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง'); return; }
    setFollowing(!following);
  }

  return (
    <div className="mt-2 flex flex-col gap-1">
      <button type="button" onClick={toggle} disabled={busy} aria-pressed={following}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-line px-4 text-sm font-medium text-brand-deep hover:border-brand hover:bg-brand-light disabled:opacity-60">
        {following ? 'ติดตามแล้ว กดเพื่อเลิก' : 'ติดตามวันปิดรับ'}
      </button>
      {error && <p role="alert" className="text-sm text-alert">{error}</p>}
    </div>
  );
}
