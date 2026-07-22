-- profiles 테이블: 손님/사장 역할 구분 (기본값 "손님")
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default '손님' check (role in ('손님', '사장')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 본인 역할만 조회 가능 (AdminPage 라우트 가드가 이 정책으로 자기 role을 확인한다)
create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using (auth.uid() = user_id);

-- 회원가입(auth.users insert) 시 profiles 행을 role="손님"으로 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (user_id, role)
  values (new.id, '손님');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 사장 승격은 화면 경로가 없다 — 아래처럼 Supabase에서 수동 SQL로만 변경한다
-- update public.profiles set role = '사장' where user_id = (select id from auth.users where email = '가게 운영자 이메일');
