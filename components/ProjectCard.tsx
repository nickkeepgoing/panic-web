import Link from 'next/link';
import Image from 'next/image';
import { CardActions } from '@/components/CardActions';
import { CategoryIcon } from '@/components/CategoryIcon';
import { categoryStyle } from '@/lib/categories';
import { splitTitle } from '@/lib/title';
import { DIFFICULTY_TH, budgetLabel, type Project } from '@/lib/types';

/** feed = โพสต์ในหน้าแรก (รูปใหญ่ มีปุ่มบันทึก/แชร์) ปกติ = การ์ดในตารางของคลัง */
export function ProjectCard({ project, feed = false }: { project: Project; feed?: boolean }) {
  const c = categoryStyle(project.category);
  const { title, school } = splitTitle(project.title);
  const href = `/projects/${project.slug}`;

  const cover = (
    <div className={`relative w-full overflow-hidden ${!feed ? 'aspect-[3/2]' : project.cover_url ? 'aspect-[4/3]' : 'aspect-[5/2]'} ${project.cover_url ? 'bg-ground' : c.bar}`}>
      {project.cover_url ? (
        <Image src={project.cover_url} alt="" fill className="object-cover"
          sizes={feed ? '(max-width: 640px) 100vw, 600px' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'} />
      ) : (
        <span className="grid h-full place-items-center"><CategoryIcon name={project.category} className="h-20 w-20" /></span>
      )}
    </div>
  );

  const facts = (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink">
      <li>{budgetLabel(project.budget_min, project.budget_max)}</li>
      <li>{project.duration_weeks} สัปดาห์</li>
      <li>ระดับ{DIFFICULTY_TH[project.difficulty]}</li>
    </ul>
  );

  const heading = (
    <h3 className={`font-display font-semibold leading-snug text-ink ${feed ? 'text-lg' : 'line-clamp-3 text-base'}`}>
      {/* ลิงก์ยืดคลุมทั้งการ์ด ปุ่มบันทึก/แชร์ลอยอยู่เหนือกว่าด้วย z-10 */}
      <Link href={href} className="after:absolute after:inset-0">{title}</Link>
    </h3>
  );

  if (feed) {
    return (
      <article className="relative overflow-hidden border-y border-line bg-surface sm:rounded-card sm:border">
        <header className="flex items-center gap-3 px-4 py-3">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${c.bar}`}><CategoryIcon name={project.category} className="h-5 w-5" /></span>
          <div className="min-w-0 leading-snug">
            <p className="truncate font-semibold text-ink">{school ?? 'P.A.N.I.C.'}</p>
            <p className="text-sm text-muted">{project.category}</p>
          </div>
        </header>
        {cover}
        <div className="flex flex-col gap-2 px-4 py-4">
          {heading}
          {project.summary && <p className="line-clamp-2 text-muted">{project.summary}</p>}
          {facts}
        </div>
        <CardActions id={project.id} slug={project.slug} title={title} />
      </article>
    );
  }

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface hover:border-muted">
      {cover}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 pt-2 text-sm text-muted">{project.category}</p>
          <CardActions id={project.id} slug={project.slug} title={title} compact />
        </div>
        {heading}
        {school && <p className="truncate text-sm text-muted">{school}</p>}
        <div className="mt-auto pt-2">{facts}</div>
      </div>
    </article>
  );
}
