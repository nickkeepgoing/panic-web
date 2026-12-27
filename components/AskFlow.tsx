'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { ProjectCard } from '@/components/ProjectCard';
import { ASK_MAX_CHARS } from '@/lib/ask';
import type { Limits } from '@/lib/fit';
import { gradeLabel, type Project } from '@/lib/types';

type Result = { ai: boolean; relaxed: boolean; limits: Limits; picks: { project: Project; reason: string }[] };

const EXAMPLES = [
  'มีงบ 500 บาท สนใจเรื่องสุขภาพ อยู่ ม.5',
  'อยากทำเรื่องสิ่งแวดล้อม มีเวลา 2 เดือน งบ 1,500 บาท',
  'ชอบเขียนโปรแกรมกับ AI อยากได้เรื่องที่ไม่ยาก',
];

export function AskFlow() {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const hintId = useId();

  async function ask() {
    const value = text.trim();
    if (value.length < 3) { setError('พิมพ์บอกสิ่งที่สนใจสักนิดก่อน'); return; }
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: value }),
      });
      if (res.status === 429) setError('ถามถี่เกินไป รอสัก 1 นาทีแล้วลองใหม่');
      else if (!res.ok) setError('ค้นหาไม่สำเร็จ ลองใหม่อีกครั้ง');
      else setResult(await res.json());
    } catch {
      setError('ต่ออินเทอร์เน็ตไม่ได้ ตรวจสัญญาณแล้วลองใหม่');
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-bold leading-snug text-ink">AI ช่วยเลือกโครงงาน</h1>
        <p className="max-w-prose text-muted">พิมพ์บอกสิ่งที่ชอบ งบ เวลา และชั้นเรียน แล้วรับโครงงานจากคลังไม่เกิน 3 เรื่องพร้อมเหตุผล</p>
      </div>

      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void ask(); }}>
        <label htmlFor="ask-text" className="text-sm font-medium text-ink">อยากทำโครงงานแบบไหน</label>
        <textarea
          id="ask-text"
          rows={3}
          maxLength={ASK_MAX_CHARS}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-describedby={hintId}
          placeholder="เช่น มีงบ 500 บาท ชอบต้นไม้ มีเวลา 1 เดือน"
          className="w-full rounded-card border border-line bg-surface p-4 text-base text-ink outline-none focus:border-brand"
        />
        <p id={hintId} className="text-sm text-muted">
          อย่าพิมพ์ชื่อจริง เบอร์โทร หรือข้อมูลส่วนตัว เพราะข้อความจะถูกส่งให้บริการ AI ภายนอก
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((x) => (
            <button key={x} type="button" onClick={() => { setText(x); setError(''); }}
              className="min-h-[44px] rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm text-muted hover:border-brand hover:text-brand-deep">
              {x}
            </button>
          ))}
        </div>
        <button type="submit" disabled={busy}
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-brand px-6 font-medium text-white hover:bg-brand-deep disabled:opacity-60 sm:w-fit">
          {busy ? 'กำลังเลือกโครงงาน…' : 'ช่วยเลือกให้หน่อย'}
        </button>
        {error && <p role="alert" className="text-sm font-medium text-alert">{error}</p>}
      </form>

      <div aria-live="polite">{result && <Results result={result} />}</div>
    </div>
  );
}

function Results({ result }: { result: Result }) {
  const { limits: l } = result;
  const chips = [
    l.budgetMax === undefined ? 'งบ: ไม่ได้ระบุ' : `งบไม่เกิน ${l.budgetMax.toLocaleString('th-TH')} บาท`,
    l.weeksMax === undefined ? 'เวลา: ไม่ได้ระบุ' : `เวลาไม่เกิน ${l.weeksMax} สัปดาห์`,
    l.grade === undefined ? 'ชั้นเรียน: ไม่ได้ระบุ' : `ชั้น ${l.grade[0] === l.grade[1] ? gradeLabel(l.grade[0], l.grade[0]).split(' – ')[0] : gradeLabel(...l.grade)}`,
  ];

  return (
    <section className="flex flex-col gap-5">
      <h2 className="font-display text-2xl font-bold text-ink">โครงงานที่เลือกให้</h2>
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>ระบบอ่านเงื่อนไขได้ว่า</span>
        {chips.map((c) => <span key={c} className="rounded-md border border-line bg-surface px-2.5 py-1">{c}</span>)}
      </div>

      {!result.ai && result.picks.length > 0 && (
        <p className="rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">
          ตอนนี้ AI ไม่พร้อมใช้งาน รายการนี้มาจากการจับคู่คำที่พิมพ์กับข้อมูลในคลังแทน
        </p>
      )}
      {result.relaxed && result.picks.length > 0 && (
        <p className="rounded-lg border border-engr/40 bg-engr/5 px-4 py-3 text-sm text-ink">
          ไม่มีเรื่องที่อยู่ในงบและเวลาที่บอกทั้งหมด รายการด้านล่างเป็นเรื่องใกล้เคียงที่เกินเงื่อนไข
        </p>
      )}

      {result.picks.length === 0 ? (
        <p className="text-muted">ยังไม่มีโครงงานสำหรับชั้นเรียนนี้ <Link href="/projects" className="text-brand-deep underline">ดูคลังทั้งหมด</Link></p>
      ) : (
        <ol className="flex flex-col gap-6">
          {result.picks.map(({ project, reason }) => (
            <li key={project.id} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-5">
              <ProjectCard project={project} />
              <div>
                <p className="text-sm font-medium text-ink">ทำไมถึงเลือกเรื่องนี้</p>
                <p className="mt-1 text-muted">{reason}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
