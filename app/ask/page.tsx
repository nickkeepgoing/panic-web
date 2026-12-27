import type { Metadata } from 'next';
import { AskFlow } from '@/components/AskFlow';

export const metadata: Metadata = { title: 'AI ช่วยเลือกโครงงาน — P.A.N.I.C.' };

export default function AskPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <AskFlow />
    </div>
  );
}
