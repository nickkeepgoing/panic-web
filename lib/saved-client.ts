import { hasSupabase } from './supabase/config';
import { browserClient } from './supabase/browser';

type Saved = { signedIn: boolean; ids: Set<string> };
let cache: Promise<Saved> | null = null;

/** โหลดรายการที่บันทึกครั้งเดียวต่อการเปิดเว็บ แล้วใช้ร่วมกันทุกการ์ดในฟีด */
export function loadSaved(): Promise<Saved> {
  cache ??= (async () => {
    if (!hasSupabase) return { signedIn: false, ids: new Set<string>() };
    const sb = browserClient();
    const { data } = await sb.auth.getSession();
    const uid = data.session?.user.id;
    if (!uid) return { signedIn: false, ids: new Set<string>() };
    const { data: rows } = await sb.from('saved_projects').select('project_id').eq('user_id', uid);
    return { signedIn: true, ids: new Set((rows ?? []).map((r) => r.project_id as string)) };
  })().catch(() => { cache = null; return { signedIn: false, ids: new Set<string>() }; });
  return cache;
}
