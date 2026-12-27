import Link from 'next/link';
import { getCompetitions, getProjects } from '@/lib/data';
import { getCareers } from '@/lib/career-data';
import { CAREER_QUIZ } from '@/lib/career-quiz';
import { ProjectCard } from '@/components/ProjectCard';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Icon, type IconName } from '@/components/Icon';
import { CATEGORY_ORDER, categoryStyle } from '@/lib/categories';
import { ASK_MAX_CHARS } from '@/lib/ask';
import { daysLeft, type Competition } from '@/lib/types';

export const revalidate = 60;

const FEED_SIZE = 8;

export default async function HomePage() {
  const [projects, competitions, careers] = await Promise.all([getProjects(), getCompetitions(), getCareers()]);
  const open = competitions.filter((c) => daysLeft(c.close_at) >= 0).slice(0, 3);
  const feed = projects.slice(0, FEED_SIZE);
  const cats = CATEGORY_ORDER.filter((name) => projects.some((p) => p.category === name));

  return (
    <div className="flex justify-center gap-8">
      <div className="-mx-4 flex min-w-0 max-w-[600px] flex-1 flex-col gap-4 sm:mx-0">
        <h1 className="sr-only">P.A.N.I.C. หาโครงงานที่ทำได้จริง</h1>

        {/* ช่องพิมพ์แบบโพสต์ — ทางเข้าหลักของเว็บ ส่งข้อความต่อไปให้ AI เลือกโครงงาน */}
        <section className="border-y border-line bg-surface p-4 sm:rounded-card sm:border">
          <form action="/ask" className="flex items-center gap-3">
            <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white sm:grid"><Icon name="spark" /></span>
            <input name="q" required minLength={3} maxLength={ASK_MAX_CHARS} aria-label="บอก AI ว่าอยากทำโครงงานแบบไหน"
              placeholder="อยากทำโครงงานแบบไหน" autoComplete="off"
              className="h-12 min-w-0 flex-1 rounded-full bg-ground px-4 sm:px-5 text-base text-ink outline-none placeholder:text-muted" />
            <button className="min-h-[44px] shrink-0 rounded-full bg-brand px-4 font-semibold text-white hover:bg-brand-press">ถาม AI</button>
          </form>
          <div className="mt-3 grid grid-cols-3 gap-1 border-t border-line pt-2">
            <Shortcut href="/quiz" icon="quiz" label="แบบทดสอบ" />
            <Shortcut href="/career" icon="career" label="หาอาชีพ" />
            <Shortcut href="/calendar" icon="calendar" label="ปฏิทิน" />
          </div>
        </section>

        {/* หมวดหมู่แบบวงกลม เลื่อนซ้ายขวาได้ */}
        {cats.length > 0 && (
          <nav aria-label="หมวดหมู่โครงงาน" className="border-y border-line bg-surface sm:rounded-card sm:border">
            <ul className="no-scrollbar flex gap-2 overflow-x-auto px-3 py-4">
              {cats.map((name) => {
                const c = categoryStyle(name);
                return (
                  <li key={name} className="shrink-0">
                    <Link href={`/projects?cat=${encodeURIComponent(name)}`} className="flex w-20 flex-col items-center gap-2 text-center text-sm text-ink">
                      <span className={`rounded-full border-2 p-[3px] ${c.ring}`}>
                        <span className={`grid h-14 w-14 place-items-center rounded-full ${c.bar}`}><CategoryIcon name={name} className="h-7 w-7" /></span>
                      </span>
                      {name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <h2 className="sr-only">โครงงานล่าสุด</h2>
        {feed.map((p, i) => (
          <div key={p.id} className="flex flex-col gap-4">
            <ProjectCard project={p} feed />
            {i === 1 && <div className="flex flex-col gap-4 xl:hidden"><Extras open={open} careers={careers.length} /></div>}
          </div>
        ))}

        {feed.length === 0 ? (
          <p className="border-y border-line bg-surface p-6 text-muted sm:rounded-card sm:border">ยังไม่มีโครงงานในคลัง</p>
        ) : (
          <Link href="/projects" className="mx-4 grid min-h-[48px] place-items-center rounded-lg bg-brand-light font-semibold text-brand-deep hover:underline sm:mx-0">
            ดูโครงงานทั้งหมด {projects.length} เรื่อง
          </Link>
        )}
      </div>

      <aside className="hidden w-72 shrink-0 xl:block">
        <div className="sticky top-20 flex flex-col gap-4"><Extras open={open} careers={careers.length} /></div>
      </aside>
    </div>
  );
}

function Shortcut({ href, icon, label }: { href: string; icon: IconName; label: string }) {
  return (
    <Link href={href} className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted hover:bg-hover">
      <Icon name={icon} className="h-5 w-5 text-brand" />{label}
    </Link>
  );
}

function Extras({ open, careers }: { open: Competition[]; careers: number }) {
  const box = 'border-y border-line bg-surface p-4 sm:rounded-card sm:border';
  return (
    <>
      <section className={box}>
        <h2 className="font-display text-base font-semibold text-ink">กิจกรรมที่เปิดรับสมัคร</h2>
        {open.length === 0 ? (
          <p className="mt-1 text-sm text-muted">ตอนนี้ยังไม่มีกิจกรรมที่เปิดรับ</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-3">
            {open.map((c) => {
              const left = daysLeft(c.close_at);
              return (
                <li key={c.id} className="text-sm">
                  <Link href="/calendar" className="font-medium text-ink hover:underline">{c.name}</Link>
                  <p className={left <= 7 ? 'text-alert' : 'text-muted'}>{left === 0 ? 'ปิดรับวันนี้' : `เหลือ ${left} วัน`}</p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className={box}>
        <h2 className="font-display text-base font-semibold text-ink">ยังไม่รู้ว่าอยากเป็นอะไร</h2>
        <p className="mt-1 text-sm text-muted">ตอบ {CAREER_QUIZ.length} ข้อ ใช้เวลาราว 3 นาที แล้วดูอาชีพที่เหมาะจาก {careers} อาชีพ</p>
        <Link href="/career" className="mt-3 grid min-h-[44px] place-items-center rounded-lg bg-brand-light text-sm font-semibold text-brand-deep hover:underline">เริ่มค้นหาอาชีพ</Link>
      </section>
    </>
  );
}
