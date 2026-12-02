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
  type     text not null check (char_length(type) between 1 and 40),
  data     jsonb not null default '{}'::jsonb check (pg_column_size(data) < 4000),
  received timestamptz not null default now()
);
create index if not exists pilot_events_pid_at on public.pilot_events (pid, at);
-- Untuk predikat RLS user_id = auth.uid() dan kaskade hapus akun (tanpa pemindaian penuh).
create index if not exists pilot_events_user_at on public.pilot_events (user_id, at desc);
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
  name       text not null check (char_length(trim(name)) between 2 and 40),
  -- 32 karakter, sama dengan generator di create_crew (tanpa I, O, 0, 1 agar tidak tertukar).
  code       text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  -- Pembuat boleh menghapus akunnya tanpa membubarkan kru: kolom menjadi null.
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.crew_members (
  crew_id      uuid not null references public.crews (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 30),
  joined_at    timestamptz not null default now(),
  primary key (crew_id, user_id)
);
-- Satu orang hanya boleh di satu kru pada satu waktu.
create unique index if not exists crew_members_one_crew on public.crew_members (user_id);
create table if not exists public.crew_stats (
  crew_id    uuid not null references public.crews (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  week       text not null check (week ~ '^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$'),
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

-- Anti-papan-peringkat ditegakkan di basis data, bukan hanya di tampilan: setiap orang hanya bisa
-- membaca baris statistiknya sendiri. Anggota lain hanya mendapat agregat lewat crew_week_summary().
drop policy if exists "crew_stats: anggota membaca" on public.crew_stats;
drop policy if exists "crew_stats: baca milik sendiri" on public.crew_stats;
drop policy if exists "crew_stats: tulis milik sendiri" on public.crew_stats;
drop policy if exists "crew_stats: ubah milik sendiri" on public.crew_stats;
create policy "crew_stats: baca milik sendiri" on public.crew_stats for select to authenticated using ((select auth.uid()) = user_id);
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
  if char_length(coalesce(trim(p_name), '')) not between 2 and 40 then raise exception 'Nama kru harus 2–40 karakter'; end if;
  if char_length(coalesce(trim(p_display), '')) not between 1 and 30 then raise exception 'Nama panggilan harus 1–30 karakter'; end if;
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
  if coalesce(upper(trim(p_code)), '') !~ '^[A-HJ-NP-Z2-9]{6}$' then raise exception 'Kode kru harus 6 karakter (huruf tanpa I/O, angka 2–9)'; end if;
  if char_length(coalesce(trim(p_display), '')) not between 1 and 30 then raise exception 'Nama panggilan harus 1–30 karakter'; end if;
  if exists (select 1 from public.crew_members where user_id = auth.uid()) then raise exception 'Kamu sudah tergabung di kru lain'; end if;
  -- FOR UPDATE mengantrekan dua permintaan gabung ke kru yang sama, sehingga hitungan anggota
  -- di bawah selalu melihat hasil commit sebelumnya (kru tidak bisa terisi lebih dari 5 orang).
  select * into c from public.crews where code = upper(trim(p_code)) for update;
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


-- =====================================================================
-- Kru Kapal: fitur kolaborasi (jalankan ulang seluruh skrip ini untuk memperbarui).
-- Semua tabel memakai pola yang sama: anggota kru boleh membaca, setiap orang hanya boleh
-- menulis atau mengubah barisnya sendiri. Tidak ada obrolan bebas: hanya penjelasan konsep
-- (dinilai teman dengan rubrik) dan petunjuk dari templat.
-- =====================================================================
alter table public.crew_stats add column if not exists misc jsonb not null default '{}'::jsonb check (pg_column_size(misc) < 2000);

create table if not exists public.crew_posts (
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  topic text not null check (char_length(topic) <= 30),
  body text not null check (char_length(body) between 40 and 1200),
  created_at timestamptz not null default now()
);
create table if not exists public.crew_ratings (
  post_id uuid not null references public.crew_posts (id) on delete cascade,
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  correct boolean not null default false,
  ordered boolean not null default false,
  example boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create table if not exists public.crew_quiz (
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  qid text not null check (char_length(qid) <= 40),
  seed int,
  round smallint not null default 1 check (round between 1 and 3),
  created_at timestamptz not null default now()
);
create table if not exists public.crew_quiz_answers (
  quiz_id uuid not null references public.crew_quiz (id) on delete cascade,
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  round smallint not null check (round between 1 and 2),
  choice smallint not null check (choice between 0 and 7),
  created_at timestamptz not null default now(),
  primary key (quiz_id, user_id, round)
);
create table if not exists public.crew_chain (
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  qid text not null check (char_length(qid) <= 40),
  seed int,
  created_at timestamptz not null default now()
);
create table if not exists public.crew_chain_steps (
  chain_id uuid not null references public.crew_chain (id) on delete cascade,
  step smallint not null check (step between 0 and 9),
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  ok boolean not null default false,
  answer text check (char_length(answer) <= 200),
  updated_at timestamptz not null default now(),
  primary key (chain_id, step)
);
create table if not exists public.crew_help (
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  qid text not null check (char_length(qid) <= 40),
  seed int,
  topic text not null check (char_length(topic) <= 30),
  reason smallint not null check (reason between 0 and 9),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.crew_hints (
  help_id uuid not null references public.crew_help (id) on delete cascade,
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  template smallint not null check (template between 0 and 19),
  formula text check (char_length(formula) <= 40),
  created_at timestamptz not null default now(),
  primary key (help_id, user_id, template)
);
create table if not exists public.crew_bank (
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  q jsonb not null check (pg_column_size(q) < 16000),
  created_at timestamptz not null default now()
);
create table if not exists public.crew_sessions (
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  starts_at timestamptz not null default now(),
  minutes smallint not null default 25 check (minutes between 5 and 90),
  created_at timestamptz not null default now()
);
create table if not exists public.crew_presence (
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (crew_id, user_id)
);

alter table public.crew_posts enable row level security;
drop policy if exists "crew_posts: anggota membaca" on public.crew_posts;
drop policy if exists "crew_posts: tambah milik sendiri" on public.crew_posts;
drop policy if exists "crew_posts: ubah milik sendiri" on public.crew_posts;
drop policy if exists "crew_posts: hapus milik sendiri" on public.crew_posts;
create policy "crew_posts: anggota membaca" on public.crew_posts for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_posts: tambah milik sendiri" on public.crew_posts for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_posts: ubah milik sendiri" on public.crew_posts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_posts: hapus milik sendiri" on public.crew_posts for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_posts from anon;
grant select, insert, update, delete on public.crew_posts to authenticated;

alter table public.crew_ratings enable row level security;
drop policy if exists "crew_ratings: anggota membaca" on public.crew_ratings;
drop policy if exists "crew_ratings: tambah milik sendiri" on public.crew_ratings;
drop policy if exists "crew_ratings: ubah milik sendiri" on public.crew_ratings;
drop policy if exists "crew_ratings: hapus milik sendiri" on public.crew_ratings;
create policy "crew_ratings: anggota membaca" on public.crew_ratings for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_ratings: tambah milik sendiri" on public.crew_ratings for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_ratings: ubah milik sendiri" on public.crew_ratings for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_ratings: hapus milik sendiri" on public.crew_ratings for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_ratings from anon;
grant select, insert, update, delete on public.crew_ratings to authenticated;

alter table public.crew_quiz enable row level security;
drop policy if exists "crew_quiz: anggota membaca" on public.crew_quiz;
drop policy if exists "crew_quiz: tambah milik sendiri" on public.crew_quiz;
drop policy if exists "crew_quiz: ubah milik sendiri" on public.crew_quiz;
drop policy if exists "crew_quiz: hapus milik sendiri" on public.crew_quiz;
create policy "crew_quiz: anggota membaca" on public.crew_quiz for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_quiz: tambah milik sendiri" on public.crew_quiz for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_quiz: ubah milik sendiri" on public.crew_quiz for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_quiz: hapus milik sendiri" on public.crew_quiz for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_quiz from anon;
grant select, insert, update, delete on public.crew_quiz to authenticated;

alter table public.crew_quiz_answers enable row level security;
drop policy if exists "crew_quiz_answers: anggota membaca" on public.crew_quiz_answers;
drop policy if exists "crew_quiz_answers: tambah milik sendiri" on public.crew_quiz_answers;
drop policy if exists "crew_quiz_answers: ubah milik sendiri" on public.crew_quiz_answers;
drop policy if exists "crew_quiz_answers: hapus milik sendiri" on public.crew_quiz_answers;
create policy "crew_quiz_answers: anggota membaca" on public.crew_quiz_answers for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_quiz_answers: tambah milik sendiri" on public.crew_quiz_answers for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_quiz_answers: ubah milik sendiri" on public.crew_quiz_answers for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_quiz_answers: hapus milik sendiri" on public.crew_quiz_answers for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_quiz_answers from anon;
grant select, insert, update, delete on public.crew_quiz_answers to authenticated;

alter table public.crew_chain enable row level security;
drop policy if exists "crew_chain: anggota membaca" on public.crew_chain;
drop policy if exists "crew_chain: tambah milik sendiri" on public.crew_chain;
drop policy if exists "crew_chain: ubah milik sendiri" on public.crew_chain;
drop policy if exists "crew_chain: hapus milik sendiri" on public.crew_chain;
create policy "crew_chain: anggota membaca" on public.crew_chain for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_chain: tambah milik sendiri" on public.crew_chain for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_chain: ubah milik sendiri" on public.crew_chain for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_chain: hapus milik sendiri" on public.crew_chain for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_chain from anon;
grant select, insert, update, delete on public.crew_chain to authenticated;

alter table public.crew_chain_steps enable row level security;
drop policy if exists "crew_chain_steps: anggota membaca" on public.crew_chain_steps;
drop policy if exists "crew_chain_steps: tambah milik sendiri" on public.crew_chain_steps;
drop policy if exists "crew_chain_steps: ubah milik sendiri" on public.crew_chain_steps;
drop policy if exists "crew_chain_steps: hapus milik sendiri" on public.crew_chain_steps;
create policy "crew_chain_steps: anggota membaca" on public.crew_chain_steps for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_chain_steps: tambah milik sendiri" on public.crew_chain_steps for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_chain_steps: ubah milik sendiri" on public.crew_chain_steps for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_chain_steps: hapus milik sendiri" on public.crew_chain_steps for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_chain_steps from anon;
grant select, insert, update, delete on public.crew_chain_steps to authenticated;

alter table public.crew_help enable row level security;
drop policy if exists "crew_help: anggota membaca" on public.crew_help;
drop policy if exists "crew_help: tambah milik sendiri" on public.crew_help;
drop policy if exists "crew_help: ubah milik sendiri" on public.crew_help;
drop policy if exists "crew_help: hapus milik sendiri" on public.crew_help;
create policy "crew_help: anggota membaca" on public.crew_help for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_help: tambah milik sendiri" on public.crew_help for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_help: ubah milik sendiri" on public.crew_help for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_help: hapus milik sendiri" on public.crew_help for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_help from anon;
grant select, insert, update, delete on public.crew_help to authenticated;

alter table public.crew_hints enable row level security;
drop policy if exists "crew_hints: anggota membaca" on public.crew_hints;
drop policy if exists "crew_hints: tambah milik sendiri" on public.crew_hints;
drop policy if exists "crew_hints: ubah milik sendiri" on public.crew_hints;
drop policy if exists "crew_hints: hapus milik sendiri" on public.crew_hints;
create policy "crew_hints: anggota membaca" on public.crew_hints for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_hints: tambah milik sendiri" on public.crew_hints for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_hints: ubah milik sendiri" on public.crew_hints for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_hints: hapus milik sendiri" on public.crew_hints for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_hints from anon;
grant select, insert, update, delete on public.crew_hints to authenticated;

alter table public.crew_bank enable row level security;
drop policy if exists "crew_bank: anggota membaca" on public.crew_bank;
drop policy if exists "crew_bank: tambah milik sendiri" on public.crew_bank;
drop policy if exists "crew_bank: ubah milik sendiri" on public.crew_bank;
drop policy if exists "crew_bank: hapus milik sendiri" on public.crew_bank;
create policy "crew_bank: anggota membaca" on public.crew_bank for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_bank: tambah milik sendiri" on public.crew_bank for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_bank: ubah milik sendiri" on public.crew_bank for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_bank: hapus milik sendiri" on public.crew_bank for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_bank from anon;
grant select, insert, update, delete on public.crew_bank to authenticated;

alter table public.crew_sessions enable row level security;
drop policy if exists "crew_sessions: anggota membaca" on public.crew_sessions;
drop policy if exists "crew_sessions: tambah milik sendiri" on public.crew_sessions;
drop policy if exists "crew_sessions: ubah milik sendiri" on public.crew_sessions;
drop policy if exists "crew_sessions: hapus milik sendiri" on public.crew_sessions;
create policy "crew_sessions: anggota membaca" on public.crew_sessions for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_sessions: tambah milik sendiri" on public.crew_sessions for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_sessions: ubah milik sendiri" on public.crew_sessions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_sessions: hapus milik sendiri" on public.crew_sessions for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_sessions from anon;
grant select, insert, update, delete on public.crew_sessions to authenticated;

alter table public.crew_presence enable row level security;
drop policy if exists "crew_presence: anggota membaca" on public.crew_presence;
drop policy if exists "crew_presence: tambah milik sendiri" on public.crew_presence;
drop policy if exists "crew_presence: ubah milik sendiri" on public.crew_presence;
drop policy if exists "crew_presence: hapus milik sendiri" on public.crew_presence;
create policy "crew_presence: anggota membaca" on public.crew_presence for select to authenticated using (public.is_crew_member(crew_id));
create policy "crew_presence: tambah milik sendiri" on public.crew_presence for insert to authenticated with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_presence: ubah milik sendiri" on public.crew_presence for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id));
create policy "crew_presence: hapus milik sendiri" on public.crew_presence for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.crew_presence from anon;
grant select, insert, update, delete on public.crew_presence to authenticated;

-- Ronde kuis kru boleh dimajukan oleh anggota mana pun (bukan hanya pembuatnya), lewat fungsi ini.
create or replace function public.advance_crew_quiz(p_quiz uuid, p_round smallint)
returns void language plpgsql security definer set search_path = '' as $$
declare v_crew uuid;
begin
  select crew_id into v_crew from public.crew_quiz where id = p_quiz;
  if v_crew is null or not public.is_crew_member(v_crew) then raise exception 'Bukan anggota kru'; end if;
  update public.crew_quiz set round = greatest(round, least(p_round, 3)) where id = p_quiz;
end; $$;
revoke all on function public.advance_crew_quiz(uuid, smallint) from public, anon;
grant execute on function public.advance_crew_quiz(uuid, smallint) to authenticated;

-- Penilai tidak boleh menilai penjelasannya sendiri.
drop policy if exists "crew_ratings: tambah milik sendiri" on public.crew_ratings;
create policy "crew_ratings: tambah milik sendiri" on public.crew_ratings for insert to authenticated
  with check ((select auth.uid()) = user_id and public.is_crew_member(crew_id)
    and not exists (select 1 from public.crew_posts p where p.id = post_id and p.user_id = (select auth.uid())));


-- =====================================================================
-- Pengerasan (aman dijalankan ulang). Bagian ini juga memperbarui basis data yang sudah
-- memakai versi skrip sebelumnya, karena "create table if not exists" tidak mengubah tabel lama.
-- =====================================================================

-- 1) Pembuat kru menghapus akun → kru tetap hidup (created_by menjadi null).
alter table public.crews alter column created_by drop not null;
alter table public.crews drop constraint if exists crews_created_by_fkey;
alter table public.crews add constraint crews_created_by_fkey
  foreign key (created_by) references auth.users (id) on delete set null;

-- 2) Validasi teks dan format. NOT VALID: berlaku untuk data baru tanpa menggagalkan skrip bila
--    ada baris lama yang tidak memenuhi; validasi penuh dicoba di blok DO di bawah.
alter table public.crews drop constraint if exists crews_name_check;
alter table public.crews add constraint crews_name_check check (char_length(trim(name)) between 2 and 40) not valid;
alter table public.crews drop constraint if exists crews_code_check;
alter table public.crews add constraint crews_code_check check (code ~ '^[A-HJ-NP-Z2-9]{6}$') not valid;
alter table public.crew_members drop constraint if exists crew_members_display_name_check;
alter table public.crew_members add constraint crew_members_display_name_check check (char_length(trim(display_name)) between 1 and 30) not valid;
alter table public.crew_stats drop constraint if exists crew_stats_week_check;
alter table public.crew_stats add constraint crew_stats_week_check check (week ~ '^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$') not valid;
alter table public.pilot_events drop constraint if exists pilot_events_type_check;
alter table public.pilot_events add constraint pilot_events_type_check check (char_length(type) between 1 and 40) not valid;
do $$
declare t text; k text;
begin
  for t, k in values ('crews', 'crews_name_check'), ('crews', 'crews_code_check'), ('crew_members', 'crew_members_display_name_check'),
                     ('crew_stats', 'crew_stats_week_check'), ('pilot_events', 'pilot_events_type_check') loop
    begin
      execute format('alter table public.%I validate constraint %I', t, k);
    exception when check_violation then
      raise notice 'Ada baris lama di % yang melanggar %; aturan tetap berlaku untuk data baru.', t, k;
    end;
  end loop;
end $$;

-- 3) updated_at selalu dari jam server (nilai kiriman klien ditimpa), termasuk jalur upsert.
drop trigger if exists crew_stats_touch on public.crew_stats;
create trigger crew_stats_touch before insert or update on public.crew_stats
  for each row execute function public.touch_progress_updated_at();
drop trigger if exists crew_chain_steps_touch on public.crew_chain_steps;
create trigger crew_chain_steps_touch before insert or update on public.crew_chain_steps
  for each row execute function public.touch_progress_updated_at();

-- 4) Kru tanpa anggota dihapus otomatis agar tidak menjadi data yatim yang mengunci kodenya.
create or replace function public.drop_empty_crew()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.crews c
   where c.id = old.crew_id
     and not exists (select 1 from public.crew_members m where m.crew_id = old.crew_id);
  return null;
end; $$;
revoke all on function public.drop_empty_crew() from public, anon, authenticated;
drop trigger if exists crew_members_drop_empty on public.crew_members;
create trigger crew_members_drop_empty after delete on public.crew_members
  for each row execute function public.drop_empty_crew();
-- Bersihkan kru yatim yang sudah terlanjur ada.
delete from public.crews c where not exists (select 1 from public.crew_members m where m.crew_id = c.id);

-- 5) Ringkasan mingguan kru: HANYA agregat + status "sudah berkontribusi" per anggota.
--    Urutan anggota tetap (joined_at), bukan berdasarkan skor; coalesce agar anggota tanpa baris
--    statistik bernilai false, bukan null. Statistik anggota yang sudah keluar tidak dihitung.
create or replace function public.crew_week_summary(p_crew uuid, p_week text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  if auth.uid() is null or not public.is_crew_member(p_crew) then raise exception 'Bukan anggota kru'; end if;
  if p_week is null or p_week !~ '^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$' then raise exception 'Format minggu tidak valid'; end if;
  with m as (
    select user_id, joined_at from public.crew_members where crew_id = p_crew
  ), s as (
    select st.user_id, st.solved, st.reviews, st.essays, st.minutes, st.misc
      from public.crew_stats st join m on m.user_id = st.user_id
     where st.crew_id = p_crew and st.week = p_week
  ), fam as (
    select e.key as fam, count(*) as members,
           sum(case when e.value ~ '^\d{1,6}$' then e.value::int else 0 end) as total
      from s cross join lateral jsonb_each_text(s.misc) e
     group by e.key
  )
  select jsonb_build_object(
    'week', p_week,
    'totals', (select jsonb_build_object('solved', coalesce(sum(solved), 0), 'reviews', coalesce(sum(reviews), 0),
                                         'essays', coalesce(sum(essays), 0), 'minutes', coalesce(sum(minutes), 0)) from s),
    'members', coalesce((select jsonb_agg(jsonb_build_object('user_id', m.user_id, 'has_contributed', coalesce(s.solved, 0) >= 5)
                                          order by m.joined_at asc, m.user_id)
                           from m left join s on s.user_id = m.user_id), '[]'::jsonb),
    'misc', coalesce((select jsonb_agg(jsonb_build_object('fam', fam, 'members', members, 'total', total)
                                       order by members desc, total desc, fam) from fam), '[]'::jsonb)
  ) into v;
  return v;
end; $$;
revoke all on function public.crew_week_summary(uuid, text) from public, anon;
grant execute on function public.crew_week_summary(uuid, text) to authenticated;

