-- KubusKita — skema awal. Jalankan di Supabase: SQL Editor → New query → tempel → Run.
-- Semua akses lewat backend (service_role). RLS aktif tanpa policy = klien anon/authenticated ditolak.

create table if not exists classes (
  id uuid primary key,
  name text not null,                 -- "8A"
  school_code text not null,          -- kode sekolah anonim
  created_at timestamptz default now()
);

create table if not exists students (
  id uuid primary key,
  class_id uuid not null references classes(id),
  code_hash text not null unique,     -- sha256(pepper:kode), kode asli tidak disimpan
  alias text not null,                -- "Siswa 07" (tanpa nama asli)
  group_label text,
  diagnostic_done boolean default false,
  last_seen_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists item_sets (
  id uuid primary key,
  student_id uuid not null references students(id) on delete cascade,
  module_id text not null,            -- 'M1'..'M6'
  kind text not null default 'latihan',
  size int not null check (size between 1 and 15),
  plan jsonb not null,
  clean_count int,
  finished_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists item_instances (
  id uuid primary key,
  set_id uuid not null references item_sets(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  module_id text not null,
  template_id text not null,
  level text not null,
  position int not null,
  spec jsonb not null,                -- soal + kunci + pola salah (RAHASIA, tidak dikirim ke klien)
  current_step int not null default 0,
  answers jsonb not null default '{}',
  step_tries jsonb not null default '{}',
  wrong_count int not null default 0,
  hints_used int not null default 0,
  max_hint int not null default 0,
  revealed_count int not null default 0,
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz default now()
);

create table if not exists attempts (
  id bigint generated always as identity primary key,
  instance_id uuid not null references item_instances(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  module_id text not null,
  template_id text not null,
  step text not null,
  answer_raw text,
  correct boolean not null,
  misconception text,
  try_no int not null,
  hints_used int not null default 0,
  time_ms int,
  marks jsonb,
  client_ts timestamptz,
  created_at timestamptz default now()
);

create table if not exists hint_uses (
  id bigint generated always as identity primary key,
  instance_id uuid not null references item_instances(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  level int not null check (level between 1 and 3),
  created_at timestamptz default now()
);

create table if not exists diagnostic_results (
  student_id uuid primary key references students(id) on delete cascade,
  skills jsonb not null,
  created_at timestamptz default now()
);

create table if not exists module_progress (
  student_id uuid references students(id) on delete cascade,
  module_id text not null,
  fading_level int default 1 check (fading_level between 1 and 3),
  good_streak int default 0,
  bad_streak int default 0,
  sets_done int default 0,
  done boolean default false,
  accuracy numeric(4, 3),
  updated_at timestamptz default now(),
  primary key (student_id, module_id)
);

create table if not exists effort_ratings (
  set_id uuid primary key references item_sets(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  module_id text not null,
  rating int not null check (rating between 1 and 9),
  created_at timestamptz default now()
);

create table if not exists self_explanations (
  id bigint generated always as identity primary key,
  student_id uuid not null references students(id) on delete cascade,
  segment_id text not null,
  choice int,
  text text check (char_length(text) <= 280),
  created_at timestamptz default now()
);

create table if not exists test_answers (
  student_id uuid references students(id) on delete cascade,
  kind text not null check (kind in ('pretest', 'posttest')),
  answers jsonb not null,
  duration_ms int,
  created_at timestamptz default now(),
  primary key (student_id, kind)
);

create index if not exists attempts_student_idx on attempts (student_id, id);
create index if not exists instances_set_idx on item_instances (set_id);
create index if not exists sets_student_idx on item_sets (student_id, module_id);

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
