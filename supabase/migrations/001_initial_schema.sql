create extension if not exists pgcrypto;

create type public.roadmap_status as enum ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'PAUSED', 'ARCHIVED');
create type public.task_status as enum ('INBOX', 'READY', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'POSTPONED', 'CANCELLED');
create type public.project_role as enum ('OWNER', 'EDITOR', 'VIEWER');

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '', timezone text not null default 'UTC',
  daily_available_minutes integer not null default 240 check (daily_available_minutes between 0 and 1440),
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.goals (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 240), description text not null default '',
  category text not null default '', start_date date, target_date date,
  status public.roadmap_status not null default 'NOT_STARTED', priority smallint not null default 3 check (priority between 1 and 5),
  progress numeric(5,2) not null default 0 check (progress between 0 and 100), sort_order integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (start_date is null or target_date is null or start_date <= target_date)
);
create table public.roadmap_phases (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 240), description text not null default '',
  start_date date, end_date date, status public.roadmap_status not null default 'NOT_STARTED', sort_order integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (start_date is null or end_date is null or start_date <= end_date)
);
create table public.milestones (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  phase_id uuid not null references public.roadmap_phases(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 240), description text not null default '',
  target_date date, status public.roadmap_status not null default 'NOT_STARTED', sort_order integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.tasks (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  milestone_id uuid references public.milestones(id) on delete set null,
  title text not null check (length(trim(title)) between 1 and 240), description text not null default '',
  estimated_minutes integer check (estimated_minutes between 1 and 1440), actual_minutes integer check (actual_minutes between 0 and 100000),
  priority smallint not null default 3 check (priority between 1 and 5), deadline timestamptz,
  status public.task_status not null default 'INBOX', tags text[] not null default '{}', completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.calendar_events (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 240), description text not null default '',
  starts_at timestamptz not null, ends_at timestamptz not null, source_task_id uuid references public.tasks(id) on delete set null,
  event_kind text not null default 'BLOCK', metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check (starts_at < ends_at)
);
create table public.routines (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, description text not null default '', schedule jsonb not null default '{}'::jsonb, enabled boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.routine_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  routine_id uuid not null references public.routines(id) on delete cascade, occurred_on date not null,
  completed boolean not null default true, note text not null default '', created_at timestamptz not null default now(), unique (routine_id, occurred_on)
);
create table public.ai_plans (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  local_date date not null, timezone text not null, status text not null default 'DRAFT',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (user_id, local_date)
);
create table public.ai_plan_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid not null references public.ai_plans(id) on delete cascade, task_id uuid references public.tasks(id) on delete set null,
  title text not null, starts_at timestamptz not null, ends_at timestamptz not null, rationale text not null default '',
  sort_order integer not null default 0, check (starts_at < ends_at)
);
create table public.ai_plan_versions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid not null references public.ai_plans(id) on delete cascade, version integer not null,
  actor text not null default 'USER', snapshot jsonb not null, created_at timestamptz not null default now(), unique (plan_id, version)
);
create table public.daily_reviews (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  local_date date not null, answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (user_id, local_date)
);
create table public.weekly_reviews (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null, answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (user_id, week_start)
);
create table public.progress_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null, goal_id uuid references public.goals(id) on delete set null,
  kind text not null, amount numeric, occurred_at timestamptz not null default now(), metadata jsonb not null default '{}'::jsonb
);
create table public.obsidian_imports (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  idempotency_key text not null, source_name text not null, status text not null default 'PREVIEW',
  report jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(), unique (user_id, idempotency_key)
);
create table public.shared_projects (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null, description text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.project_members (
  project_id uuid not null references public.shared_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, role public.project_role not null default 'VIEWER',
  invited_by uuid references auth.users(id), joined_at timestamptz not null default now(), primary key (project_id, user_id)
);
create table public.project_tasks (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.shared_projects(id) on delete cascade,
  title text not null, description text not null default '', assigned_to uuid references auth.users(id) on delete set null,
  status public.task_status not null default 'INBOX', due_at timestamptz, created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create index goals_user_status_idx on public.goals(user_id, status);
create index phases_goal_idx on public.roadmap_phases(goal_id);
create index milestones_phase_idx on public.milestones(phase_id);
create index tasks_user_status_deadline_idx on public.tasks(user_id, status, deadline);
create index events_user_time_idx on public.calendar_events(user_id, starts_at, ends_at);
create index routine_logs_user_date_idx on public.routine_logs(user_id, occurred_on);
create index project_tasks_project_idx on public.project_tasks(project_id, status);

create function public.same_owner_parent() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'roadmap_phases' and not exists (select 1 from public.goals p where p.id = new.goal_id and p.user_id = new.user_id) then
    raise exception 'parent ownership mismatch' using errcode = '23514';
  end if;
  if tg_table_name = 'milestones' and not exists (select 1 from public.roadmap_phases p where p.id = new.phase_id and p.user_id = new.user_id) then
    raise exception 'parent ownership mismatch' using errcode = '23514';
  end if;
  if tg_table_name = 'tasks' and new.milestone_id is not null and not exists (select 1 from public.milestones p where p.id = new.milestone_id and p.user_id = new.user_id) then
    raise exception 'parent ownership mismatch' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger phases_owner_check before insert or update on public.roadmap_phases for each row execute function public.same_owner_parent();
create trigger milestones_owner_check before insert or update on public.milestones for each row execute function public.same_owner_parent();
create trigger tasks_owner_check before insert or update on public.tasks for each row execute function public.same_owner_parent();

do $$
declare t text;
begin
  foreach t in array array['profiles','goals','roadmap_phases','milestones','tasks','calendar_events','routines','routine_logs','ai_plans','ai_plan_items','ai_plan_versions','daily_reviews','weekly_reviews','progress_logs','obsidian_imports'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy owner_access on public.%I for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end
$$;
alter table public.shared_projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_tasks enable row level security;

create function public.project_role_for(p_project_id uuid) returns public.project_role
language sql stable security definer set search_path = '' as $$
  select m.role from public.project_members m
  where m.project_id = p_project_id and m.user_id = (select auth.uid())
$$;
revoke all on function public.project_role_for(uuid) from public;
grant execute on function public.project_role_for(uuid) to authenticated;

create function public.add_project_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.project_members (project_id, user_id, role, invited_by)
  values (new.id, new.owner_id, 'OWNER', new.owner_id);
  return new;
end;
$$;
create trigger project_add_owner after insert on public.shared_projects for each row execute function public.add_project_owner();

create policy project_member_read on public.shared_projects for select using (
  public.project_role_for(id) is not null
);
create policy project_owner_write on public.shared_projects for all using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy project_member_read_members on public.project_members for select using (public.project_role_for(project_id) is not null);
-- Membership mutations are reserved for authenticated Edge Functions so invitations
-- cannot be bypassed by inserting a project_members row from the client.
create policy project_tasks_read on public.project_tasks for select using (
  public.project_role_for(project_id) is not null
);
create policy project_tasks_edit on public.project_tasks for all using (
  public.project_role_for(project_id) in ('OWNER','EDITOR')
) with check (
  public.project_role_for(project_id) in ('OWNER','EDITOR')
);

create trigger profiles_updated_at before update on public.profiles for each row execute function public.touch_updated_at();
create trigger goals_updated_at before update on public.goals for each row execute function public.touch_updated_at();
create trigger phases_updated_at before update on public.roadmap_phases for each row execute function public.touch_updated_at();
create trigger milestones_updated_at before update on public.milestones for each row execute function public.touch_updated_at();
create trigger tasks_updated_at before update on public.tasks for each row execute function public.touch_updated_at();
create trigger events_updated_at before update on public.calendar_events for each row execute function public.touch_updated_at();
create trigger routines_updated_at before update on public.routines for each row execute function public.touch_updated_at();
create trigger plans_updated_at before update on public.ai_plans for each row execute function public.touch_updated_at();
create trigger daily_reviews_updated_at before update on public.daily_reviews for each row execute function public.touch_updated_at();
create trigger weekly_reviews_updated_at before update on public.weekly_reviews for each row execute function public.touch_updated_at();
create trigger shared_projects_updated_at before update on public.shared_projects for each row execute function public.touch_updated_at();
create trigger project_tasks_updated_at before update on public.project_tasks for each row execute function public.touch_updated_at();

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.goals, public.roadmap_phases,
  public.milestones, public.tasks, public.calendar_events, public.routines, public.routine_logs,
  public.ai_plans, public.ai_plan_items, public.ai_plan_versions, public.daily_reviews,
  public.weekly_reviews, public.progress_logs, public.obsidian_imports, public.shared_projects,
  public.project_tasks to authenticated;
grant select on public.project_members to authenticated;
