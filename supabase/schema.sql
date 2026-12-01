-- Calculus Odyssey · skema Supabase
-- Jalankan sekali di Supabase Dashboard → SQL Editor → New query → Run.
-- Satu baris progres (JSON) per akun. Hanya pemilik akun yang bisa membaca/mengubah barisnya.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb not null,
  updated_at timestamptz not null default now(),
  -- batas ukuran agar tabel tidak disalahgunakan sebagai penyimpanan bebas (~1 MB)
  constraint progress_state_size check (pg_column_size(state) < 1000000)
);

comment on table public.progress is 'Progres Calculus Odyssey per pengguna (state aplikasi dalam JSON).';

-- Row Level Security: wajib, karena kunci publishable ada di kode frontend.
alter table public.progress enable row level security;

drop policy if exists "progress: pilih milik sendiri" on public.progress;
drop policy if exists "progress: tambah milik sendiri" on public.progress;
drop policy if exists "progress: ubah milik sendiri" on public.progress;
drop policy if exists "progress: hapus milik sendiri" on public.progress;

create policy "progress: pilih milik sendiri" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "progress: tambah milik sendiri" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progress: ubah milik sendiri" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "progress: hapus milik sendiri" on public.progress
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Hak akses eksplisit (karena "Grant API access to new tables automatically" dimatikan).
revoke all on public.progress from anon;
grant select, insert, update, delete on public.progress to authenticated;

-- updated_at selalu diisi server.
create or replace function public.touch_progress_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists progress_touch on public.progress;
create trigger progress_touch before insert or update on public.progress
  for each row execute function public.touch_progress_updated_at();


-- =====================================================================
-- Pilot (opsional): log kejadian anonim, hanya diisi bila pengguna mencentang persetujuan
-- di halaman "Pilot & Data". Pengguna hanya bisa menambah dan membaca barisnya sendiri;
-- peneliti membaca semua baris lewat Dashboard/SQL Editor (peran service, bukan dari frontend).
-- =====================================================================
create table if not exists public.pilot_events (
  id       bigint generated always as identity primary key,
  user_id  uuid not null references auth.users (id) on delete cascade,
  pid      text not null check (pid ~ '^P-[A-Z0-9]{6}$'),
  at       timestamptz not null,
  type     text not null check (char_length(type) <= 40),
  data     jsonb not null default '{}'::jsonb check (pg_column_size(data) < 4000),
  received timestamptz not null default now()
);
create index if not exists pilot_events_pid_at on public.pilot_events (pid, at);
alter table public.pilot_events enable row level security;
drop policy if exists "pilot: tambah milik sendiri" on public.pilot_events;
drop policy if exists "pilot: baca milik sendiri" on public.pilot_events;
create policy "pilot: tambah milik sendiri" on public.pilot_events
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "pilot: baca milik sendiri" on public.pilot_events
  for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.pilot_events from anon;
grant select, insert on public.pilot_events to authenticated;

-- =====================================================================
-- Kru Kapal (opsional): kelompok belajar kooperatif 3–5 orang dengan target bersama mingguan.
-- Sengaja TANPA papan peringkat: anggota hanya melihat kontribusi kolektif dan status
-- "sudah berkontribusi", bukan urutan skor.
-- =====================================================================
create table if not exists public.crews (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 40),
  code       text not null unique check (code ~ '^[A-Z2-9]{6}$'),
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.crew_members (
  crew_id      uuid not null references public.crews (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 30),
  joined_at    timestamptz not null default now(),
  primary key (crew_id, user_id)
);
-- Satu orang hanya boleh di satu kru pada satu waktu.
create unique index if not exists crew_members_one_crew on public.crew_members (user_id);
create table if not exists public.crew_stats (
  crew_id    uuid not null references public.crews (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  week       text not null check (week ~ '^\d{4}-W\d{2}$'),
  solved     int not null default 0 check (solved between 0 and 5000),
  reviews    int not null default 0 check (reviews between 0 and 5000),
  essays     int not null default 0 check (essays between 0 and 1000),
  minutes    int not null default 0 check (minutes between 0 and 10080),
  updated_at timestamptz not null default now(),
  primary key (crew_id, user_id, week)
);

-- Fungsi bantu tanpa rekursi RLS.
create or replace function public.is_crew_member(p_crew uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.crew_members m where m.crew_id = p_crew and m.user_id = auth.uid());
$$;

alter table public.crews enable row level security;
alter table public.crew_members enable row level security;
alter table public.crew_stats enable row level security;

drop policy if exists "crews: anggota membaca" on public.crews;
create policy "crews: anggota membaca" on public.crews for select to authenticated using (public.is_crew_member(id));

drop policy if exists "crew_members: anggota membaca" on public.crew_members;
drop policy if exists "crew_members: keluar sendiri" on public.crew_members;
create policy "crew_members: anggota membaca" on public.crew_members for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_members: keluar sendiri" on public.crew_members for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "crew_stats: anggota membaca" on public.crew_stats;
drop policy if exists "crew_stats: tulis milik sendiri" on public.crew_stats;
drop policy if exists "crew_stats: ubah milik sendiri" on public.crew_stats;
create policy "crew_stats: anggota membaca" on public.crew_stats for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_stats: tulis milik sendiri" on public.crew_stats for insert to authenticated
  with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_stats: ubah milik sendiri" on public.crew_stats for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));

revoke all on public.crews, public.crew_members, public.crew_stats from anon;
grant select on public.crews to authenticated;
grant select, delete on public.crew_members to authenticated;
grant select, insert, update on public.crew_stats to authenticated;

-- Membuat kru: kode gabung acak 6 karakter, pembuat langsung menjadi anggota.
create or replace function public.create_crew(p_name text, p_display text)
returns public.crews language plpgsql security definer set search_path = '' as $$
declare c public.crews; v_code text; abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if auth.uid() is null then raise exception 'Harus masuk akun'; end if;
  if exists (select 1 from public.crew_members where user_id = auth.uid()) then raise exception 'Kamu sudah tergabung di kru lain'; end if;
  loop
    v_code := '';
    for i in 1..6 loop v_code := v_code || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from public.crews where code = v_code);
  end loop;
  insert into public.crews (name, code, created_by) values (trim(p_name), v_code, auth.uid()) returning * into c;
  insert into public.crew_members (crew_id, user_id, display_name) values (c.id, auth.uid(), trim(p_display));
  return c;
end; $$;

-- Bergabung dengan kode; maksimal 5 anggota.
create or replace function public.join_crew(p_code text, p_display text)
returns public.crews language plpgsql security definer set search_path = '' as $$
declare c public.crews;
begin
  if auth.uid() is null then raise exception 'Harus masuk akun'; end if;
  if exists (select 1 from public.crew_members where user_id = auth.uid()) then raise exception 'Kamu sudah tergabung di kru lain'; end if;
  select * into c from public.crews where code = upper(trim(p_code));
  if c.id is null then raise exception 'Kode kru tidak ditemukan'; end if;
  if (select count(*) from public.crew_members where crew_id = c.id) >= 5 then raise exception 'Kru sudah penuh (maksimal 5 orang)'; end if;
  insert into public.crew_members (crew_id, user_id, display_name) values (c.id, auth.uid(), trim(p_display));
  return c;
end; $$;

revoke all on function public.create_crew(text, text) from public, anon;
revoke all on function public.join_crew(text, text) from public, anon;
grant execute on function public.create_crew(text, text) to authenticated;
grant execute on function public.join_crew(text, text) to authenticated;
grant execute on function public.is_crew_member(uuid) to authenticated;
