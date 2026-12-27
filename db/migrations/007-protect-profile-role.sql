-- ปิดช่องโหว่: เดิม policy own_profile ให้ผู้ใช้แก้แถวของตัวเองได้ทุกคอลัมน์ รวมถึง role
-- นักเรียนจึงตั้งตัวเองเป็น super_admin ผ่าน API ได้โดยตรง
-- RLS คุมได้ระดับแถว ไม่ใช่ระดับคอลัมน์ จึงต้องคุมด้วยสิทธิ์รายคอลัมน์แทน
--
-- รันครั้งเดียวใน Supabase SQL Editor  รันซ้ำได้ไม่เสียหาย
-- หลังรันแล้ว การแต่งตั้งแอดมินทำได้จาก Supabase Dashboard เหมือนเดิม

revoke insert, update on table profiles from anon, authenticated;
grant insert (id, display_name, grade_level, school_name, bio, avatar_url) on profiles to authenticated;
grant update (id, display_name, grade_level, school_name, bio, avatar_url) on profiles to authenticated;

-- ตรวจว่ามีใครเป็นแอดมินอยู่บ้าง ถ้ามีชื่อที่ไม่รู้จักให้เปลี่ยน role กลับเป็น student
select p.id, p.display_name, p.role, u.email, p.created_at
from profiles p join auth.users u on u.id = p.id
where p.role <> 'student'
order by p.created_at;
