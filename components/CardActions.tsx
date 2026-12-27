'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { loadSaved } from '@/lib/saved-client';

/** บันทึกและแชร์ อยู่บนการ์ดเลย ไม่ต้องเข้าไปหน้ารายละเอียดก่อน */
export function CardActions({ id, slug, title, compact = false }: { id: string; slug: string; title: string; compact?: boolean }) {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    let alive = true;
    loadSaved().then((s) => { if (alive) { setSignedIn(s.signedIn); setSaved(s.ids.has(id)); } });
    return () => { alive = false; };
  }, [id]);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(''), 2500);
    return () => clearTimeout(t);
  }, [note]);

  async function toggleSave() {
    if (!signedIn) { router.push(`/login?next=${encodeURIComponent(`/projects/${slug}`)}`); return; }
    const next = !saved;
    setBusy(true);
    setSaved(next);
    const ok = await fetch('/api/save', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ projectId: id, action: next ? 'save' : 'remove' }),
    }).then((r) => r.ok, () => false);
    setBusy(false);
    if (!ok) { setSaved(!next); setNote('บันทึกไม่สำเร็จ'); return; }
    const s = await loadSaved();
    if (next) s.ids.add(id); else s.ids.delete(id);
    setNote(next ? 'บันทึกแล้ว' : 'เอาออกแล้ว');
  }

  async function share() {
    const url = `${window.location.origin}/projects/${slug}`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setNote('คัดลอกลิงก์แล้ว'); }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setNote('แชร์ไม่สำเร็จ');
    }
  }

  const btn = `relative z-10 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-sm font-medium hover:bg-hover ${compact ? 'w-11' : 'flex-1'}`;
  return (
    <div className={`flex items-center ${compact ? '' : 'gap-1 border-t border-line px-2 py-1'}`}>
      <button type="button" onClick={toggleSave} disabled={busy} aria-pressed={saved} aria-label={compact ? (saved ? 'เอาออกจากที่บันทึก' : 'บันทึก') : undefined}
        className={`${btn} ${saved ? 'text-brand' : 'text-muted'}`}>
        <Icon name="save" filled={saved} />{!compact && (saved ? 'บันทึกแล้ว' : 'บันทึก')}
      </button>
      {!compact && (
        <button type="button" onClick={share} className={`${btn} text-muted`}><Icon name="share" />แชร์</button>
      )}
      <span role="status" className={note ? 'fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm text-surface lg:bottom-8' : 'sr-only'}>{note}</span>
    </div>
  );
}
