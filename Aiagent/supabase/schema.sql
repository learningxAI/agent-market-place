-- Agent Depot — Supabase schema
-- Run this once in your Supabase project's SQL editor (Project → SQL Editor → New query).

create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES  (one row per auth.users row, created automatically)
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are readable by any signed-in user"
  on public.profiles for select
  using (auth.role() = 'authenticated');

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Automatically create a profile row whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.email),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper used inside RLS policies to check admin status without recursion issues.
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ============================================================
-- LISTINGS
-- ============================================================
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  tagline text not null,
  description text default '',
  category text not null,
  price numeric not null check (price >= 0),
  throughput text default '',
  rating numeric default 0,
  deployments integer default 0,
  status text not null default 'pending' check (status in ('pending', 'live', 'rejected', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.listings enable row level security;

create policy "Anyone can view live listings"
  on public.listings for select
  using (status = 'live' or seller_id = auth.uid() or public.is_admin());

create policy "Signed-in users can create their own listings"
  on public.listings for insert
  with check (auth.uid() = seller_id);

create policy "Sellers and admins can update listings"
  on public.listings for update
  using (seller_id = auth.uid() or public.is_admin());

create policy "Sellers and admins can delete listings"
  on public.listings for delete
  using (seller_id = auth.uid() or public.is_admin());

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists listings_touch_updated_at on public.listings;
create trigger listings_touch_updated_at
  before update on public.listings
  for each row execute procedure public.touch_updated_at();

-- ============================================================
-- CONVERSATIONS  (one per buyer + listing pair)
-- ============================================================
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id)
);

alter table public.conversations enable row level security;

create policy "Participants and admins can view conversations"
  on public.conversations for select
  using (buyer_id = auth.uid() or seller_id = auth.uid() or public.is_admin());

create policy "Buyers can start a conversation"
  on public.conversations for insert
  with check (buyer_id = auth.uid());

-- ============================================================
-- MESSAGES
-- ============================================================
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;

create policy "Participants and admins can view messages"
  on public.messages for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    )
  );

create policy "Participants can send messages"
  on public.messages for insert
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    )
  );

-- Enable realtime updates for chat.
alter publication supabase_realtime add table public.messages;

-- ============================================================
-- REPORTS  (flag a listing for admin review)
-- ============================================================
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;

create policy "Signed-in users can file reports"
  on public.reports for insert
  with check (reporter_id = auth.uid());

create policy "Admins can view and manage reports"
  on public.reports for select
  using (public.is_admin());

create policy "Admins can update reports"
  on public.reports for update
  using (public.is_admin());

-- ============================================================
-- MAKE YOURSELF AN ADMIN
-- Run this AFTER you've signed into the app once with Google
-- (so your profiles row exists), replacing the email below.
-- ============================================================
-- update public.profiles set role = 'admin' where email = 'you@example.com';
