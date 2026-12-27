import type { Metadata } from 'next';
import { IBM_Plex_Sans_Thai, Bai_Jamjuree } from 'next/font/google';
import { SiteNav } from '@/components/SiteNav';
import { BottomNav, SideNav } from '@/components/NavLinks';
import { getSiteSettings } from '@/lib/site-settings';
import './globals.css';

const body = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const display = Bai_Jamjuree({
  subsets: ['thai', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'P.A.N.I.C. — คลังไอเดียโครงงานวิทยาศาสตร์',
  description:
    'คลังไอเดียโครงงานวิทยาศาสตร์และเทคโนโลยีสำหรับนักเรียน ป.4–ม.6 พร้อมวิธีทำ งบประมาณ ระยะเวลา และปฏิทินกิจกรรมที่เปิดรับสมัครจริง',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <html lang="th" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* ป้องกัน flash of wrong theme: รันก่อน paint */}
        <script dangerouslySetInnerHTML={{ __html:
          `try{var t=localStorage.getItem('panic_theme');` +
          `document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}`
        }} />
      </head>
      <body className="font-sans">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2.5 focus:font-medium focus:text-white"
        >
          ข้ามไปยังเนื้อหาหลัก
        </a>

        <header className="sticky top-0 z-30 border-b border-line bg-surface">
          <SiteNav />
        </header>

        <div className="mx-auto flex max-w-6xl gap-8 px-4 py-4 pb-24 sm:py-6 lg:pb-10">
          <SideNav />
          <div className="min-w-0 flex-1">
            <main id="content">{children}</main>

            <footer className="mt-12 border-t border-line pt-5 text-sm text-muted">
              <p>{settings.footer_tagline}</p>
              {settings.footer_author && (
                <p>
                  จัดทำโดย {settings.footer_author}
                  {settings.footer_school && ` ${settings.footer_school}`}
                </p>
              )}
              {settings.footer_powered_by && <p>Powered by {settings.footer_powered_by}</p>}
            </footer>
          </div>
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
