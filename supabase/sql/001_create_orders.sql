-- orders 테이블 생성
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id),
  pickup_time text not null,
  items text not null,
  total_price int8 not null,
  status text not null default '접수' check (status in ('접수', '완료')),
  created_at timestamptz not null default now()
);

-- RLS 활성화 (정책을 아직 추가하지 않았으므로, 이 상태에서는 service_role 외 아무도 접근 불가)
alter table public.orders enable row level security;
