-- 사장(profiles.role = '사장')은 전체 주문을 조회·수정·삭제할 수 있다
-- 손님에게는 이 정책들이 적용되지 않으므로(profiles.role이 '사장'이 아니면 exists가 거짓),
-- 003_orders_select_policy.sql의 "자기 주문만" 정책과 함께 있어도 손님은 여전히 자기 행만 본다
create policy "orders_select_owner_all"
on public.orders
for select
to authenticated
using (
  exists (
    select 1 from public.profiles
    where profiles.user_id = auth.uid() and profiles.role = '사장'
  )
);

create policy "orders_update_owner_only"
on public.orders
for update
to authenticated
using (
  exists (
    select 1 from public.profiles
    where profiles.user_id = auth.uid() and profiles.role = '사장'
  )
)
with check (
  exists (
    select 1 from public.profiles
    where profiles.user_id = auth.uid() and profiles.role = '사장'
  )
);

create policy "orders_delete_owner_only"
on public.orders
for delete
to authenticated
using (
  exists (
    select 1 from public.profiles
    where profiles.user_id = auth.uid() and profiles.role = '사장'
  )
);
