-- Run this entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  school_name text not null,
  school_address text not null,
  contact_person text not null,
  contact_phone text not null,
  contact_email text not null,
  male_student_name text not null,
  male_student_class text not null,
  male_student_address text not null,
  female_student_name text not null,
  female_student_class text not null,
  female_student_address text not null
);

create table if not exists public.project_registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  contact_person text not null,
  contact_phone text not null,
  contact_email text not null,
  institution text not null,
  project_title text not null,
  project_description text not null,
  member1_name text not null,
  member1_class text not null,
  member2_name text not null,
  member2_class text not null,
  member3_name text not null,
  member3_class text not null,
  member4_name text,
  member4_class text
);

create table if not exists public.roborace_registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  race_team_name text not null,
  race_robot_name text not null,
  race_contact_phone text not null,
  race_contact_email text not null,
  race_institution text not null,
  race_member1_name text not null,
  race_member1_class text not null,
  race_member2_name text,
  race_member2_class text,
  race_member3_name text,
  race_member3_class text
);

create table if not exists public.registrations_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.registrations enable row level security;
alter table public.registrations_admins enable row level security;

-- The public website writes registrations through /api/register using a server-only
-- service-role key. No public SELECT, INSERT, UPDATE or DELETE policies are granted.

drop policy if exists "Admins can read registrations" on public.registrations;
create policy "Admins can read registrations"
on public.registrations for select
to authenticated
using (
  exists (
    select 1 from public.registrations_admins a
    where a.user_id = (select auth.uid())
  )
);

drop policy if exists "Admins can read own admin record" on public.registrations_admins;
create policy "Admins can read own admin record"
on public.registrations_admins for select
to authenticated
using (user_id = (select auth.uid()));

alter table public.project_registrations enable row level security;

drop policy if exists "Admins can read project registrations" on public.project_registrations;
create policy "Admins can read project registrations"
on public.project_registrations for select
to authenticated
using (
  exists (
    select 1 from public.registrations_admins a
    where a.user_id = (select auth.uid())
  )
);

alter table public.roborace_registrations enable row level security;

drop policy if exists "Admins can read roborace registrations" on public.roborace_registrations;
create policy "Admins can read roborace registrations"
on public.roborace_registrations for select
to authenticated
using (
  exists (
    select 1 from public.registrations_admins a
    where a.user_id = (select auth.uid())
  )
);

-- Do not create public UPDATE or DELETE policies for either table.

-- Feedback table
create table if not exists public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  school_name text not null,
  feedback text
);

alter table public.feedbacks enable row level security;

drop policy if exists "Admins can read feedbacks" on public.feedbacks;
create policy "Admins can read feedbacks"
on public.feedbacks for select
to authenticated
using (
  exists (
    select 1 from public.registrations_admins a
    where a.user_id = (select auth.uid())
  )
);

-- Migration: reduce project_registrations to 3 members (drop member4), make member2 required
alter table public.project_registrations
  alter column member2_name set not null,
  alter column member2_class set not null,
  alter column member3_name drop not null,
  alter column member3_class drop not null;

alter table public.project_registrations
  drop column if exists member4_name,
  drop column if exists member4_class;

-- Migration: make roborace member2 required, keep member3 optional
alter table public.roborace_registrations
  alter column race_member2_name set not null,
  alter column race_member2_class set not null;
