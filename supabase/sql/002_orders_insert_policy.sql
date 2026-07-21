-- 손님(로그인 사용자)은 자기 user_id로만 주문을 생성할 수 있다
create policy "orders_insert_own"
on public.orders
for insert
to authenticated
with check (auth.uid() = user_id);
