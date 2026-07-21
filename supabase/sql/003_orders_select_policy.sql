-- 손님(로그인 사용자)은 자기 user_id의 주문만 조회할 수 있다
create policy "orders_select_own"
on public.orders
for select
to authenticated
using (auth.uid() = user_id);
