# Database — KubusKita (Supabase / PostgreSQL)

> **Sumber kebenaran skema: [supabase/migrations/001_init.sql](../supabase/migrations/001_init.sql).** Skema di bawah adalah rancangan awal; versi implementasi menyimpan templat soal di kode Python (bukan tabel `modules`/`item_templates`), menambah kolom `spec`, `answers`, `step_tries`, `good_streak`, `bad_streak`, dan tabel `test_answers` untuk pretest/posttest.

Semua tabel di skema `public`, **RLS aktif tanpa policy untuk `anon`/`authenticated`**. Hanya backend (service role) yang bisa membaca/menulis.

## 1. ERD ringkas
```
classes 1─* students 1─* item_sets 1─* item_instances 1─* attempts
                    │                         └──* hint_uses
                    ├─* diagnostic_results
                    ├─* module_progress
                    ├─* effort_ratings (per item_set)
                    └─* self_explanations
modules 1─* item_templates 1─* item_instances
```

## 2. Skema (migrasi `supabase/migrations/001_init.sql`)
```sql
create extension if not exists pgcrypto;

create table classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,                 -- "7A"
  school_code text not null,          -- kode sekolah anonim, mis. "SMP-A"
  created_at timestamptz default now()
);

create table students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id),
  code_hash text not null unique,     -- sha256(pepper || kode)
  alias text not null,                -- "Siswa 07" (tanpa nama asli)
  group_label text,                   -- untuk desain penelitian: 'uji_coba' | 'lapangan'
  diagnostic_done boolean default false,
  created_at timestamptz default now(),
  last_seen_at timestamptz
);

create table modules (
  id text primary key,                -- 'M0'..'M6'
  title text not null,
  sort_order int not null,
  content jsonb not null,             -- segmen materi
  version int not null default 1
);

create table item_templates (
  id text primary key,                -- 'M6-T03'
  module_id text not null references modules(id),
  level text not null check (level in ('mudah','sedang','sulit','tes')),
  literacy_level text,                -- 'L1'..'L5'
  spec jsonb not null,                -- format di pedoman-konten.md §6
  active boolean default true
);

create table item_sets (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id),
  module_id text not null references modules(id),
  kind text not null default 'latihan' check (kind in ('latihan','pretest','posttest','diagnostik')),
  size int not null check (size between 1 and 15),
  started_at timestamptz default now(),
  finished_at timestamptz
);

create table item_instances (
  id uuid primary key default gen_random_uuid(),
  set_id uuid not null references item_sets(id),
  template_id text not null references item_templates(id),
  position int not null,
  params jsonb not null,              -- nilai parameter (RAHASIA, tidak dikirim ke klien)
  expected jsonb not null,            -- jawaban tiap langkah
  status text not null default 'open' check (status in ('open','done','revealed')),
  created_at timestamptz default now()
);

create table attempts (
  id bigint generated always as identity primary key,
  instance_id uuid not null references item_instances(id),
  student_id uuid not null references students(id),
  step text not null,
  answer_raw text not null,
  correct boolean not null,
  misconception text,                 -- 'MC-S3', ...
  try_no int not null,
  hints_used int not null default 0,
  time_ms int,
  marks jsonb,                        -- label Tandai Info
  client_ts timestamptz,
  created_at timestamptz default now()
);

create table hint_uses (
  id bigint generated always as identity primary key,
  instance_id uuid not null references item_instances(id),
  level int not null check (level between 1 and 3),
  created_at timestamptz default now()
);

create table diagnostic_results (
  student_id uuid primary key references students(id),
  skills jsonb not null,              -- {"perkalian":true,...}
  created_at timestamptz default now()
);

create table module_progress (
  student_id uuid references students(id),
  module_id text references modules(id),
  segments_seen int default 0,
  fading_level int default 1 check (fading_level between 1 and 3), -- 1=contoh lengkap, 2=berlubang, 3=mandiri
  accuracy numeric(4,3),
  done boolean default false,
  updated_at timestamptz default now(),
  primary key (student_id, module_id)
);

create table effort_ratings (
  set_id uuid primary key references item_sets(id),
  student_id uuid not null references students(id),
  rating int not null check (rating between 1 and 9),
  created_at timestamptz default now()
);

create table self_explanations (
  id bigint generated always as identity primary key,
  student_id uuid not null references students(id),
  segment_id text not null,
  choice int,
  text text check (char_length(text) <= 280),
  created_at timestamptz default now()
);

create index on attempts (student_id, created_at);
create index on item_instances (set_id);

-- Kunci semua tabel dari akses langsung klien
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
```

## 3. Aturan fading (disimpan di `module_progress.fading_level`)
| Kondisi | Aksi |
|---|---|
| 2 soal berturut-turut benar tanpa petunjuk | naik 1 level (maks. 3) |
| 2 soal berturut-turut salah atau memakai petunjuk tingkat 3 | turun 1 level (min. 1) |

## 4. Data yang diekspor untuk penelitian
`attempts` + `effort_ratings` + `item_sets(kind)` digabung per siswa (alias saja) → CSV. Tidak ada kolom identitas pribadi.
