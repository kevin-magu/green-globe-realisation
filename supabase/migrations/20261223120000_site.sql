-- Green Globe Realisation: admin accounts, site content, applications,
-- messages and newsletter sign-ups. Run once in the Supabase SQL editor, or
-- with `supabase db push`. Then run `npm run db:seed` to load the content.
--
-- Every table has row level security on. Only the ggr_app role gets a policy,
-- so Supabase's public API keys can neither read nor write anything here.

-- Admin accounts --------------------------------------------------------------
-- owner (everything, including accounts) > editor (content, applications and
-- messages) > writer (stories and news only).
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  display_name text not null check (char_length(display_name) between 2 and 80),
  title text not null default '' check (char_length(title) <= 80),
  bio text not null default '' check (char_length(bio) <= 600),
  role text not null check (role in ('owner', 'editor', 'writer')),
  -- scrypt, stored as "<salt hex>:<hash hex>"
  password_hash text not null,
  active boolean not null default true,
  created_by uuid references public.team_members (id) on delete set null,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

-- Failed sign-ins, for throttling. Only the email typed is kept, never an IP.
create table if not exists public.auth_failures (
  id bigint generated always as identity primary key,
  email text not null,
  created_at timestamptz not null default now()
);
create index if not exists auth_failures_email_idx on public.auth_failures (email, created_at desc);

-- Photos ----------------------------------------------------------------------
-- Published photos, served by /api/media/[id]. Resized in the browser first.
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp')),
  bytes bytea not null,
  size_bytes int not null check (size_bytes between 1 and 4194304),
  width int not null check (width > 0),
  height int not null check (height > 0),
  alt text not null default '' check (char_length(alt) <= 300),
  credit text not null default '' check (char_length(credit) <= 200),
  credit_url text not null default '' check (char_length(credit_url) <= 500),
  uploaded_by uuid references public.team_members (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists media_created_idx on public.media (created_at desc);

-- Content ---------------------------------------------------------------------
create table if not exists public.programmes (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  -- programId on the old PHP site, so that old links still work
  legacy_id int unique,
  name text not null check (char_length(name) between 2 and 120),
  tagline text not null default '' check (char_length(tagline) <= 300),
  body text not null default '' check (char_length(body) <= 6000),
  objectives text[] not null default '{}',
  image text check (char_length(image) <= 300),
  image_alt text not null default '' check (char_length(image_alt) <= 300),
  position int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  legacy_id int unique,
  programme text not null references public.programmes (slug) on update cascade,
  title text not null check (char_length(title) between 2 and 200),
  status text not null default 'planned' check (status in ('planned', 'ongoing', 'complete')),
  location text not null default '' check (char_length(location) <= 160),
  summary text not null default '' check (char_length(summary) <= 500),
  body text not null default '' check (char_length(body) <= 8000),
  -- [{"value": "700+", "label": "Seedlings planted"}]
  stats jsonb not null default '[]'::jsonb check (jsonb_typeof(stats) = 'array'),
  -- [{"src": "/photos/x.jpg", "alt": "..."}], the first one is the cover
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  featured boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_order_idx on public.projects (position, created_at desc);

-- Stories and news share one table and one editor.
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('story', 'news')),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  legacy_id int unique,
  programme text references public.programmes (slug) on update cascade on delete set null,
  title text not null default '' check (char_length(title) <= 200),
  dek text not null default '' check (char_length(dek) <= 400),
  location text not null default '' check (char_length(location) <= 160),
  -- Tiptap JSON, cleaned before it is stored. No raw HTML is kept.
  body jsonb not null default '{"type":"doc","content":[]}'::jsonb check (jsonb_typeof(body) = 'object'),
  cover jsonb check (cover is null or jsonb_typeof(cover) = 'object'),
  gallery jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array'),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  author_id uuid references public.team_members (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_public_idx on public.posts (kind, status, published_at desc);

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  name text not null check (char_length(name) between 2 and 120),
  role text not null default '' check (char_length(role) <= 120),
  bio text not null default '' check (char_length(bio) <= 4000),
  photo text check (char_length(photo) <= 300),
  linkedin text not null default '' check (char_length(linkedin) <= 300),
  twitter text not null default '' check (char_length(twitter) <= 300),
  position int not null default 0,
  updated_at timestamptz not null default now()
);

-- Forms -----------------------------------------------------------------------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^GGR-[A-Z0-9]{6}$'),
  kind text not null check (kind in ('volunteer', 'partner', 'organisation')),
  status text not null default 'new' check (status in ('new', 'approved', 'declined')),
  -- The volunteer, or the contact person at the organisation
  name text not null check (char_length(name) between 2 and 160),
  organisation text check (char_length(organisation) <= 200),
  email text not null check (char_length(email) between 5 and 254),
  phone text check (char_length(phone) <= 40),
  -- The other answers, by field name
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  -- Photo or logo. Private: shown only to signed-in editors.
  image bytea check (image is null or octet_length(image) <= 900000),
  image_type text check (image_type in ('image/jpeg', 'image/png', 'image/webp')),
  handled_by uuid references public.team_members (id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists applications_status_idx on public.applications (status, created_at desc);
-- One live application of each kind per email address.
create unique index if not exists applications_one_each_idx
  on public.applications (kind, email) where status <> 'declined';

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  topic text not null check (topic in ('general', 'donation', 'partnership', 'membership', 'media')),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'new' check (status in ('new', 'answered')),
  handled_by uuid references public.team_members (id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists messages_status_idx on public.messages (status, created_at desc);

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) between 5 and 254),
  created_at timestamptz not null default now()
);

-- Access ----------------------------------------------------------------------
-- The website signs in as ggr_app, which can read and write these tables and
-- nothing else. Set its password once, by hand, outside version control:
--   alter role ggr_app with login password '<long random value>';
do $$
declare t text;
begin
  if not exists (select 1 from pg_roles where rolname = 'ggr_app') then
    create role ggr_app nologin noinherit;
  end if;
  grant usage on schema public to ggr_app;
  foreach t in array array['team_members', 'auth_failures', 'media', 'programmes', 'projects', 'posts',
                           'people', 'applications', 'messages', 'subscribers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on public.%I to ggr_app', t);
    execute format('drop policy if exists ggr_app_all on public.%I', t);
    execute format('create policy ggr_app_all on public.%I for all to ggr_app using (true) with check (true)', t);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on public.%I from anon, authenticated', t);
    end if;
  end loop;
  grant usage, select on all sequences in schema public to ggr_app;
end
$$;
