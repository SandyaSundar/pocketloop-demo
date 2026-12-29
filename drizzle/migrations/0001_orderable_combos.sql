-- Dishes and single-restaurant combos a student can put in a food order.
create view public.orderable_items with (security_invoker = true) as
  select id, venue_id, name, price, in_stock, coins_eligible, sort_order from public.menu_items
  union all
  select c.id, c.venue_id, c.title, c.price, true, true, -1 from public.combos c
  where not exists (select 1 from jsonb_array_elements(c.items) i where i->>'venueId' <> c.venue_id);
grant select on public.orderable_items to anon, authenticated, service_role;

create or replace function public.place_order(p_items jsonb, p_pool boolean default false, p_coupon text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_n int; v_food int; v_sku int; v_venues int; v_bad int;
  v_venue public.venues; v_tier public.fee_tiers; v_gate text; v_name text; v_items jsonb; v_sub int; v_basis int;
  v_pool uuid; v_pod text; v_id uuid := gen_random_uuid(); v_code text; v_fee int; v_updated int;
  v_c public.coupons; v_disc int := 0; v_ccode text := nullif(upper(trim(coalesce(p_coupon, ''))), '');
begin
  if uid is null then raise exception 'Sign in to place an order.'; end if;
  if jsonb_typeof(p_items) <> 'array' then raise exception 'Your cart is empty.'; end if;
  perform public.tick();
  select count(*), count(m.id), count(s.id), count(distinct m.venue_id), count(*) filter (where x.qty is null or x.qty < 1 or x.qty > 20)
    into v_n, v_food, v_sku, v_venues, v_bad
    from (select id, sum(qty)::int qty from jsonb_to_recordset(p_items) as t(id text, qty int) group by id) x
    left join public.orderable_items m on m.id = x.id left join public.pod_skus s on s.id = x.id;
  if v_n = 0 or v_n > 30 then raise exception 'Your cart is empty.'; end if;
  if v_bad > 0 then raise exception 'You can order 1 to 20 of each item.'; end if;
  if v_food + v_sku <> v_n then raise exception 'Some items are no longer available. Clear the cart and add them again.'; end if;
  if v_food > 0 and v_sku > 0 then raise exception 'Order food and essentials separately.'; end if;
  if v_ccode is not null and v_food = 0 then raise exception 'Coupons work on food orders only.'; end if;
  v_gate := public.user_gate(uid);
  select coalesce(nullif(split_part(full_name, ' ', 1), ''), 'Student') into v_name from public.profiles where id = uid;
  v_name := coalesce(v_name, 'Student');
  v_code := 'PL' || upper(substr(replace(v_id::text, '-', ''), 1, 6));

  if v_food > 0 then
    if v_venues > 1 then raise exception 'One order can only have dishes from one restaurant.'; end if;
    select v.* into v_venue from public.venues v join public.orderable_items m on m.venue_id = v.id
      join jsonb_to_recordset(p_items) as t(id text, qty int) on t.id = m.id limit 1;
    select * into v_tier from public.fee_tiers where id = v_venue.fee_tier_id;
    select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'qty', x.qty, 'price', m.price) order by m.sort_order),
           sum(m.price * x.qty)::int,
           coalesce(sum(m.price * x.qty) filter (where m.coins_eligible and v_venue.coins_eligible), 0)::int,
           count(*) filter (where not m.in_stock)
      into v_items, v_sub, v_basis, v_bad
      from (select id, sum(qty)::int qty from jsonb_to_recordset(p_items) as t(id text, qty int) group by id) x
      join public.orderable_items m on m.id = x.id;
    if v_bad > 0 then raise exception 'One of the dishes is out of stock.'; end if;
    if v_ccode is not null then
      select * into v_c from public.coupons where code = v_ccode;
      if not found then raise exception 'That coupon code does not exist.'; end if;
      if cardinality(v_c.venue_ids) > 0 and not (v_venue.id = any(v_c.venue_ids)) then raise exception 'This coupon is not valid at this restaurant.'; end if;
      if cardinality(v_c.valid_days) > 0 and not (to_char(now() at time zone 'Asia/Kolkata', 'DY') = any(v_c.valid_days)) then raise exception 'This coupon is not valid today.'; end if;
      if v_c.is_pool_only and not p_pool then raise exception 'This coupon only works on pooled orders.'; end if;
      if v_sub < v_c.min_order then raise exception 'Add items worth ₹% or more to use this coupon.', v_c.min_order; end if;
      v_disc := least(case when v_c.discount_type = 'PERCENT' then floor(v_sub * v_c.discount_value / 100.0)::int else v_c.discount_value end, v_c.max_discount, v_sub);
      v_basis := greatest(0, v_basis - v_disc);
    end if;
    v_fee := v_tier.solo_fee;
    if p_pool then
      if not v_venue.is_pool_eligible then raise exception 'This restaurant does not take pool orders.'; end if;
      insert into public.pools (code, gate_id, cluster_id, closes_at)
        values ('PL-' || (100 + floor(random() * 900))::int || '-' || upper(substr(md5(random()::text), 1, 3)), v_gate, v_venue.cluster_id, now() + interval '15 minutes')
        on conflict (gate_id, cluster_id) where state = 'OPEN' do nothing;
      select id into v_pool from public.pools where gate_id = v_gate and cluster_id = v_venue.cluster_id and state = 'OPEN' for update;
      v_fee := v_tier.pool3;
    end if;
    insert into public.orders (id, code, user_id, kind, venue_id, pool_id, gate_id, student_name, items, subtotal,
        delivery_fee, solo_fee, platform_fee, total, coins_basis, start_at, coupon_code, discount, discount_pool_only)
      values (v_id, v_code, uid, 'food', v_venue.id, v_pool, v_gate, v_name, v_items, v_sub,
        v_fee, v_tier.solo_fee, 5, v_sub - v_disc + v_fee + 5, v_basis, case when v_pool is null then now() end,
        case when v_disc > 0 then v_ccode end, v_disc, coalesce(v_c.is_pool_only, false));
  else
    select coalesce((select id from public.pods where gate_id = v_gate and status = 'ACTIVE' limit 1), 'pod_main_gate') into v_pod;
    update public.pod_stock st set on_hand = st.on_hand - x.qty
      from (select id, sum(qty)::int qty from jsonb_to_recordset(p_items) as t(id text, qty int) group by id) x
      where st.pod_id = v_pod and st.sku_id = x.id and st.on_hand >= x.qty;
    get diagnostics v_updated = row_count;
    if v_updated <> v_n then raise exception 'Not enough stock at the shop for one of these items.'; end if;
    select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'qty', x.qty, 'price', s.price) order by s.sort_order),
           sum(s.price * x.qty)::int, coalesce(sum(s.price * x.qty) filter (where s.earn_coins), 0)::int
      into v_items, v_sub, v_basis
      from (select id, sum(qty)::int qty from jsonb_to_recordset(p_items) as t(id text, qty int) group by id) x
      join public.pod_skus s on s.id = x.id;
    insert into public.orders (id, code, user_id, kind, pod_id, gate_id, student_name, items, subtotal, total, coins_basis, start_at)
      values (v_id, v_code, uid, 'essentials', v_pod, v_gate, v_name, v_items, v_sub, v_sub, v_basis, now());
  end if;
  return jsonb_build_object('id', v_id, 'code', v_code);
end $$;
