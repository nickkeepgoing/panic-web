import type { Metadata } from 'next';
import { ASK_MAX_CHARS } from '@/lib/ask';
import { AskFlow } from '@/components/AskFlow';

export const metadata: Metadata = { title: 'AI ช่วยเลือกโครงงาน — P.A.N.I.C.' };

export default function AskPage({ searchParams }: { searchParams: { q?: string } }) {
  return (
    <div className="mx-auto max-w-2xl">
      <AskFlow initial={String(searchParams.q ?? '').slice(0, ASK_MAX_CHARS)} />
    </div>
  );
}
