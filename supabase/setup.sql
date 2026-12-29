-- Student profiles, keyed by the account id ----------------------------------
create table public.profiles (
  id uuid primary key,
  full_name text not null default '',
  campus_zone text,
  drop_point text,
  diet text,
  cuisine_tags text[] not null default '{}',
  weekly_budget integer not null default 1200,
  setup_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Users create own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Catalog -----------------------------------------------------------------
create table public.fee_tiers (
  id text primary key, label text not null, solo_fee int not null,
  pool3 int not null, pool4 int not null, pool5 int not null, pool6 int not null);
create table public.gates (id text primary key, name text not null, hint text not null default '', sort_order int not null default 0);
create table public.venues (
  id text primary key, name text not null, category text not null, cluster_id text not null,
  area text not null, address text not null, cuisines text[] not null default '{}',
  dietary_type text not null, rating numeric not null, rating_count int not null default 0,
  cost_for_two int not null, prep_mins int not null, delivery_mins int not null, distance_km numeric not null,
  fee_tier_id text not null references public.fee_tiers(id),
  is_pool_eligible boolean not null default true, is_dineout_eligible boolean not null default false,
  coins_eligible boolean not null default true, image_slug text not null, offer_banner text,
  highlights text[] not null default '{}', hours_summary text not null default '', sort_order int not null default 0);
create table public.menu_items (
  id text primary key, venue_id text not null references public.venues(id) on delete cascade,
  name text not null, category text not null, description text not null default '',
  price int not null check (price > 0), mrp int not null, is_veg boolean not null,
  is_bestseller boolean not null default false, is_pocket_pick boolean not null default false,
  in_stock boolean not null default true, coins_eligible boolean not null default true,
  portion text not null default '', sort_order int not null default 0);
create index menu_items_venue_idx on public.menu_items (venue_id, sort_order);
create table public.dineout_venues (
  venue_id text primary key references public.venues(id) on delete cascade,
  dining_type text not null, ambience_tags text[] not null default '{}', student_banner text not null default '',
  avg_bill_for_4 int not null, hours_summary text not null default '', seating_capacity int not null default 0,
  offers jsonb not null default '[]', signature_dishes jsonb not null default '[]', max_coins int not null default 100);
create table public.coupons (
  code text primary key, title text not null, description text not null, discount_type text not null,
  discount_value int not null, min_order int not null, max_discount int not null,
  venue_ids text[] not null default '{}', valid_days text[] not null default '{}',
  is_pool_only boolean not null default false, terms text not null default '', sort_order int not null default 0);
create table public.combos (
  id text primary key, title text not null, meal_time text not null, price int not null, regular_total int not null,
  serves int not null default 1, is_pool_only boolean not null default false,
  venue_id text not null references public.venues(id) on delete cascade, items jsonb not null);
create index combos_venue_idx on public.combos (venue_id);
create table public.pods (
  id text primary key, name text not null, gate_id text not null references public.gates(id),
  shop_name text not null, status text not null default 'ACTIVE',
  pick_fee int not null default 5, shelf_fee int not null default 1500);
create table public.pod_partner_codes (pod_id text primary key references public.pods(id) on delete cascade, code text not null unique);
grant all on public.pod_partner_codes to service_role;
alter table public.pod_partner_codes enable row level security;
create table public.pod_skus (
  id text primary key, name text not null, category text not null, price int not null check (price > 0),
  earn_coins boolean not null default true, student_tag text not null default '',
  avg_daily_demand int not null default 10, sort_order int not null default 0);
create table public.pod_stock (
  pod_id text not null references public.pods(id) on delete cascade,
  sku_id text not null references public.pod_skus(id) on delete cascade,
  on_hand int not null check (on_hand >= 0), capacity int not null check (capacity > 0),
  place text not null default '', restock_requested boolean not null default false,
  primary key (pod_id, sku_id));
create index pod_stock_sku_idx on public.pod_stock (sku_id);

grant select on public.fee_tiers, public.gates, public.venues, public.menu_items, public.dineout_venues,
  public.coupons, public.combos, public.pods, public.pod_skus, public.pod_stock to anon, authenticated;
grant all on public.fee_tiers, public.gates, public.venues, public.menu_items, public.dineout_venues,
  public.coupons, public.combos, public.pods, public.pod_skus, public.pod_stock to service_role;
do $$ declare t text; begin
  foreach t in array array['fee_tiers','gates','venues','menu_items','dineout_venues','coupons','combos','pods','pod_skus','pod_stock'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Anyone can read %s" on public.%I for select to anon, authenticated using (true)', t, t);
  end loop; end $$;

-- People and activity -----------------------------------------------------
create table public.pod_staff (user_id uuid primary key, pod_id text not null references public.pods(id), created_at timestamptz not null default now());
create index pod_staff_pod_idx on public.pod_staff (pod_id);
grant select on public.pod_staff to authenticated; grant all on public.pod_staff to service_role;
alter table public.pod_staff enable row level security;
create policy "Staff read own link" on public.pod_staff for select to authenticated using (user_id = (select auth.uid()));

create table public.shop_applications (
  id uuid primary key default gen_random_uuid(), shop_name text not null, owner_name text not null,
  mobile text not null, location text not null, rack_size text not null, photo_name text,
  created_at timestamptz not null default now());
grant insert on public.shop_applications to anon, authenticated; grant all on public.shop_applications to service_role;
alter table public.shop_applications enable row level security;
create policy "Anyone can apply" on public.shop_applications for insert to anon, authenticated
  with check (length(shop_name) between 2 and 120 and length(owner_name) between 2 and 120 and mobile ~ '^[0-9]{10}$'
    and length(location) between 2 and 200 and rack_size in ('small','medium','large'));

create table public.pools (
  id uuid primary key default gen_random_uuid(), code text not null unique,
  gate_id text not null references public.gates(id), cluster_id text not null,
  state text not null default 'OPEN' check (state in ('OPEN','LOCKED','CANCELLED')),
  opened_at timestamptz not null default now(), closes_at timestamptz not null,
  locked_at timestamptz, final_size int);
create unique index pools_one_open_idx on public.pools (gate_id, cluster_id) where state = 'OPEN';
grant select on public.pools to authenticated; grant all on public.pools to service_role;
alter table public.pools enable row level security;
create policy "Students see pools" on public.pools for select to authenticated using (true);

create table public.orders (
  id uuid primary key default gen_random_uuid(), code text not null unique, user_id uuid not null,
  kind text not null check (kind in ('food','essentials')),
  venue_id text references public.venues(id), pod_id text references public.pods(id),
  pool_id uuid references public.pools(id), gate_id text not null references public.gates(id),
  student_name text not null default 'Student', items jsonb not null, scanned text[] not null default '{}',
  subtotal int not null, delivery_fee int not null default 0, solo_fee int not null default 0,
  platform_fee int not null default 0, total int not null, coins_basis int not null default 0, coupon_code text, discount int not null default 0,
  discount_pool_only boolean not null default false, coins_earned int not null default 0, coins_settled boolean not null default false,
  state text not null default 'PLACED' check (state in ('PLACED','PICKING','PACKED','HANDED','DELIVERED','CANCELLED')),
  placed_at timestamptz not null default now(), start_at timestamptz, packed_at timestamptz,
  handed_at timestamptz, delivered_at timestamptz, cancelled_at timestamptz);
create index orders_user_idx on public.orders (user_id, placed_at desc);
create index orders_pod_idx on public.orders (pod_id, state);
create index orders_pool_idx on public.orders (pool_id);
create index orders_venue_idx on public.orders (venue_id);
grant select on public.orders to authenticated; grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Students and their shop read orders" on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or pod_id in (select pod_id from public.pod_staff where user_id = (select auth.uid())));

create table public.coin_entries (
  id uuid primary key default gen_random_uuid(), user_id uuid not null, amount int not null check (amount <> 0),
  kind text not null check (kind in ('EARN','REDEEM','REVERSAL')), icon text not null default 'pool-meal',
  title text not null, subtitle text not null default '', ref_key text not null unique,
  expires_at timestamptz, created_at timestamptz not null default now());
create index coin_entries_user_idx on public.coin_entries (user_id, created_at desc);
grant select on public.coin_entries to authenticated; grant all on public.coin_entries to service_role;
alter table public.coin_entries enable row level security;
create policy "Students read own coins" on public.coin_entries for select to authenticated using (user_id = (select auth.uid()));

create table public.dineout_bills (
  id uuid primary key default gen_random_uuid(), user_id uuid not null,
  venue_id text not null references public.venues(id), bill_total int not null, share int not null,
  coins_used int not null default 0, paid int not null, created_at timestamptz not null default now());
create index dineout_bills_user_idx on public.dineout_bills (user_id, created_at desc);
create index dineout_bills_venue_idx on public.dineout_bills (venue_id);
grant select on public.dineout_bills to authenticated; grant all on public.dineout_bills to service_role;
alter table public.dineout_bills enable row level security;
create policy "Students read own bills" on public.dineout_bills for select to authenticated using (user_id = (select auth.uid()));

-- Helpers -------------------------------------------------------------------
create function public.pool_fee(p_tier text, p_size int) returns int language sql stable set search_path = public as $$
  select case when p_size >= 6 then pool6 when p_size = 5 then pool5 when p_size = 4 then pool4 when p_size = 3 then pool3 else solo_fee end
  from public.fee_tiers where id = p_tier $$;

create function public.coin_balance(p_user uuid) returns int language sql stable security definer set search_path = public as $$
  select greatest(0, coalesce(sum(amount), 0))::int from public.coin_entries
  where user_id = p_user and (amount < 0 or expires_at is null or expires_at > now()) $$;

create function public.week_start() returns timestamptz language sql stable set search_path = public as $$
  select date_trunc('week', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' $$;

create function public.user_gate(p_user uuid) returns text language sql stable security definer set search_path = public as $$
  select coalesce((select g.id from public.profiles p join public.gates g on g.name = p.drop_point where p.id = p_user), 'gate_main') $$;

create function public.my_pod() returns text language sql stable security definer set search_path = public as $$
  select pod_id from public.pod_staff where user_id = auth.uid() $$;

-- Moves time-based steps forward: closes pools, delivers orders, credits coins.
create function public.tick() returns void language plpgsql security definer set search_path = public as $$
declare r record; v_week int; v_amt int; v_rate int;
begin
  update public.pools p set state = 'LOCKED', locked_at = least(now(), p.closes_at), final_size = c.n
    from (select pool_id, count(distinct user_id)::int n from public.orders where pool_id is not null and state <> 'CANCELLED' group by 1) c
    where p.id = c.pool_id and p.state = 'OPEN' and (p.closes_at <= now() or c.n >= 6);
  update public.pools p set state = 'CANCELLED', locked_at = now(), final_size = 0
    where p.state = 'OPEN' and p.closes_at <= now();
  update public.orders o set start_at = p.locked_at,
      delivery_fee = case when p.final_size >= 3 then public.pool_fee(v.fee_tier_id, p.final_size) else o.solo_fee end,
      discount = case when p.final_size >= 3 or not o.discount_pool_only then o.discount else 0 end,
      coupon_code = case when p.final_size >= 3 or not o.discount_pool_only then o.coupon_code end,
      total = o.subtotal + o.platform_fee
        - case when p.final_size >= 3 or not o.discount_pool_only then o.discount else 0 end
        + case when p.final_size >= 3 then public.pool_fee(v.fee_tier_id, p.final_size) else o.solo_fee end
    from public.pools p, public.venues v
    where o.pool_id = p.id and v.id = o.venue_id and p.state = 'LOCKED' and o.start_at is null and o.state = 'PLACED';
  update public.orders o set state = 'DELIVERED', delivered_at = o.start_at + (v.prep_mins + v.delivery_mins) * interval '1 minute'
    from public.venues v
    where o.kind = 'food' and o.state = 'PLACED' and v.id = o.venue_id and o.start_at is not null
      and now() >= o.start_at + (v.prep_mins + v.delivery_mins) * interval '1 minute';
  update public.orders set state = 'HANDED', handed_at = packed_at + interval '2 minutes'
    where kind = 'essentials' and state = 'PACKED' and now() >= packed_at + interval '2 minutes';
  update public.orders set state = 'DELIVERED', delivered_at = handed_at + interval '3 minutes'
    where kind = 'essentials' and state = 'HANDED' and now() >= handed_at + interval '3 minutes';
  for r in
    select o.id, o.user_id, o.code, o.kind, o.coins_basis, o.delivered_at, coalesce(p.final_size, 0) size,
           coalesce(v.name, 'Essentials Pod') place
    from public.orders o left join public.pools p on p.id = o.pool_id left join public.venues v on v.id = o.venue_id
    where o.state = 'DELIVERED' and not o.coins_settled order by o.delivered_at
  loop
    v_rate := case when r.size >= 3 then 8 else 5 end;
    select coalesce(sum(amount), 0) into v_week from public.coin_entries
      where user_id = r.user_id and kind = 'EARN' and created_at >= public.week_start();
    v_amt := least(floor(r.coins_basis * v_rate / 100.0)::int, greatest(0, 150 - v_week));
    if v_amt > 0 then
      insert into public.coin_entries (user_id, amount, kind, icon, title, subtitle, ref_key, expires_at, created_at)
      values (r.user_id, v_amt, 'EARN', case when r.kind = 'essentials' then 'combo' else 'pool-meal' end,
        case when r.kind = 'essentials' then 'Essentials order' when r.size >= 3 then 'Pooled Gate Drop' else 'Food order' end,
        r.place || ' • #' || r.code, 'order:' || r.id, r.delivered_at + interval '14 days', r.delivered_at)
      on conflict (ref_key) do nothing;
    end if;
    update public.orders set coins_settled = true, coins_earned = v_amt where id = r.id;
  end loop;
end $$;

create function public.place_order(p_items jsonb, p_pool boolean default false, p_coupon text default null) returns jsonb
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
    left join public.menu_items m on m.id = x.id left join public.pod_skus s on s.id = x.id;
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
    select v.* into v_venue from public.venues v join public.menu_items m on m.venue_id = v.id
      join jsonb_to_recordset(p_items) as t(id text, qty int) on t.id = m.id limit 1;
    select * into v_tier from public.fee_tiers where id = v_venue.fee_tier_id;
    select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'qty', x.qty, 'price', m.price) order by m.sort_order),
           sum(m.price * x.qty)::int,
           coalesce(sum(m.price * x.qty) filter (where m.coins_eligible and v_venue.coins_eligible), 0)::int,
           count(*) filter (where not m.in_stock)
      into v_items, v_sub, v_basis, v_bad
      from (select id, sum(qty)::int qty from jsonb_to_recordset(p_items) as t(id text, qty int) group by id) x
      join public.menu_items m on m.id = x.id;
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

create function public.cancel_order(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders where id = p_id and user_id = auth.uid() for update;
  if not found then raise exception 'Order not found.'; end if;
  if o.state <> 'PLACED' or (o.kind = 'food' and o.start_at is not null and now() > o.start_at + interval '2 minutes') then
    raise exception 'This order is already being prepared and can no longer be cancelled.';
  end if;
  update public.orders set state = 'CANCELLED', cancelled_at = now() where id = p_id;
  if o.kind = 'essentials' then
    update public.pod_stock st set on_hand = st.on_hand + (i->>'qty')::int
      from jsonb_array_elements(o.items) i where st.pod_id = o.pod_id and st.sku_id = i->>'id';
  end if;
end $$;

create function public.pool_json(p_pool uuid, p_user uuid) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', p.id, 'code', p.code, 'state', p.state, 'closes_at', p.closes_at, 'locked_at', p.locked_at,
    'final_size', p.final_size, 'gate', g.name, 'cluster_id', p.cluster_id,
    'members', coalesce((select jsonb_agg(jsonb_build_object('name', m.student_name, 'dish', m.dish, 'you', m.user_id = p_user) order by m.joined)
      from (select distinct on (o.user_id) o.user_id, o.student_name, o.items->0->>'name' dish, o.placed_at joined
            from public.orders o where o.pool_id = p.id and o.state <> 'CANCELLED' order by o.user_id, o.placed_at) m), '[]'::jsonb))
  from public.pools p join public.gates g on g.id = p.gate_id where p.id = p_pool $$;

-- The student's most recent live order, with its pool.
create function public.my_active_order() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); o public.orders; v jsonb;
begin
  if uid is null then return null; end if;
  perform public.tick();
  select * into o from public.orders where user_id = uid and state <> 'CANCELLED'
    and (state <> 'DELIVERED' or delivered_at > now() - interval '45 minutes') order by placed_at desc limit 1;
  if not found then return null; end if;
  select to_jsonb(o) || jsonb_build_object(
    'gate', (select name from public.gates where id = o.gate_id),
    'venue', (select jsonb_build_object('name', name, 'prep_mins', prep_mins, 'delivery_mins', delivery_mins, 'image_slug', image_slug) from public.venues where id = o.venue_id),
    'pod', (select jsonb_build_object('name', name, 'shop_name', shop_name) from public.pods where id = o.pod_id),
    'pool', case when o.pool_id is not null then public.pool_json(o.pool_id, uid) end) into v;
  return v;
end $$;

-- The pool the student is waiting in, or null.
create function public.my_pool() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_pool uuid;
begin
  if uid is null then return null; end if;
  perform public.tick();
  select o.pool_id into v_pool from public.orders o join public.pools p on p.id = o.pool_id
    where o.user_id = uid and o.state <> 'CANCELLED' and (p.state = 'OPEN' or p.locked_at > now() - interval '10 minutes')
    order by o.placed_at desc limit 1;
  if v_pool is null then return null; end if;
  return public.pool_json(v_pool, uid);
end $$;

create function public.my_wallet() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v jsonb;
begin
  if uid is null then return null; end if;
  perform public.tick();
  select jsonb_build_object(
    'coins', public.coin_balance(uid),
    'cap', coalesce((select weekly_budget from public.profiles where id = uid), 1200),
    'full_name', (select full_name from public.profiles where id = uid),
    'week', (select jsonb_build_object('spent', coalesce(sum(total), 0), 'orders', count(*),
        'pool_saved', coalesce(sum(solo_fee - delivery_fee) filter (where pool_id is not null), 0))
      from public.orders where user_id = uid and state <> 'CANCELLED' and placed_at >= public.week_start()),
    'dineout_week', (select coalesce(sum(paid), 0) from public.dineout_bills where user_id = uid and created_at >= public.week_start()),
    'coins_used_week', (select coalesce(-sum(amount), 0) from public.coin_entries where user_id = uid and kind = 'REDEEM' and created_at >= public.week_start()),
    'month', (select jsonb_build_object('pool_saved', coalesce(sum(solo_fee - delivery_fee) filter (where pool_id is not null), 0),
        'gate_drops', count(*) filter (where state = 'DELIVERED'))
      from public.orders where user_id = uid and state <> 'CANCELLED' and placed_at >= date_trunc('month', now())),
    'pooled_total', (select count(*) from public.orders o join public.pools p on p.id = o.pool_id where o.user_id = uid and o.state = 'DELIVERED' and p.final_size >= 3),
    'orders_total', (select count(*) from public.orders where user_id = uid and state = 'DELIVERED'),
    'late_total', (select count(*) from public.orders where user_id = uid and state <> 'CANCELLED' and extract(hour from placed_at at time zone 'Asia/Kolkata') >= 22),
    'venues_total', (select count(distinct venue_id) from public.orders where user_id = uid and state = 'DELIVERED'),
    'history', coalesce((select jsonb_agg(h) from (select id, amount, kind, icon, title, subtitle from public.coin_entries
        where user_id = uid order by created_at desc limit 30) h), '[]'::jsonb)) into v;
  return v;
end $$;

create function public.set_weekly_budget(p_cap int) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in to set a budget.'; end if;
  if p_cap < 100 or p_cap > 5000 then raise exception 'Choose a budget between ₹100 and ₹5,000.'; end if;
  insert into public.profiles (id, weekly_budget) values (auth.uid(), p_cap)
    on conflict (id) do update set weekly_budget = excluded.weekly_budget, updated_at = now();
end $$;

-- Dineout: record the student's share and spend their coins on it.
create function public.pay_dineout_share(p_venue text, p_bill int, p_share int, p_coins int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_max int; v_name text; v_id uuid := gen_random_uuid(); v_dow int;
begin
  if uid is null then raise exception 'Sign in to pay your share.'; end if;
  select d.max_coins, v.name into v_max, v_name from public.dineout_venues d join public.venues v on v.id = d.venue_id where d.venue_id = p_venue;
  if not found then raise exception 'Restaurant not found.'; end if;
  if p_bill < 1 or p_bill > 100000 or p_share < 1 or p_share > p_bill or p_coins < 0 then raise exception 'That bill amount does not look right.'; end if;
  if p_coins > 0 then
    v_dow := extract(isodow from now() at time zone 'Asia/Kolkata');
    if v_dow < 6 then raise exception 'Loop Coins can be used on Dineout bills on Saturdays and Sundays only.'; end if;
    if p_bill < 200 then raise exception 'Coins need a bill of at least ₹200.'; end if;
    if p_coins > least(v_max, p_share) then raise exception 'You can use up to % coins on this bill.', least(v_max, p_share); end if;
    if p_coins > public.coin_balance(uid) then raise exception 'You do not have that many coins.'; end if;
    insert into public.coin_entries (user_id, amount, kind, icon, title, subtitle, ref_key)
      values (uid, -p_coins, 'REDEEM', 'dineout', 'Dineout bill', v_name, 'dineout:' || v_id);
  end if;
  insert into public.dineout_bills (id, user_id, venue_id, bill_total, share, coins_used, paid)
    values (v_id, uid, p_venue, p_bill, p_share, p_coins, p_share - p_coins);
  return jsonb_build_object('paid', p_share - p_coins, 'coins', public.coin_balance(uid));
end $$;

-- Shopkeeper ------------------------------------------------------------------
-- Links the signed-in account to the shop whose partner code was typed.
create function public.shop_claim(p_code text) returns text language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_pod text;
begin
  if uid is null then raise exception 'Sign in first.'; end if;
  select pod_id into v_pod from public.pod_partner_codes where code = upper(trim(coalesce(p_code, '')));
  if v_pod is null then raise exception 'That partner code is not right. Check the code on your PocketLoop shop letter.'; end if;
  insert into public.pod_staff (user_id, pod_id) values (uid, v_pod)
    on conflict (user_id) do update set pod_id = excluded.pod_id;
  return v_pod;
end $$;

create function public.shop_board() returns jsonb language plpgsql security definer set search_path = public as $$
declare v_pod text := public.my_pod(); v jsonb;
begin
  if v_pod is null then raise exception 'Not a shop partner.'; end if;
  perform public.tick();
  select jsonb_build_object(
    'pod', (select jsonb_build_object('id', p.id, 'name', p.name, 'shop_name', p.shop_name, 'partner_code', (select code from public.pod_partner_codes where pod_id = p.id),
        'gate', g.name, 'pick_fee', p.pick_fee, 'shelf_fee', p.shelf_fee) from public.pods p join public.gates g on g.id = p.gate_id where p.id = v_pod),
    'orders', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'code', o.code, 'state', o.state, 'items', o.items,
        'scanned', o.scanned, 'student', o.student_name, 'placed_at', o.placed_at, 'packed_at', o.packed_at,
        'handed_at', o.handed_at) order by o.placed_at)
      from public.orders o where o.pod_id = v_pod and o.state <> 'CANCELLED' and o.placed_at > now() - interval '35 days'), '[]'::jsonb),
    'stock', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'category', s.category, 'on_hand', st.on_hand,
        'capacity', st.capacity, 'place', st.place, 'restock', st.restock_requested, 'demand', s.avg_daily_demand) order by s.sort_order)
      from public.pod_stock st join public.pod_skus s on s.id = st.sku_id where st.pod_id = v_pod), '[]'::jsonb)) into v;
  return v;
end $$;

create function public.shop_scan(p_order uuid, p_sku text) returns void language plpgsql security definer set search_path = public as $$
declare v_pod text := public.my_pod();
begin
  if v_pod is null then raise exception 'Not a shop partner.'; end if;
  update public.orders set state = 'PICKING',
      scanned = case when p_sku = any(scanned) then scanned else scanned || p_sku end
    where id = p_order and pod_id = v_pod and state in ('PLACED','PICKING')
      and exists (select 1 from jsonb_array_elements(items) i where i->>'id' = p_sku);
  if not found then raise exception 'That item is not part of an order waiting to be packed.'; end if;
end $$;

create function public.shop_pack(p_order uuid) returns void language plpgsql security definer set search_path = public as $$
declare v_pod text := public.my_pod();
begin
  if v_pod is null then raise exception 'Not a shop partner.'; end if;
  update public.orders set state = 'PACKED', packed_at = now()
    where id = p_order and pod_id = v_pod and state in ('PLACED','PICKING')
      and jsonb_array_length(items) = cardinality(scanned);
  if not found then raise exception 'Scan every item before marking the order packed.'; end if;
end $$;

create function public.shop_request_restock(p_sku text) returns void language plpgsql security definer set search_path = public as $$
declare v_pod text := public.my_pod();
begin
  if v_pod is null then raise exception 'Not a shop partner.'; end if;
  update public.pod_stock set restock_requested = true where pod_id = v_pod and sku_id = p_sku;
end $$;

-- Receives a carton for each requested item and fills its shelf.
create function public.shop_receive(p_skus text[]) returns int language plpgsql security definer set search_path = public as $$
declare v_pod text := public.my_pod(); v_n int;
begin
  if v_pod is null then raise exception 'Not a shop partner.'; end if;
  update public.pod_stock set on_hand = capacity, restock_requested = false
    where pod_id = v_pod and sku_id = any(p_skus) and restock_requested;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

do $$ declare f text; begin
  foreach f in array array['pool_fee(text,int)','coin_balance(uuid)','week_start()','user_gate(uuid)','my_pod()','tick()',
    'place_order(jsonb,boolean,text)','cancel_order(uuid)','pool_json(uuid,uuid)','my_active_order()','my_pool()','my_wallet()',
    'set_weekly_budget(int)','pay_dineout_share(text,int,int,int)','shop_claim(text)','shop_board()','shop_scan(uuid,text)',
    'shop_pack(uuid)','shop_request_restock(text)','shop_receive(text[])'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  foreach f in array array['place_order(jsonb,boolean,text)','cancel_order(uuid)','my_active_order()','my_pool()','my_wallet()',
    'set_weekly_budget(int)','pay_dineout_share(text,int,int,int)','shop_claim(text)','shop_board()','shop_scan(uuid,text)',
    'shop_pack(uuid)','shop_request_restock(text)','shop_receive(text[])'] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop; end $$;

-- Seed data -----------------------------------------------------------------
insert into public.fee_tiers (id, label, solo_fee, pool3, pool4, pool5, pool6) values
  ('tier_near', 'Near Campus (<= 2.5 km road est.)', 30, 16, 13, 11, 10),
  ('tier_mid', 'Mid Corridor (2.5–4.8 km road est.)', 40, 20, 16, 14, 12),
  ('tier_far', 'Outer Corridor (4.8–8.5 km road est.)', 50, 24, 19, 16, 14),
  ('tier_extended', 'Extended Distance (> 8.5 km road est.)', 70, 32, 25, 21, 18);
insert into public.gates (id, name, hint, sort_order) values
  ('gate_main', 'Main Gate Drop Bay', '2-3 minutes from Main Gate security booth', 0),
  ('gate_boys', 'Boys Hostel Gate Drop', '1-2 minutes from boys hostel entrance', 1),
  ('gate_girls', 'Girls Hostel Gate Drop', '1-2 minutes from girls hostel entrance', 2),
  ('gate_block_c', 'Block-C Bus Bay', '3-4 minutes from Block C', 3);
insert into public.venues (id, name, category, cluster_id, area, address, cuisines, dietary_type, rating, rating_count, cost_for_two, prep_mins, delivery_mins, distance_km, fee_tier_id, is_pool_eligible, is_dineout_eligible, coins_eligible, image_slug, offer_banner, highlights, hours_summary, sort_order) values
  ('res_lemon_tree_kitchen', 'Lemon tree kitchen', 'RESTAURANT_HOTEL_DINING', 'cl_thandalam_corridor', 'Thandalam', '2294+FC5, Thandal, Mevalurkuppam, Tamil Nadu 602105', array['South Indian','Biryani','Chinese']::text[], 'VEG_AND_NON_VEG', 4.5, 71, 400, 20, 28, 1.7, 'tier_near', true, true, true, 'lemon-tree-kitchen', 'Use LUNCH10: 10% off up to ₹30 (min ₹150)', array['Popular biryani & Chinese hub near Thandalam','Casual group dining']::text[], 'Mon-Sun: 10:00-23:00', 0),
  ('res_skj_multi_cuisine', 'SKJ multi cuisine restaurant', 'RESTAURANT_HOTEL_DINING', 'cl_palanjur_queensland', 'Palanjur', '22FF+G7Q, Palanjur, Tamil Nadu 600123', array['Indian','Chinese','Biryani']::text[], 'VEG_AND_NON_VEG', 4.5, 37, 400, 20, 28, 0.9, 'tier_near', true, true, true, 'skj-multi-cuisine-restaurant', 'Use WEEKEND30: Flat ₹30 off (min ₹300)', array['Closest multi-cuisine spot to campus','Biryani, tandoor & Indo-Chinese']::text[], 'Estimated Mon-Sun: 10:00-22:30 (hours not listed on Maps)', 1),
  ('res_nivis_kitchen', 'Nivi''s kitchen', 'RESTAURANT_HOTEL_DINING', 'cl_palanjur_queensland', 'Palanjur', 'QUEENSLAND AMUSEMENT PARK, Palanjur, Tamil Nadu 600123', array['South Indian','Chaat']::text[], 'PURE_VEG', 5.0, 30, 250, 15, 23, 1.8, 'tier_near', true, true, true, 'nivi-s-kitchen', 'Use TIFFIN15: Flat ₹15 off (min ₹120)', array['Homestyle South Indian tiffin','Late-night hours till 1:30 AM']::text[], 'Mon-Sun: 07:30-01:30 (next day)', 2),
  ('res_nellai_raja_tiffin', 'Nellai Raja tiffin center', 'RESTAURANT_HOTEL_DINING', 'cl_palanjur_queensland', 'Palanjur', '3/35, perumal kovil chettipedu, near Perumal kovil, Sriperumbudur, Palanjur, Tamil Nadu 600123', array['South Indian','Tiffin']::text[], 'VEG_AND_NON_VEG', 4.6, 77, 200, 12, 20, 0.9, 'tier_near', true, false, true, 'nellai-raja-tiffin-center', 'Use MORNING10: 10% off up to ₹25 (min ₹100)', array['Pocket-friendly morning & dinner tiffin','Tirunelveli-style dosas & coffee']::text[], 'Estimated Mon-Sun: 07:00-22:00 (not resolved on Maps)', 3),
  ('res_nellai_nalabagam', 'Nellai Nalabagam Restaurant', 'RESTAURANT_HOTEL_DINING', 'cl_kuthambakkam_thirumazhisai', 'Chembarambakkam', '27th, KM Stone, 168/6, Block A, Bengaluru - Chennai Hwy, Chembarambakkam, Tamil Nadu 600123', array['South Indian','Tamil']::text[], 'PURE_VEG', 4.1, 270, 300, 18, 34, 4.6, 'tier_mid', true, true, true, 'nellai-nalabagam-restaurant', 'Use LUNCH10: 10% off up to ₹30 (min ₹150)', array['Traditional Tirunelveli meals & tiffin','Closes 3:30 PM on Sundays']::text[], 'Mon-Sat: 07:00-22:00, Sun: 07:00-15:30', 4),
  ('res_ss_bucket_biryani', 'SS Bucket Biryani Thandalam', 'RESTAURANT_HOTEL_DINING', 'cl_thandalam_corridor', 'Thandalam', 'No 308 Thandalam Chennai, Bengaluru - Chennai Hwy, Thandalam, Sriperumbudur, Tamil Nadu 602105', array['Biryani','South Indian','Chinese']::text[], 'VEG_AND_NON_VEG', 4.6, 1300, 800, 22, 30, 2.3, 'tier_near', true, true, true, 'ss-bucket-biryani-thandalam', 'Use BIRYANI12: 12% off up to ₹45 (min ₹200)', array['Group biryani buckets (serves 2, 4, 6)','Ideal for hostel pool splits']::text[], 'Mon-Tue, Thu-Sat: 11:00-23:00; Wed: 10:00-23:00; Sun: 09:30-23:00', 5),
  ('res_marakkesh_mandi', 'Marakkesh Mandi', 'RESTAURANT_HOTEL_DINING', 'cl_kuthambakkam_thirumazhisai', 'Kuthambakkam', '411, Bangalore Highway Road, Near EVP FILM CITY IRULAPALAYAM Road Padur, 411, Bengaluru - Chennai Hwy, near EVP FILM CITY, IRULAPALAYAM, Kuthambakkam, Chennai, Tamil Nadu 600124', array['Arabic','Mandi','Grills']::text[], 'VEG_AND_NON_VEG', 4.7, 206, 1000, 25, 40, 4.4, 'tier_mid', true, true, true, 'marakkesh-mandi', 'Use MANDI40: Flat ₹40 off (min ₹500)', array['Arabian mandi platters near EVP Film City','Built for 4-6 student group splits']::text[], 'Mon-Sun: 11:00-23:00', 6),
  ('res_raza_kitchen', 'RAZA KITCHEN', 'RESTAURANT_HOTEL_DINING', 'cl_kuthambakkam_thirumazhisai', 'Kuthambakkam', '#3, padur road, Irulapalayam, Kuthambakkam, village, Chennai, Tamil Nadu 600124', array['North Indian','Chinese','Arabian']::text[], 'VEG_AND_NON_VEG', 4.0, 402, 500, 20, 34, 4.1, 'tier_mid', true, true, true, 'raza-kitchen', 'Use BIRYANI12: 12% off up to ₹45 (min ₹200)', array['Grill, shawarma, biryani & Chinese','Open till 11:30 PM on Mon-Tue']::text[], 'Mon-Tue: 11:00-23:30; Wed-Sun: 11:00-23:00', 7),
  ('res_sangeetha_veg', 'Sangeetha Veg Restaurant | Poonamallee', 'RESTAURANT_HOTEL_DINING', 'cl_kuthambakkam_thirumazhisai', 'Thirumazhisai', 'Bangalore Trunk Road, Thirumazhisai, Opp KFC, Chennai, Tamil Nadu 600124', array['South Indian','North Indian','Chinese']::text[], 'PURE_VEG', 4.1, 19400, 950, 20, 47, 7.6, 'tier_far', true, true, true, 'sangeetha-veg-restaurant-poonamallee', 'Use MORNING10: 10% off up to ₹25 (min ₹100)', array['Pure veg landmark opposite KFC Thirumazhisai','Includes Jain-friendly dishes']::text[], 'Mon-Sun: 07:00-23:00', 8),
  ('res_sri_motel_highway', 'Sri Motel Highway(Jain''s)', 'RESTAURANT_HOTEL_DINING', 'cl_kuthambakkam_thirumazhisai', 'Thirumazhisai', 'BANGALORE TRUNK ROAD, near POONAMALEE, Thirumazhisai, Chennai, Tamil Nadu 600123', array['South Indian','North Indian','Jain']::text[], 'JAIN_FRIENDLY_PURE_VEG', 4.1, 10500, 550, 18, 46, 7.9, 'tier_far', true, true, true, 'sri-motel-highway-jain-s', 'Use MORNING10: 10% off up to ₹25 (min ₹100)', array['Early-opening highway pure-veg & Jain diner','Opens 6:00 AM daily']::text[], 'Mon-Sun: 06:00-23:00', 9),
  ('fc_tummy_temptation', 'Tummy Temptation', 'FOOD_COURT_QUICK_BITES', 'cl_palanjur_queensland', 'Palanjur', 'QUEENSLAND AMUSEMENT PARK, Palanjur, Tamil Nadu 600123', array['Quick Bites','Indian','Chinese']::text[], 'VEG_AND_NON_VEG', 4.1, 87, 400, 15, 23, 1.8, 'tier_near', true, true, true, 'tummy-temptation', 'Use WEEKEND30: Flat ₹30 off (min ₹300)', array['Open 24/7 near Queensland Amusement Park','Late-night exam snacks & rolls']::text[], 'Mon-Sun: Open 24 hours', 10),
  ('fc_geant_cafe', 'Geant cafe', 'FOOD_COURT_QUICK_BITES', 'cl_kuthambakkam_thirumazhisai', 'Irulapalayam', 'No 411 bengluru highway, Irulapalayam Rd, Chennai, Tamil Nadu 600123', array['Cafe','Bakery','Quick Bites']::text[], 'VEG_AND_NON_VEG', 4.3, 182, 250, 12, 26, 3.9, 'tier_mid', true, true, true, 'geant-cafe', 'Use CAFE10: 10% off up to ₹30 (min ₹150)', array['Early-bird 4:00/4:30 AM coffee & snacks','Puffs, sandwiches & group snack boxes']::text[], 'Mon, Thu, Sat-Sun: 04:30-23:00; Tue: 04:00-23:30; Wed, Fri: 04:30-23:30', 11),
  ('fc_ganesh_food_court', 'Ganesh Food Court', 'FOOD_COURT_QUICK_BITES', 'cl_thandalam_corridor', 'Manur', 'MDR 447, Manur, Tamil Nadu 602105', array['South Indian','Chinese','Quick Bites']::text[], 'VEG_AND_NON_VEG', 3.7, 65, 350, 15, 41, 7.3, 'tier_far', true, false, true, 'ganesh-food-court', 'Use LUNCH10: 10% off up to ₹30 (min ₹150)', array['Highway food court along MDR 447','Tiffin, meals & Chinese fast food']::text[], 'Mon-Sun: 06:29-22:00', 12),
  ('cf_ze_flavors', 'Ze Flavors cafe', 'CAFE_BAKERY', 'cl_palanjur_queensland', 'Palanjur', '13.031848, 80.029396, Palanjur, Tamil Nadu 600123', array['Cafe','Italian','Continental']::text[], 'VEG_AND_NON_VEG', 4.3, 272, 600, 18, 26, 2.0, 'tier_near', true, true, true, 'ze-flavors-cafe', 'Use CAFE10: 10% off up to ₹30 (min ₹150)', array['Airy cafe inside Pleasant Days resort campus','Student cafe menu avg ₹600 for two; main hotel dining higher']::text[], 'Mon-Sun: 07:00-22:00', 13),
  ('cf_london_cakes', 'London Cakes', 'CAFE_BAKERY', 'cl_thandalam_corridor', 'Thandalam', '2273+RGX, Thandal, Thandalam, Tamil Nadu 602105', array['Bakery','Cakes','Desserts']::text[], 'VEG_AND_NON_VEG', 4.8, 83, 350, 15, 23, 2.3, 'tier_near', true, false, false, 'london-cakes', 'Use BAKERY15: Flat ₹15 off (min ₹150)', array['Eggless celebration cakes & cupcakes','Bakery-only: no Loop Coin earning']::text[], 'Estimated Mon-Sun: 09:00-22:00 (hours not listed on Maps)', 14),
  ('cf_muscat_bakery', 'Muscat bakery & Restaurants', 'CAFE_BAKERY', 'cl_thandalam_corridor', 'Irungattukottai', 'A16& A17, SIPCOT Industrial Park, highway, near Hyundai Company, Bangalore, Irungattukottai, Tamil Nadu 602105', array['Bakery','Indian','Cafe']::text[], 'VEG_AND_NON_VEG', 4.0, 1800, 350, 15, 28, 3.6, 'tier_mid', true, true, true, 'muscat-bakery-restaurants', 'Use BAKERY15: Flat ₹15 off (min ₹150)', array['Long-running bakery & diner near SIPCOT Irungattukottai','Puffs, sandwiches, tea & biryani']::text[], 'Mon-Sun: 07:00-22:00', 15),
  ('cf_robins_pastry', 'Robin''s Pastry', 'CAFE_BAKERY', 'cl_kuthambakkam_thirumazhisai', 'Udayavarkoil', 'shop No:2, Door No:2, canara bank, pillaiyar koil street, near:, Udayavarkoil, Tamil Nadu 600124', array['Desserts','Waffles','Bakery']::text[], 'VEG_AND_NON_VEG', 5.0, 10, 350, 15, 41, 7.4, 'tier_far', true, false, false, 'robin-s-pastry', 'Use BAKERY15: Flat ₹15 off (min ₹150)', array['Evening waffles, brownies & celebration cakes','Bakery-only: no Loop Coin earning']::text[], 'Estimated Mon-Sun: 18:00-23:00 (hours not listed on Maps)', 16),
  ('cf_cakes_and_pies', 'CAKES & PIES', 'CAFE_BAKERY', 'cl_kuthambakkam_thirumazhisai', 'Udayavarkoil', 'TH ROAD, 32, Udayavarkoil, Tamil Nadu 600124', array['Cakes','Bakery','Quick Bites']::text[], 'VEG_AND_NON_VEG', 4.4, 371, 450, 16, 42, 7.5, 'tier_far', true, false, false, 'cakes-pies', 'Use BAKERY15: Flat ₹15 off (min ₹150)', array['Eggless birthday cakes, pastries & savory boxes','Bakery-only: no Loop Coin earning']::text[], 'Mon-Sun: 09:00-22:00', 17),
  ('cf_dessert_bee', 'Dessert bee', 'CAFE_BAKERY', 'cl_thandalam_corridor', 'Sriperumbudur', 'Ramanujar Nagar, Sriperumbudur, Tamil Nadu 602105', array['Brownies','Cakes','Desserts']::text[], 'VEG_AND_NON_VEG', 4.9, 62, 350, 18, 61, 12.2, 'tier_extended', true, true, false, 'dessert-bee', 'Use DESSERT10: 10% off up to ₹35 (min ₹180)', array['Brownies, cake jars & Korean cheese buns','Open till 10 PM Sat-Sun (5 PM weekdays); redeems Loop Coins on weekend Dineout']::text[], 'Mon-Fri: 10:00-17:00; Sat-Sun: 10:00-22:00', 18);
insert into public.menu_items (id, venue_id, name, category, description, price, mrp, is_veg, is_bestseller, is_pocket_pick, in_stock, coins_eligible, portion, sort_order) values
  ('item_lemon_tree_kitchen_chicken_dum_biryani', 'res_lemon_tree_kitchen', 'Chicken Dum Biryani', 'Biryani', 'Fragrant rice layered with tender chicken and warming spices.', 210, 210, false, false, false, true, true, 'Serves 1', 0),
  ('item_lemon_tree_kitchen_egg_biryani', 'res_lemon_tree_kitchen', 'Egg Biryani', 'Biryani', 'Spiced long-grain rice served with boiled eggs.', 160, 160, false, false, false, true, true, 'Serves 1', 1),
  ('item_lemon_tree_kitchen_vegetable_biryani', 'res_lemon_tree_kitchen', 'Vegetable Biryani', 'Biryani', 'Aromatic rice tossed with vegetables and gentle whole spices.', 145, 145, true, false, true, true, true, 'Serves 1', 2),
  ('item_lemon_tree_kitchen_chicken_65', 'res_lemon_tree_kitchen', 'Chicken 65', 'Starters', 'Crisp chicken bites coated in a lively chilli-spice marinade.', 195, 195, false, false, false, true, true, 'Serves 1', 3),
  ('item_lemon_tree_kitchen_pepper_chicken', 'res_lemon_tree_kitchen', 'Pepper Chicken', 'Starters', 'Chicken tossed with freshly cracked pepper and curry leaves.', 220, 220, false, false, false, true, true, 'Serves 1', 4),
  ('item_lemon_tree_kitchen_chilli_chicken', 'res_lemon_tree_kitchen', 'Chilli Chicken', 'Chinese', 'Golden chicken tossed in a glossy chilli and capsicum sauce.', 215, 215, false, false, false, true, true, 'Serves 1', 5),
  ('item_lemon_tree_kitchen_gobi_65', 'res_lemon_tree_kitchen', 'Gobi 65', 'Starters', 'Crisp cauliflower florets with a savoury spice coating.', 145, 145, true, false, true, true, true, 'Serves 1', 6),
  ('item_lemon_tree_kitchen_chicken_fried_rice', 'res_lemon_tree_kitchen', 'Chicken Fried Rice', 'Chinese', 'Wok-tossed rice with chicken, vegetables and aromatics.', 190, 190, false, false, false, true, true, 'Serves 1', 7),
  ('item_lemon_tree_kitchen_egg_fried_rice', 'res_lemon_tree_kitchen', 'Egg Fried Rice', 'Chinese', 'Wok-tossed rice with egg and finely chopped vegetables.', 155, 155, false, false, false, true, true, 'Serves 1', 8),
  ('item_lemon_tree_kitchen_veg_fried_rice', 'res_lemon_tree_kitchen', 'Veg Fried Rice', 'Chinese', 'Fluffy rice tossed with colourful vegetables in the wok.', 140, 140, true, false, true, true, true, 'Serves 1', 9),
  ('item_lemon_tree_kitchen_chicken_noodles', 'res_lemon_tree_kitchen', 'Chicken Noodles', 'Chinese', 'Noodles tossed hot with chicken and crunchy vegetables.', 190, 190, false, false, false, true, true, 'Serves 1', 10),
  ('item_lemon_tree_kitchen_veg_noodles', 'res_lemon_tree_kitchen', 'Veg Noodles', 'Chinese', 'Soft noodles stir-fried with vegetables and mild seasonings.', 140, 140, true, false, true, true, true, 'Serves 1', 11),
  ('item_lemon_tree_kitchen_chicken_gravy', 'res_lemon_tree_kitchen', 'Chicken Gravy', 'Curries', 'Chicken simmered in a rich onion-tomato masala.', 210, 210, false, false, false, true, true, 'Serves 1', 12),
  ('item_lemon_tree_kitchen_paneer_butter_masala', 'res_lemon_tree_kitchen', 'Paneer Butter Masala', 'Curries', 'Soft paneer in a creamy, gently spiced tomato gravy.', 220, 220, true, false, false, true, true, 'Serves 1', 13),
  ('item_lemon_tree_kitchen_butter_naan', 'res_lemon_tree_kitchen', 'Butter Naan', 'Breads', 'A soft tandoor-style bread brushed with butter.', 60, 60, true, false, true, true, true, '1 pc', 14),
  ('item_lemon_tree_kitchen_tandoori_roti', 'res_lemon_tree_kitchen', 'Tandoori Roti', 'Breads', 'Whole-wheat flatbread cooked until lightly blistered.', 40, 40, true, false, true, true, true, '1 pc', 15),
  ('item_lemon_tree_kitchen_lemon_soda', 'res_lemon_tree_kitchen', 'Lemon Soda', 'Beverages', 'A sparkling citrus cooler with a refreshing tang.', 55, 55, true, false, true, true, true, '300 ml', 16),
  ('item_lemon_tree_kitchen_lime_juice', 'res_lemon_tree_kitchen', 'Lime Juice', 'Beverages', 'Fresh-tasting lime cooler served chilled.', 50, 50, true, false, true, true, true, '300 ml', 17),
  ('item_skj_multi_cuisine_chicken_biryani', 'res_skj_multi_cuisine', 'Chicken Biryani', 'Biryani', 'Aromatic rice and chicken layered with warm spices.', 210, 210, false, false, false, true, true, 'Serves 1', 0),
  ('item_skj_multi_cuisine_mutton_biryani', 'res_skj_multi_cuisine', 'Mutton Biryani', 'Biryani', 'Fragrant biryani rice paired with tender mutton.', 310, 310, false, false, false, true, true, 'Serves 1', 1),
  ('item_skj_multi_cuisine_veg_biryani', 'res_skj_multi_cuisine', 'Veg Biryani', 'Biryani', 'Spiced rice folded with a colourful mix of vegetables.', 150, 150, true, false, true, true, true, 'Serves 1', 2),
  ('item_skj_multi_cuisine_chicken_65', 'res_skj_multi_cuisine', 'Chicken 65', 'Starters', 'Crunchy chicken bites with a bold chilli-spice finish.', 190, 190, false, false, false, true, true, 'Serves 1', 3),
  ('item_skj_multi_cuisine_dragon_chicken', 'res_skj_multi_cuisine', 'Dragon Chicken', 'Starters', 'Crisp chicken tossed with peppers in a spicy sauce.', 220, 220, false, false, false, true, true, 'Serves 1', 4),
  ('item_skj_multi_cuisine_gobi_manchurian', 'res_skj_multi_cuisine', 'Gobi Manchurian', 'Starters', 'Crispy cauliflower coated in a tangy Indo-Chinese sauce.', 160, 160, true, false, false, true, true, 'Serves 1', 5),
  ('item_skj_multi_cuisine_paneer_65', 'res_skj_multi_cuisine', 'Paneer 65', 'Starters', 'Golden paneer bites coated in a savoury spiced crust.', 190, 190, true, false, false, true, true, 'Serves 1', 6),
  ('item_skj_multi_cuisine_chicken_fried_rice', 'res_skj_multi_cuisine', 'Chicken Fried Rice', 'Chinese', 'Wok-fried rice with chicken and chopped vegetables.', 185, 185, false, false, false, true, true, 'Serves 1', 7),
  ('item_skj_multi_cuisine_schezwan_egg_fried_rice', 'res_skj_multi_cuisine', 'Schezwan Egg Fried Rice', 'Chinese', 'Egg fried rice with a punchy schezwan-style sauce.', 175, 175, false, false, false, true, true, 'Serves 1', 8),
  ('item_skj_multi_cuisine_veg_fried_rice', 'res_skj_multi_cuisine', 'Veg Fried Rice', 'Chinese', 'Rice tossed in a hot wok with crisp vegetables.', 140, 140, true, false, true, true, true, 'Serves 1', 9),
  ('item_skj_multi_cuisine_chicken_hakka_noodles', 'res_skj_multi_cuisine', 'Chicken Hakka Noodles', 'Chinese', 'Stir-fried noodles with chicken and crunchy vegetables.', 185, 185, false, false, false, true, true, 'Serves 1', 10),
  ('item_skj_multi_cuisine_veg_hakka_noodles', 'res_skj_multi_cuisine', 'Veg Hakka Noodles', 'Chinese', 'Noodles tossed with vegetables and savoury seasonings.', 145, 145, true, false, true, true, true, 'Serves 1', 11),
  ('item_skj_multi_cuisine_butter_chicken', 'res_skj_multi_cuisine', 'Butter Chicken', 'Curries', 'Chicken in a creamy tomato gravy with gentle spices.', 240, 240, false, false, false, true, true, 'Serves 1', 12),
  ('item_skj_multi_cuisine_kadai_paneer', 'res_skj_multi_cuisine', 'Kadai Paneer', 'Curries', 'Paneer and peppers simmered in a fragrant kadai masala.', 220, 220, true, false, false, true, true, 'Serves 1', 13),
  ('item_skj_multi_cuisine_butter_naan', 'res_skj_multi_cuisine', 'Butter Naan', 'Breads', 'Soft flatbread with a buttery finish.', 60, 60, true, false, true, true, true, '1 pc', 14),
  ('item_skj_multi_cuisine_wheat_roti', 'res_skj_multi_cuisine', 'Wheat Roti', 'Breads', 'A simple whole-wheat flatbread, cooked until tender.', 35, 35, true, false, true, true, true, '1 pc', 15),
  ('item_skj_multi_cuisine_sweet_lime_juice', 'res_skj_multi_cuisine', 'Sweet Lime Juice', 'Beverages', 'A chilled, citrusy drink with a mellow sweetness.', 70, 70, true, false, true, true, true, '300 ml', 16),
  ('item_skj_multi_cuisine_masala_buttermilk', 'res_skj_multi_cuisine', 'Masala Buttermilk', 'Beverages', 'Cooling buttermilk with a delicate savoury seasoning.', 45, 45, true, false, true, true, true, '250 ml', 17),
  ('item_nivis_kitchen_idli_sambar', 'res_nivis_kitchen', 'Idli Sambar', 'South Indian Tiffin', 'Soft steamed rice cakes paired with warm lentil sambar.', 65, 65, true, false, true, true, true, '2 pcs', 0),
  ('item_nivis_kitchen_medu_vada', 'res_nivis_kitchen', 'Medu Vada', 'South Indian Tiffin', 'Golden lentil fritters with a crisp edge and fluffy centre.', 65, 65, true, false, true, true, true, '2 pcs', 1),
  ('item_nivis_kitchen_ven_pongal', 'res_nivis_kitchen', 'Ven Pongal', 'South Indian Tiffin', 'Comforting rice and lentils seasoned with pepper and cumin.', 90, 90, true, false, true, true, true, 'Serves 1', 2),
  ('item_nivis_kitchen_rava_upma', 'res_nivis_kitchen', 'Rava Upma', 'South Indian Tiffin', 'Fluffy semolina cooked with gentle spices and a touch of ghee.', 80, 80, true, false, true, true, true, 'Serves 1', 3),
  ('item_nivis_kitchen_plain_dosa', 'res_nivis_kitchen', 'Plain Dosa', 'South Indian Tiffin', 'A thin, crisp fermented rice-and-lentil crepe.', 80, 80, true, false, true, true, true, '1 pc', 4),
  ('item_nivis_kitchen_kara_dosa', 'res_nivis_kitchen', 'Kara Dosa', 'South Indian Tiffin', 'A crisp dosa with a punchy chilli-seasoned topping.', 110, 110, true, false, true, true, true, '1 pc', 5),
  ('item_nivis_kitchen_ghee_roast_dosa', 'res_nivis_kitchen', 'Ghee Roast Dosa', 'South Indian Tiffin', 'A golden dosa with the fragrant richness of ghee.', 135, 135, true, false, true, true, true, '1 pc', 6),
  ('item_nivis_kitchen_onion_uthappam', 'res_nivis_kitchen', 'Onion Uthappam', 'South Indian Tiffin', 'A thick, soft uthappam topped with chopped onion.', 115, 115, true, false, true, true, true, '1 pc', 7),
  ('item_nivis_kitchen_idiyappam', 'res_nivis_kitchen', 'Idiyappam', 'South Indian Tiffin', 'Delicate steamed rice noodles with a soft texture.', 90, 90, true, false, true, true, true, '2 pcs', 8),
  ('item_nivis_kitchen_poori_masala', 'res_nivis_kitchen', 'Poori Masala', 'South Indian Tiffin', 'Puffed golden pooris served with a comforting potato masala.', 105, 105, true, false, true, true, true, '2 pcs', 9),
  ('item_nivis_kitchen_curd_rice', 'res_nivis_kitchen', 'Curd Rice', 'Rice Bowls', 'Cooling curd rice with a light savoury tempering.', 90, 90, true, false, true, true, true, 'Serves 1', 10),
  ('item_nivis_kitchen_lemon_rice', 'res_nivis_kitchen', 'Lemon Rice', 'Rice Bowls', 'Rice brightened with lemon and a fragrant tempering.', 95, 95, true, false, true, true, true, 'Serves 1', 11),
  ('item_nivis_kitchen_sambar_rice', 'res_nivis_kitchen', 'Sambar Rice', 'Rice Bowls', 'Rice mixed with hearty lentil sambar and vegetables.', 110, 110, true, false, true, true, true, 'Serves 1', 12),
  ('item_nivis_kitchen_chana_sundal', 'res_nivis_kitchen', 'Chana Sundal', 'Snacks', 'Tender chickpeas tossed with coconut and spices.', 65, 65, true, false, true, true, true, 'Serves 1', 13),
  ('item_nivis_kitchen_samosa_chaat', 'res_nivis_kitchen', 'Samosa Chaat', 'Chaat', 'A crisp samosa layered with chutneys and chaat flavours.', 110, 110, true, false, true, true, true, 'Serves 1', 14),
  ('item_nivis_kitchen_bhel_puri', 'res_nivis_kitchen', 'Bhel Puri', 'Chaat', 'Puffed rice tossed with tangy chutneys and crunchy bits.', 95, 95, true, false, true, true, true, 'Serves 1', 15),
  ('item_nivis_kitchen_filter_coffee', 'res_nivis_kitchen', 'Filter Coffee', 'Beverages', 'Aromatic South Indian coffee with milk and a frothy finish.', 45, 45, true, false, true, true, true, '150 ml', 16),
  ('item_nivis_kitchen_masala_tea', 'res_nivis_kitchen', 'Masala Tea', 'Beverages', 'Milk tea infused with warming spices.', 35, 35, true, false, true, true, true, '150 ml', 17),
  ('item_nellai_raja_tiffin_idli_sambar', 'res_nellai_raja_tiffin', 'Idli Sambar', 'South Indian Tiffin', 'Soft idlis served with sambar and chutney.', 50, 50, true, false, true, true, true, '2 pcs', 0),
  ('item_nellai_raja_tiffin_medu_vada', 'res_nellai_raja_tiffin', 'Medu Vada', 'South Indian Tiffin', 'Crisp-edged urad dal fritters with a tender centre.', 50, 50, true, false, true, true, true, '2 pcs', 1),
  ('item_nellai_raja_tiffin_ven_pongal', 'res_nellai_raja_tiffin', 'Ven Pongal', 'South Indian Tiffin', 'Soft rice and lentils tempered with pepper and cumin.', 75, 75, true, false, true, true, true, 'Serves 1', 2),
  ('item_nellai_raja_tiffin_plain_dosa', 'res_nellai_raja_tiffin', 'Plain Dosa', 'South Indian Tiffin', 'A golden, crisp dosa with chutney and sambar.', 60, 60, true, false, true, true, true, '1 pc', 3),
  ('item_nellai_raja_tiffin_kal_dosa', 'res_nellai_raja_tiffin', 'Kal Dosa', 'South Indian Tiffin', 'Soft, thick dosas cooked on a hot griddle.', 70, 70, true, false, true, true, true, '2 pcs', 4),
  ('item_nellai_raja_tiffin_ghee_dosa', 'res_nellai_raja_tiffin', 'Ghee Dosa', 'South Indian Tiffin', 'A fragrant crisp dosa finished with golden ghee.', 110, 110, true, false, true, true, true, '1 pc', 5),
  ('item_nellai_raja_tiffin_podi_dosa', 'res_nellai_raja_tiffin', 'Podi Dosa', 'South Indian Tiffin', 'Crisp dosa dusted with aromatic lentil spice powder.', 90, 90, true, false, true, true, true, '1 pc', 6),
  ('item_nellai_raja_tiffin_kara_dosa', 'res_nellai_raja_tiffin', 'Kara Dosa', 'South Indian Tiffin', 'A griddle-crisp dosa with a fiery chilli spread.', 85, 85, true, false, true, true, true, '1 pc', 7),
  ('item_nellai_raja_tiffin_onion_dosa', 'res_nellai_raja_tiffin', 'Onion Dosa', 'South Indian Tiffin', 'A golden dosa scattered with finely chopped onion.', 95, 95, true, false, true, true, true, '1 pc', 8),
  ('item_nellai_raja_tiffin_egg_dosa', 'res_nellai_raja_tiffin', 'Egg Dosa', 'South Indian Tiffin', 'A savoury dosa cooked with a tender egg topping.', 100, 100, false, false, true, true, true, '1 pc', 9),
  ('item_nellai_raja_tiffin_double_egg_karam_dosa', 'res_nellai_raja_tiffin', 'Double Egg Karam Dosa', 'South Indian Tiffin', 'A hearty dosa with two eggs and a spicy karam finish.', 135, 135, false, false, true, true, true, '1 pc', 10),
  ('item_nellai_raja_tiffin_onion_uthappam', 'res_nellai_raja_tiffin', 'Onion Uthappam', 'South Indian Tiffin', 'A thick, soft uthappam topped with sweet onions.', 95, 95, true, false, true, true, true, '1 pc', 11),
  ('item_nellai_raja_tiffin_podi_uthappam', 'res_nellai_raja_tiffin', 'Podi Uthappam', 'South Indian Tiffin', 'A fluffy uthappam with a generous sprinkle of spice powder.', 90, 90, true, false, true, true, true, '1 pc', 12),
  ('item_nellai_raja_tiffin_idiyappam', 'res_nellai_raja_tiffin', 'Idiyappam', 'South Indian Tiffin', 'Soft steamed rice noodles for a comforting tiffin.', 75, 75, true, false, true, true, true, '2 pcs', 13),
  ('item_nellai_raja_tiffin_poori_masala', 'res_nellai_raja_tiffin', 'Poori Masala', 'South Indian Tiffin', 'Puffed pooris paired with warm potato masala.', 95, 95, true, false, true, true, true, '2 pcs', 14),
  ('item_nellai_raja_tiffin_parotta', 'res_nellai_raja_tiffin', 'Parotta', 'South Indian Tiffin', 'Flaky layered flatbreads with a savoury side.', 70, 70, true, false, true, true, true, '2 pcs', 15),
  ('item_nellai_raja_tiffin_filter_coffee', 'res_nellai_raja_tiffin', 'Filter Coffee', 'Beverages', 'Frothy South Indian filter coffee with milk.', 35, 35, true, false, true, true, true, '150 ml', 16),
  ('item_nellai_raja_tiffin_sukku_coffee', 'res_nellai_raja_tiffin', 'Sukku Coffee', 'Beverages', 'A warming drink infused with dry ginger and spice.', 35, 35, true, false, true, true, true, '150 ml', 17),
  ('item_nellai_nalabagam_idli_sambar', 'res_nellai_nalabagam', 'Idli Sambar', 'South Indian Tiffin', 'Pillowy idlis accompanied by homestyle sambar.', 60, 60, true, false, true, true, true, '2 pcs', 0),
  ('item_nellai_nalabagam_medu_vada', 'res_nellai_nalabagam', 'Medu Vada', 'South Indian Tiffin', 'Golden lentil fritters with a crisp shell.', 60, 60, true, false, true, true, true, '2 pcs', 1),
  ('item_nellai_nalabagam_ven_pongal', 'res_nellai_nalabagam', 'Ven Pongal', 'South Indian Tiffin', 'Rice and lentils finished with pepper, cumin and ghee.', 85, 85, true, false, true, true, true, 'Serves 1', 2),
  ('item_nellai_nalabagam_plain_dosa', 'res_nellai_nalabagam', 'Plain Dosa', 'South Indian Tiffin', 'A crisp, golden dosa with classic accompaniments.', 75, 75, true, false, true, true, true, '1 pc', 3),
  ('item_nellai_nalabagam_ghee_roast', 'res_nellai_nalabagam', 'Ghee Roast', 'South Indian Tiffin', 'Thin dosa roasted until crisp with fragrant ghee.', 125, 125, true, false, true, true, true, '1 pc', 4),
  ('item_nellai_nalabagam_podi_dosa', 'res_nellai_nalabagam', 'Podi Dosa', 'South Indian Tiffin', 'A golden dosa finished with spicy lentil powder.', 105, 105, true, false, true, true, true, '1 pc', 5),
  ('item_nellai_nalabagam_onion_uthappam', 'res_nellai_nalabagam', 'Onion Uthappam', 'South Indian Tiffin', 'A soft, thick dosa topped with chopped onions.', 110, 110, true, false, true, true, true, '1 pc', 6),
  ('item_nellai_nalabagam_poori_masala', 'res_nellai_nalabagam', 'Poori Masala', 'South Indian Tiffin', 'Puffed pooris served with a lightly spiced potato side.', 100, 100, true, false, true, true, true, '2 pcs', 7),
  ('item_nellai_nalabagam_tirunelveli_meals', 'res_nellai_nalabagam', 'Tirunelveli Meals', 'Meals', 'A generous South Indian meal with rice and traditional sides.', 180, 180, true, false, false, true, true, 'Serves 1', 8),
  ('item_nellai_nalabagam_sambar_rice', 'res_nellai_nalabagam', 'Sambar Rice', 'Rice Bowls', 'Rice and lentil sambar with vegetables and warming spices.', 120, 120, true, false, true, true, true, 'Serves 1', 9),
  ('item_nellai_nalabagam_rasam_rice', 'res_nellai_nalabagam', 'Rasam Rice', 'Rice Bowls', 'Comforting rice with peppery, tangy rasam.', 105, 105, true, false, true, true, true, 'Serves 1', 10),
  ('item_nellai_nalabagam_curd_rice', 'res_nellai_nalabagam', 'Curd Rice', 'Rice Bowls', 'Creamy curd rice with a gentle savoury tempering.', 100, 100, true, false, true, true, true, 'Serves 1', 11),
  ('item_nellai_nalabagam_lemon_rice', 'res_nellai_nalabagam', 'Lemon Rice', 'Rice Bowls', 'Citrus-bright rice with mustard and curry leaves.', 100, 100, true, false, true, true, true, 'Serves 1', 12),
  ('item_nellai_nalabagam_tamarind_rice', 'res_nellai_nalabagam', 'Tamarind Rice', 'Rice Bowls', 'Tangy tamarind rice with a nutty spice tempering.', 110, 110, true, false, true, true, true, 'Serves 1', 13),
  ('item_nellai_nalabagam_vegetable_poriyal', 'res_nellai_nalabagam', 'Vegetable Poriyal', 'Sides', 'Seasonal vegetables tossed with coconut and mild spices.', 70, 70, true, false, true, true, true, 'Serves 1', 14),
  ('item_nellai_nalabagam_appalam', 'res_nellai_nalabagam', 'Appalam', 'Sides', 'Light, crisp appalam for a crunchy meal companion.', 20, 20, true, false, true, true, true, '2 pcs', 15),
  ('item_nellai_nalabagam_filter_coffee', 'res_nellai_nalabagam', 'Filter Coffee', 'Beverages', 'Aromatic filter coffee with warm milk and froth.', 40, 40, true, false, true, true, true, '150 ml', 16),
  ('item_nellai_nalabagam_spiced_buttermilk', 'res_nellai_nalabagam', 'Spiced Buttermilk', 'Beverages', 'A cool, lightly seasoned yoghurt drink.', 45, 45, true, false, true, true, true, '250 ml', 17),
  ('item_ss_bucket_biryani_chicken_biryani_single', 'res_ss_bucket_biryani', 'Chicken Biryani Single', 'Biryani', 'A single serving of aromatic rice layered with chicken.', 240, 240, false, false, false, true, true, 'Serves 1', 0),
  ('item_ss_bucket_biryani_mutton_biryani_single', 'res_ss_bucket_biryani', 'Mutton Biryani Single', 'Biryani', 'Fragrant biryani rice with tender pieces of mutton.', 340, 340, false, false, false, true, true, 'Serves 1', 1),
  ('item_ss_bucket_biryani_egg_biryani_single', 'res_ss_bucket_biryani', 'Egg Biryani Single', 'Biryani', 'Spiced rice paired with boiled eggs for a filling meal.', 185, 185, false, false, false, true, true, 'Serves 1', 2),
  ('item_ss_bucket_biryani_veg_biryani_single', 'res_ss_bucket_biryani', 'Veg Biryani Single', 'Biryani', 'Aromatic rice cooked with vegetables and whole spices.', 165, 165, true, false, false, true, true, 'Serves 1', 3),
  ('item_ss_bucket_biryani_chicken_biryani_bucket_for_2', 'res_ss_bucket_biryani', 'Chicken Biryani Bucket for 2', 'Group Buckets', 'A shareable bucket of fragrant chicken biryani for two.', 470, 470, false, false, false, true, true, 'Bucket - Serves 2', 4),
  ('item_ss_bucket_biryani_chicken_biryani_bucket_for_4', 'res_ss_bucket_biryani', 'Chicken Biryani Bucket for 4', 'Group Buckets', 'A generous chicken biryani bucket for a student group.', 920, 920, false, false, false, true, true, 'Bucket - Serves 4', 5),
  ('item_ss_bucket_biryani_chicken_biryani_bucket_for_6', 'res_ss_bucket_biryani', 'Chicken Biryani Bucket for 6', 'Group Buckets', 'A family-size bucket of aromatic chicken biryani.', 1350, 1350, false, false, false, true, true, 'Bucket - Serves 6', 6),
  ('item_ss_bucket_biryani_mutton_biryani_bucket_for_4', 'res_ss_bucket_biryani', 'Mutton Biryani Bucket for 4', 'Group Buckets', 'A shareable bucket of mutton biryani with spiced rice.', 1320, 1320, false, false, false, true, true, 'Bucket - Serves 4', 7),
  ('item_ss_bucket_biryani_egg_biryani_bucket_for_4', 'res_ss_bucket_biryani', 'Egg Biryani Bucket for 4', 'Group Buckets', 'A group-sized bucket of egg biryani with warm spices.', 720, 720, false, false, false, true, true, 'Bucket - Serves 4', 8),
  ('item_ss_bucket_biryani_chicken_65', 'res_ss_bucket_biryani', 'Chicken 65', 'Starters', 'Crisp chicken bites tossed in a spicy Southern marinade.', 210, 210, false, false, false, true, true, 'Serves 1', 9),
  ('item_ss_bucket_biryani_chicken_65_family_pack', 'res_ss_bucket_biryani', 'Chicken 65 Family Pack', 'Starters', 'A larger helping of spicy crisp chicken bites for sharing.', 590, 590, false, false, false, true, true, 'Serves 3', 10),
  ('item_ss_bucket_biryani_pepper_chicken', 'res_ss_bucket_biryani', 'Pepper Chicken', 'Starters', 'Juicy chicken tossed with black pepper and aromatics.', 230, 230, false, false, false, true, true, 'Serves 1', 11),
  ('item_ss_bucket_biryani_chicken_lollipop', 'res_ss_bucket_biryani', 'Chicken Lollipop', 'Starters', 'Crisp-coated chicken lollipops with a savoury spice kick.', 240, 240, false, false, false, true, true, '4 pcs', 12),
  ('item_ss_bucket_biryani_chicken_fried_rice', 'res_ss_bucket_biryani', 'Chicken Fried Rice', 'Chinese', 'Rice stir-fried with chicken and chopped vegetables.', 200, 200, false, false, false, true, true, 'Serves 1', 13),
  ('item_ss_bucket_biryani_egg_fried_rice', 'res_ss_bucket_biryani', 'Egg Fried Rice', 'Chinese', 'Wok-tossed rice with egg and a delicate savoury finish.', 160, 160, false, false, false, true, true, 'Serves 1', 14),
  ('item_ss_bucket_biryani_boiled_egg', 'res_ss_bucket_biryani', 'Boiled Egg', 'Sides', 'A simple boiled egg to accompany a biryani meal.', 25, 25, false, false, true, true, true, '1 pc', 15),
  ('item_ss_bucket_biryani_onion_raita', 'res_ss_bucket_biryani', 'Onion Raita', 'Sides', 'Cool yoghurt and onion to balance warm biryani spices.', 35, 35, true, false, true, true, true, '100 ml', 16),
  ('item_ss_bucket_biryani_lime_soda', 'res_ss_bucket_biryani', 'Lime Soda', 'Beverages', 'A fizzy lime cooler served chilled.', 60, 60, true, false, true, true, true, '300 ml', 17),
  ('item_marakkesh_mandi_chicken_mandi_quarter', 'res_marakkesh_mandi', 'Chicken Mandi Quarter', 'Mandi', 'Fragrant mandi rice topped with a quarter portion of chicken.', 340, 340, false, false, false, true, true, 'Serves 1', 0),
  ('item_marakkesh_mandi_chicken_mandi_half', 'res_marakkesh_mandi', 'Chicken Mandi Half', 'Mandi', 'A generous half-chicken mandi platter for two to share.', 650, 650, false, false, false, true, true, 'Serves 2', 1),
  ('item_marakkesh_mandi_chicken_mandi_full', 'res_marakkesh_mandi', 'Chicken Mandi Full', 'Mandi', 'A full chicken over aromatic mandi rice for the table.', 1250, 1250, false, false, false, true, true, 'Serves 4', 2),
  ('item_marakkesh_mandi_mutton_mandi_single', 'res_marakkesh_mandi', 'Mutton Mandi Single', 'Mandi', 'Fragrant mandi rice accompanied by tender mutton.', 460, 460, false, false, false, true, true, 'Serves 1', 3),
  ('item_marakkesh_mandi_mutton_mandi_family_platter', 'res_marakkesh_mandi', 'Mutton Mandi Family Platter', 'Mandi', 'A generous platter of mutton and aromatic mandi rice.', 1750, 1750, false, false, false, true, true, 'Serves 4', 4),
  ('item_marakkesh_mandi_al_faham_chicken_quarter', 'res_marakkesh_mandi', 'Al Faham Chicken Quarter', 'Grills', 'Char-grilled chicken with a fragrant, lightly smoky spice crust.', 290, 290, false, false, false, true, true, 'Quarter chicken', 5),
  ('item_marakkesh_mandi_al_faham_chicken_half', 'res_marakkesh_mandi', 'Al Faham Chicken Half', 'Grills', 'A shareable half chicken grilled with aromatic spices.', 550, 550, false, false, false, true, true, 'Half chicken', 6),
  ('item_marakkesh_mandi_al_faham_chicken_full', 'res_marakkesh_mandi', 'Al Faham Chicken Full', 'Grills', 'A whole grilled chicken with a smoky, spiced finish.', 1050, 1050, false, false, false, true, true, 'Full chicken', 7),
  ('item_marakkesh_mandi_chicken_shawarma_roll', 'res_marakkesh_mandi', 'Chicken Shawarma Roll', 'Wraps', 'Warm flatbread wrapped around seasoned chicken and vegetables.', 160, 160, false, false, false, true, true, '1 roll', 8),
  ('item_marakkesh_mandi_chicken_shawarma_plate', 'res_marakkesh_mandi', 'Chicken Shawarma Plate', 'Wraps', 'Seasoned chicken served as a generous shawarma plate.', 240, 240, false, false, false, true, true, 'Serves 1', 9),
  ('item_marakkesh_mandi_hummus_with_pita', 'res_marakkesh_mandi', 'Hummus with Pita', 'Arabic Sides', 'Creamy chickpea dip paired with soft pita bread.', 180, 180, true, false, false, true, true, 'Serves 1', 10),
  ('item_marakkesh_mandi_moutabal_with_pita', 'res_marakkesh_mandi', 'Moutabal with Pita', 'Arabic Sides', 'Smoky aubergine dip accompanied by warm pita.', 190, 190, true, false, false, true, true, 'Serves 1', 11),
  ('item_marakkesh_mandi_falafel_plate', 'res_marakkesh_mandi', 'Falafel Plate', 'Arabic Sides', 'Crisp chickpea falafel served with a creamy dip.', 210, 210, true, false, false, true, true, 'Serves 1', 12),
  ('item_marakkesh_mandi_fattoush_salad', 'res_marakkesh_mandi', 'Fattoush Salad', 'Salads', 'A bright chopped salad with crisp bread and tangy dressing.', 190, 190, true, false, false, true, true, 'Serves 1', 13),
  ('item_marakkesh_mandi_garlic_dip', 'res_marakkesh_mandi', 'Garlic Dip', 'Arabic Sides', 'A fluffy, savoury garlic dip for grilled favourites.', 45, 45, true, false, true, true, true, '50 g', 14),
  ('item_marakkesh_mandi_pita_bread', 'res_marakkesh_mandi', 'Pita Bread', 'Breads', 'Soft, warm flatbreads ready for dipping and sharing.', 50, 50, true, false, true, true, true, '2 pcs', 15),
  ('item_marakkesh_mandi_mint_lime_cooler', 'res_marakkesh_mandi', 'Mint Lime Cooler', 'Beverages', 'A refreshing lime drink lifted with fresh mint.', 90, 90, true, false, true, true, true, '300 ml', 16),
  ('item_marakkesh_mandi_watermelon_juice', 'res_marakkesh_mandi', 'Watermelon Juice', 'Beverages', 'A chilled watermelon drink with a clean, fruity finish.', 90, 90, true, false, true, true, true, '300 ml', 17),
  ('item_raza_kitchen_chicken_biryani', 'res_raza_kitchen', 'Chicken Biryani', 'Biryani', 'Fragrant spiced rice layered with tender chicken.', 230, 230, false, false, false, true, true, 'Serves 1', 0),
  ('item_raza_kitchen_mutton_biryani', 'res_raza_kitchen', 'Mutton Biryani', 'Biryani', 'Aromatic biryani rice with hearty mutton pieces.', 330, 330, false, false, false, true, true, 'Serves 1', 1),
  ('item_raza_kitchen_prawn_biryani', 'res_raza_kitchen', 'Prawn Biryani', 'Biryani', 'Spiced biryani rice paired with succulent prawns.', 320, 320, false, false, false, true, true, 'Serves 1', 2),
  ('item_raza_kitchen_veg_biryani', 'res_raza_kitchen', 'Veg Biryani', 'Biryani', 'Fragrant vegetable biryani with warming whole spices.', 160, 160, true, false, false, true, true, 'Serves 1', 3),
  ('item_raza_kitchen_al_faham_chicken_half', 'res_raza_kitchen', 'Al Faham Chicken Half', 'Grills', 'A half chicken grilled with a smoky, spiced marinade.', 540, 540, false, false, false, true, true, 'Half chicken', 4),
  ('item_raza_kitchen_tandoori_chicken_quarter', 'res_raza_kitchen', 'Tandoori Chicken Quarter', 'Grills', 'Chicken marinated with yoghurt and spices, then grilled.', 280, 280, false, false, false, true, true, 'Quarter chicken', 5),
  ('item_raza_kitchen_chicken_shawarma_roll', 'res_raza_kitchen', 'Chicken Shawarma Roll', 'Wraps', 'Seasoned chicken and vegetables wrapped in soft flatbread.', 150, 150, false, false, true, true, true, '1 roll', 6),
  ('item_raza_kitchen_chicken_tikka', 'res_raza_kitchen', 'Chicken Tikka', 'Starters', 'Tender chicken pieces grilled in a spiced yoghurt marinade.', 250, 250, false, false, false, true, true, 'Serves 1', 7),
  ('item_raza_kitchen_chicken_65', 'res_raza_kitchen', 'Chicken 65', 'Starters', 'Crisp, chilli-spiced chicken bites for sharing.', 210, 210, false, false, false, true, true, 'Serves 1', 8),
  ('item_raza_kitchen_gobi_manchurian', 'res_raza_kitchen', 'Gobi Manchurian', 'Starters', 'Crisp cauliflower in a tangy Indo-Chinese sauce.', 160, 160, true, false, false, true, true, 'Serves 1', 9),
  ('item_raza_kitchen_chicken_fried_rice', 'res_raza_kitchen', 'Chicken Fried Rice', 'Chinese', 'Wok-fried rice with chicken and crunchy vegetables.', 200, 200, false, false, false, true, true, 'Serves 1', 10),
  ('item_raza_kitchen_schezwan_chicken_noodles', 'res_raza_kitchen', 'Schezwan Chicken Noodles', 'Chinese', 'Noodles with chicken and a fiery schezwan-style sauce.', 220, 220, false, false, false, true, true, 'Serves 1', 11),
  ('item_raza_kitchen_veg_fried_rice', 'res_raza_kitchen', 'Veg Fried Rice', 'Chinese', 'A hot-wok mix of rice and finely chopped vegetables.', 150, 150, true, false, true, true, true, 'Serves 1', 12),
  ('item_raza_kitchen_butter_chicken', 'res_raza_kitchen', 'Butter Chicken', 'Curries', 'Chicken in a creamy tomato gravy with gentle spices — prepared fresh at RAZA KITCHEN.', 250, 250, false, false, false, true, true, 'Serves 1', 13),
  ('item_raza_kitchen_paneer_butter_masala', 'res_raza_kitchen', 'Paneer Butter Masala', 'Curries', 'Paneer cubes in a rich, velvety tomato sauce.', 230, 230, true, false, false, true, true, 'Serves 1', 14),
  ('item_raza_kitchen_wheat_roti', 'res_raza_kitchen', 'Wheat Roti', 'Breads', 'A soft whole-wheat flatbread with light toasted spots.', 40, 40, true, false, true, true, true, '1 pc', 15),
  ('item_raza_kitchen_butter_naan', 'res_raza_kitchen', 'Butter Naan', 'Breads', 'Soft flatbread brushed with a buttery finish.', 65, 65, true, false, true, true, true, '1 pc', 16),
  ('item_raza_kitchen_fresh_lime_juice', 'res_raza_kitchen', 'Fresh Lime Juice', 'Beverages', 'A cooling lime drink with a bright citrus tang.', 60, 60, true, false, true, true, true, '300 ml', 17),
  ('item_sangeetha_veg_idli_sambar', 'res_sangeetha_veg', 'Idli Sambar', 'South Indian Tiffin', 'Fluffy steamed idlis with warm sambar and chutney.', 95, 95, true, false, true, true, true, '2 pcs', 0),
  ('item_sangeetha_veg_medu_vada', 'res_sangeetha_veg', 'Medu Vada', 'South Indian Tiffin', 'Crisp golden lentil fritters with a soft centre.', 95, 95, true, false, true, true, true, '2 pcs', 1),
  ('item_sangeetha_veg_ven_pongal', 'res_sangeetha_veg', 'Ven Pongal', 'South Indian Tiffin', 'Creamy rice and lentils fragrant with pepper and cumin.', 130, 130, true, false, true, true, true, 'Serves 1', 2),
  ('item_sangeetha_veg_plain_dosa', 'res_sangeetha_veg', 'Plain Dosa', 'South Indian Tiffin', 'A thin golden dosa with traditional accompaniments.', 120, 120, true, false, true, true, true, '1 pc', 3),
  ('item_sangeetha_veg_ghee_roast_dosa', 'res_sangeetha_veg', 'Ghee Roast Dosa', 'South Indian Tiffin', 'A crisp golden dosa with the aroma of ghee.', 175, 175, true, false, false, true, true, '1 pc', 4),
  ('item_sangeetha_veg_masala_dosa', 'res_sangeetha_veg', 'Masala Dosa', 'South Indian Tiffin', 'A crisp dosa folded around a gently spiced potato filling.', 160, 160, true, false, false, true, true, '1 pc', 5),
  ('item_sangeetha_veg_onion_uthappam', 'res_sangeetha_veg', 'Onion Uthappam', 'South Indian Tiffin', 'A thick, soft uthappam dotted with onions.', 155, 155, true, false, false, true, true, '1 pc', 6),
  ('item_sangeetha_veg_poori_masala', 'res_sangeetha_veg', 'Poori Masala', 'South Indian Tiffin', 'Puffed pooris served with warm potato masala.', 145, 145, true, false, true, true, true, '2 pcs', 7),
  ('item_sangeetha_veg_south_indian_meals', 'res_sangeetha_veg', 'South Indian Meals', 'Meals', 'Rice and a selection of comforting South Indian sides.', 240, 240, true, false, false, true, true, 'Serves 1', 8),
  ('item_sangeetha_veg_mini_tiffin', 'res_sangeetha_veg', 'Mini Tiffin', 'South Indian Tiffin', 'A small assortment of breakfast favourites on one plate.', 190, 190, true, false, false, true, true, 'Serves 1', 9),
  ('item_sangeetha_veg_curd_rice', 'res_sangeetha_veg', 'Curd Rice', 'Rice Bowls', 'Cooling curd rice finished with a delicate tempering.', 145, 145, true, false, true, true, true, 'Serves 1', 10),
  ('item_sangeetha_veg_veg_fried_rice', 'res_sangeetha_veg', 'Veg Fried Rice', 'Chinese', 'Wok-tossed rice with vegetables and savoury seasonings.', 210, 210, true, false, false, true, true, 'Serves 1', 11),
  ('item_sangeetha_veg_gobi_manchurian', 'res_sangeetha_veg', 'Gobi Manchurian', 'Starters', 'Crisp cauliflower tossed in a tangy Indo-Chinese sauce.', 220, 220, true, false, false, true, true, 'Serves 1', 12),
  ('item_sangeetha_veg_paneer_butter_masala', 'res_sangeetha_veg', 'Paneer Butter Masala', 'Curries', 'Soft paneer in a rich, gently spiced tomato gravy.', 270, 270, true, false, false, true, true, 'Serves 1', 13),
  ('item_sangeetha_veg_jain_dal_tadka', 'res_sangeetha_veg', 'Jain Dal Tadka', 'Jain Options', 'Yellow lentils with a fragrant, onion-and-garlic-free tempering.', 210, 210, true, false, false, true, true, 'Serves 1', 14),
  ('item_sangeetha_veg_jain_paneer_masala', 'res_sangeetha_veg', 'Jain Paneer Masala', 'Jain Options', 'Paneer in a smooth gravy prepared without onion or garlic.', 280, 280, true, false, false, true, true, 'Serves 1', 15),
  ('item_sangeetha_veg_phulka', 'res_sangeetha_veg', 'Phulka', 'Breads', 'A light whole-wheat flatbread, puffed until soft.', 45, 45, true, false, true, true, true, '1 pc', 16),
  ('item_sangeetha_veg_filter_coffee', 'res_sangeetha_veg', 'Filter Coffee', 'Beverages', 'Frothy South Indian filter coffee with warm milk.', 65, 65, true, false, true, true, true, '150 ml', 17),
  ('item_sri_motel_highway_idli_sambar', 'res_sri_motel_highway', 'Idli Sambar', 'South Indian Tiffin', 'Soft steamed idlis with warm lentil sambar.', 85, 85, true, false, true, true, true, '2 pcs', 0),
  ('item_sri_motel_highway_medu_vada', 'res_sri_motel_highway', 'Medu Vada', 'South Indian Tiffin', 'Crispy lentil fritters with a fluffy centre.', 85, 85, true, false, true, true, true, '2 pcs', 1),
  ('item_sri_motel_highway_ven_pongal', 'res_sri_motel_highway', 'Ven Pongal', 'South Indian Tiffin', 'Comforting rice and lentils with pepper, cumin and ghee.', 115, 115, true, false, true, true, true, 'Serves 1', 2),
  ('item_sri_motel_highway_plain_dosa', 'res_sri_motel_highway', 'Plain Dosa', 'South Indian Tiffin', 'A golden, crisp dosa served with classic sides.', 105, 105, true, false, true, true, true, '1 pc', 3),
  ('item_sri_motel_highway_ghee_roast_dosa', 'res_sri_motel_highway', 'Ghee Roast Dosa', 'South Indian Tiffin', 'A thin dosa roasted crisp with fragrant ghee.', 160, 160, true, false, false, true, true, '1 pc', 4),
  ('item_sri_motel_highway_masala_dosa', 'res_sri_motel_highway', 'Masala Dosa', 'South Indian Tiffin', 'Crisp dosa folded around a gently spiced potato filling.', 145, 145, true, false, true, true, true, '1 pc', 5),
  ('item_sri_motel_highway_onion_uthappam', 'res_sri_motel_highway', 'Onion Uthappam', 'South Indian Tiffin', 'A soft griddle cake topped with chopped onion.', 145, 145, true, false, true, true, true, '1 pc', 6),
  ('item_sri_motel_highway_poori_masala', 'res_sri_motel_highway', 'Poori Masala', 'South Indian Tiffin', 'Puffed pooris accompanied by warm potato masala.', 135, 135, true, false, true, true, true, '2 pcs', 7),
  ('item_sri_motel_highway_south_indian_meals', 'res_sri_motel_highway', 'South Indian Meals', 'Meals', 'A balanced rice meal with a selection of regional sides.', 220, 220, true, false, false, true, true, 'Serves 1', 8),
  ('item_sri_motel_highway_curd_rice', 'res_sri_motel_highway', 'Curd Rice', 'Rice Bowls', 'Cooling curd rice with a light savoury tempering — prepared fresh at Sri Motel Highway(Jain''s).', 130, 130, true, false, true, true, true, 'Serves 1', 9),
  ('item_sri_motel_highway_veg_fried_rice', 'res_sri_motel_highway', 'Veg Fried Rice', 'Chinese', 'Rice tossed with vegetables and a mild savoury seasoning.', 195, 195, true, false, false, true, true, 'Serves 1', 10),
  ('item_sri_motel_highway_paneer_butter_masala', 'res_sri_motel_highway', 'Paneer Butter Masala', 'Curries', 'Paneer cubes simmered in a creamy tomato sauce.', 250, 250, true, false, false, true, true, 'Serves 1', 11),
  ('item_sri_motel_highway_jain_dal_tadka', 'res_sri_motel_highway', 'Jain Dal Tadka', 'Jain Options', 'Yellow lentils tempered without onion or garlic.', 195, 195, true, false, false, true, true, 'Serves 1', 12),
  ('item_sri_motel_highway_jain_paneer_masala', 'res_sri_motel_highway', 'Jain Paneer Masala', 'Jain Options', 'Paneer in a mild gravy prepared without onion or garlic.', 260, 260, true, false, false, true, true, 'Serves 1', 13),
  ('item_sri_motel_highway_jain_vegetable_pulao', 'res_sri_motel_highway', 'Jain Vegetable Pulao', 'Jain Options', 'Fragrant rice and vegetables prepared without onion, garlic or roots.', 220, 220, true, false, false, true, true, 'Serves 1', 14),
  ('item_sri_motel_highway_phulka', 'res_sri_motel_highway', 'Phulka', 'Breads', 'A light, soft whole-wheat flatbread.', 40, 40, true, false, true, true, true, '1 pc', 15),
  ('item_sri_motel_highway_sweet_lassi', 'res_sri_motel_highway', 'Sweet Lassi', 'Beverages', 'A creamy chilled yoghurt drink with gentle sweetness.', 100, 100, true, false, true, true, true, '250 ml', 16),
  ('item_sri_motel_highway_filter_coffee', 'res_sri_motel_highway', 'Filter Coffee', 'Beverages', 'Aromatic filter coffee with warm milk and a frothy top.', 55, 55, true, false, true, true, true, '150 ml', 17),
  ('fc_tummy_temptation_item_veg_puff', 'fc_tummy_temptation', 'Veg Puff', 'Bakery Savouries', 'Flaky golden pastry filled with gently spiced vegetables.', 40, 40, true, false, true, true, true, '1 pc', 0),
  ('fc_tummy_temptation_item_egg_puff', 'fc_tummy_temptation', 'Egg Puff', 'Bakery Savouries', 'A crisp puff pastry wrapped around egg and savoury masala.', 55, 55, false, false, true, true, true, '1 pc', 1),
  ('fc_tummy_temptation_item_veg_samosa', 'fc_tummy_temptation', 'Veg Samosa', 'Snacks', 'A crisp triangular pastry filled with spiced potato and peas.', 35, 35, true, false, true, true, true, '1 pc', 2),
  ('fc_tummy_temptation_item_masala_fries', 'fc_tummy_temptation', 'Masala Fries', 'Snacks', 'Crisp potato fries tossed with a lively masala seasoning.', 95, 95, true, false, true, true, true, 'Serves 1', 3),
  ('fc_tummy_temptation_item_veg_grilled_sandwich', 'fc_tummy_temptation', 'Veg Grilled Sandwich', 'Sandwiches', 'Toasted bread filled with crunchy vegetables and a savoury spread.', 110, 110, true, false, true, true, true, '2 halves', 4),
  ('fc_tummy_temptation_item_chicken_sandwich', 'fc_tummy_temptation', 'Chicken Sandwich', 'Sandwiches', 'A hearty toasted sandwich with seasoned chicken and vegetables.', 165, 165, false, false, false, true, true, '2 halves', 5),
  ('fc_tummy_temptation_item_veg_burger', 'fc_tummy_temptation', 'Veg Burger', 'Burgers', 'A soft bun layered with a crisp vegetable patty and salad.', 110, 110, true, false, true, true, true, '1 burger', 6),
  ('fc_tummy_temptation_item_chicken_shawarma_roll', 'fc_tummy_temptation', 'Chicken Shawarma Roll', 'Wraps', 'Warm flatbread rolled around seasoned chicken and vegetables.', 160, 160, false, false, false, true, true, '1 roll', 7),
  ('fc_tummy_temptation_item_veg_fried_rice', 'fc_tummy_temptation', 'Veg Fried Rice', 'Rice Bowls', 'Fluffy rice tossed in the wok with finely chopped vegetables.', 140, 140, true, false, true, true, true, 'Serves 1', 8),
  ('fc_tummy_temptation_item_chicken_fried_rice', 'fc_tummy_temptation', 'Chicken Fried Rice', 'Rice Bowls', 'Wok-tossed rice with chicken, vegetables and aromatics — prepared fresh at Tummy Temptation.', 190, 190, false, false, false, true, true, 'Serves 1', 9),
  ('fc_tummy_temptation_item_chicken_biryani', 'fc_tummy_temptation', 'Chicken Biryani', 'Rice Bowls', 'Fragrant rice layered with tender chicken and warm spices.', 220, 220, false, false, false, true, true, 'Serves 1', 10),
  ('fc_tummy_temptation_item_chicken_65', 'fc_tummy_temptation', 'Chicken 65', 'Starters', 'Crisp chicken bites with a punchy Southern spice coating.', 190, 190, false, false, false, true, true, 'Serves 1', 11),
  ('fc_tummy_temptation_item_lime_juice', 'fc_tummy_temptation', 'Lime Juice', 'Beverages', 'A refreshing citrus cooler with a bright lime tang.', 50, 50, true, false, true, true, true, '300 ml', 12),
  ('fc_tummy_temptation_item_watermelon_juice', 'fc_tummy_temptation', 'Watermelon Juice', 'Beverages', 'A chilled fruit drink with the clean sweetness of watermelon.', 75, 75, true, false, true, true, true, '300 ml', 13),
  ('fc_tummy_temptation_item_mixed_veg_snack_box', 'fc_tummy_temptation', 'Mixed Veg Snack Box', 'Party Boxes', 'A shareable assortment of vegetable puffs, cutlets and samosas.', 420, 420, true, false, false, true, true, '10 pcs - Serves 5', 14),
  ('fc_tummy_temptation_item_chicken_party_platter', 'fc_tummy_temptation', 'Chicken Party Platter', 'Party Boxes', 'A shareable assortment of seasoned chicken bites and fries.', 650, 650, false, false, false, true, true, 'Serves 4', 15),
  ('fc_geant_cafe_item_veg_puff', 'fc_geant_cafe', 'Veg Puff', 'Bakery Savouries', 'Flaky golden pastry filled with gently spiced vegetables — prepared fresh at Geant cafe.', 40, 40, true, false, true, true, true, '1 pc', 0),
  ('fc_geant_cafe_item_egg_puff', 'fc_geant_cafe', 'Egg Puff', 'Bakery Savouries', 'A crisp puff pastry wrapped around egg and savoury masala — prepared fresh at Geant cafe.', 55, 55, false, false, true, true, true, '1 pc', 1),
  ('fc_geant_cafe_item_paneer_puff', 'fc_geant_cafe', 'Paneer Puff', 'Bakery Savouries', 'Flaky pastry stuffed with seasoned paneer and vegetables.', 65, 65, true, false, true, true, true, '1 pc', 2),
  ('fc_geant_cafe_item_veg_samosa', 'fc_geant_cafe', 'Veg Samosa', 'Snacks', 'A crisp triangular pastry filled with spiced potato and peas — prepared fresh at Geant cafe.', 35, 35, true, false, true, true, true, '1 pc', 3),
  ('fc_geant_cafe_item_veg_cutlet', 'fc_geant_cafe', 'Veg Cutlet', 'Snacks', 'Golden crumb-coated vegetable patties with a savoury centre.', 55, 55, true, false, true, true, true, '2 pcs', 4),
  ('fc_geant_cafe_item_veg_grilled_sandwich', 'fc_geant_cafe', 'Veg Grilled Sandwich', 'Sandwiches', 'Toasted bread filled with crunchy vegetables and a savoury spread — prepared fresh at Geant cafe.', 110, 110, true, false, true, true, true, '2 halves', 5),
  ('fc_geant_cafe_item_cheese_corn_sandwich', 'fc_geant_cafe', 'Cheese Corn Sandwich', 'Sandwiches', 'A golden grilled sandwich with sweet corn and melted cheese.', 135, 135, true, false, true, true, true, '2 halves', 6),
  ('fc_geant_cafe_item_chicken_sandwich', 'fc_geant_cafe', 'Chicken Sandwich', 'Sandwiches', 'A hearty toasted sandwich with seasoned chicken and vegetables — prepared fresh at Geant cafe.', 165, 165, false, false, false, true, true, '2 halves', 7),
  ('fc_geant_cafe_item_masala_fries', 'fc_geant_cafe', 'Masala Fries', 'Snacks', 'Crisp potato fries tossed with a lively masala seasoning — prepared fresh at Geant cafe.', 95, 95, true, false, true, true, true, 'Serves 1', 8),
  ('fc_geant_cafe_item_butter_croissant', 'fc_geant_cafe', 'Butter Croissant', 'Bakery Savouries', 'A flaky, buttery pastry with delicate golden layers.', 95, 95, true, false, true, true, true, '1 pc', 9),
  ('fc_geant_cafe_item_eggless_chocolate_chip_cookie', 'fc_geant_cafe', 'Eggless Chocolate Chip Cookie', 'Cookies', 'A crisp-edged eggless cookie dotted with chocolate chips.', 45, 45, true, false, true, true, true, '1 pc', 10),
  ('fc_geant_cafe_item_tea', 'fc_geant_cafe', 'Tea', 'Beverages', 'A comforting cup of hot milk tea.', 25, 25, true, false, true, true, true, '150 ml', 11),
  ('fc_geant_cafe_item_masala_tea', 'fc_geant_cafe', 'Masala Tea', 'Beverages', 'Milk tea infused with fragrant warming spices.', 35, 35, true, false, true, true, true, '150 ml', 12),
  ('fc_geant_cafe_item_filter_coffee', 'fc_geant_cafe', 'Filter Coffee', 'Beverages', 'Aromatic South Indian filter coffee with warm, frothy milk.', 45, 45, true, false, true, true, true, '150 ml', 13),
  ('fc_geant_cafe_item_lime_juice', 'fc_geant_cafe', 'Lime Juice', 'Beverages', 'A refreshing citrus cooler with a bright lime tang — prepared fresh at Geant cafe.', 50, 50, true, false, true, true, true, '300 ml', 14),
  ('fc_geant_cafe_item_veg_puff_party_box', 'fc_geant_cafe', 'Veg Puff Party Box', 'Party Boxes', 'Ten flaky vegetable puffs packed for a savoury group break.', 360, 360, true, false, false, true, true, '10 pcs - Serves 5', 15),
  ('fc_ganesh_food_court_item_idli_sambar', 'fc_ganesh_food_court', 'Idli Sambar', 'Breakfast', 'Soft steamed idlis served with warming lentil sambar.', 65, 65, true, false, true, true, true, '2 pcs', 0),
  ('fc_ganesh_food_court_item_masala_dosa', 'fc_ganesh_food_court', 'Masala Dosa', 'Breakfast', 'A golden crisp dosa folded around a gently spiced potato filling.', 110, 110, true, false, true, true, true, '1 pc', 1),
  ('fc_ganesh_food_court_item_ven_pongal', 'fc_ganesh_food_court', 'Ven Pongal', 'Breakfast', 'Soft rice and lentils seasoned with pepper and cumin.', 90, 90, true, false, true, true, true, 'Serves 1', 2),
  ('fc_ganesh_food_court_item_south_indian_meals', 'fc_ganesh_food_court', 'South Indian Meals', 'Meals', 'A comforting rice meal accompanied by regional sides.', 160, 160, true, false, false, true, true, 'Serves 1', 3),
  ('fc_ganesh_food_court_item_veg_fried_rice', 'fc_ganesh_food_court', 'Veg Fried Rice', 'Rice Bowls', 'Fluffy rice tossed in the wok with finely chopped vegetables — prepared fresh at Ganesh Food Court.', 140, 140, true, false, true, true, true, 'Serves 1', 4),
  ('fc_ganesh_food_court_item_egg_fried_rice', 'fc_ganesh_food_court', 'Egg Fried Rice', 'Rice Bowls', 'Wok-fried rice with egg and crunchy vegetables.', 160, 160, false, false, false, true, true, 'Serves 1', 5),
  ('fc_ganesh_food_court_item_chicken_fried_rice', 'fc_ganesh_food_court', 'Chicken Fried Rice', 'Rice Bowls', 'Wok-tossed rice with chicken, vegetables and aromatics — prepared fresh at Ganesh Food Court.', 190, 190, false, false, false, true, true, 'Serves 1', 6),
  ('fc_ganesh_food_court_item_chicken_biryani', 'fc_ganesh_food_court', 'Chicken Biryani', 'Rice Bowls', 'Fragrant rice layered with tender chicken and warm spices — prepared fresh at Ganesh Food Court.', 220, 220, false, false, false, true, true, 'Serves 1', 7),
  ('fc_ganesh_food_court_item_veg_noodles', 'fc_ganesh_food_court', 'Veg Noodles', 'Noodles', 'Noodles tossed with colourful vegetables and savoury seasoning.', 145, 145, true, false, true, true, true, 'Serves 1', 8),
  ('fc_ganesh_food_court_item_chicken_noodles', 'fc_ganesh_food_court', 'Chicken Noodles', 'Noodles', 'Stir-fried noodles with chicken and crunchy vegetables — prepared fresh at Ganesh Food Court.', 190, 190, false, false, false, true, true, 'Serves 1', 9),
  ('fc_ganesh_food_court_item_chicken_65', 'fc_ganesh_food_court', 'Chicken 65', 'Starters', 'Crisp chicken bites with a punchy Southern spice coating — prepared fresh at Ganesh Food Court.', 190, 190, false, false, false, true, true, 'Serves 1', 10),
  ('fc_ganesh_food_court_item_veg_cutlet', 'fc_ganesh_food_court', 'Veg Cutlet', 'Snacks', 'Golden crumb-coated vegetable patties with a savoury centre — prepared fresh at Ganesh Food Court.', 55, 55, true, false, true, true, true, '2 pcs', 11),
  ('fc_ganesh_food_court_item_onion_pakoda', 'fc_ganesh_food_court', 'Onion Pakoda', 'Snacks', 'Crisp onion fritters with a fragrant gram-flour coating.', 80, 80, true, false, true, true, true, 'Serves 1', 12),
  ('fc_ganesh_food_court_item_tea', 'fc_ganesh_food_court', 'Tea', 'Beverages', 'A comforting cup of hot milk tea — prepared fresh at Ganesh Food Court.', 25, 25, true, false, true, true, true, '150 ml', 13),
  ('fc_ganesh_food_court_item_filter_coffee', 'fc_ganesh_food_court', 'Filter Coffee', 'Beverages', 'Aromatic South Indian filter coffee with warm, frothy milk — prepared fresh at Ganesh Food Court.', 45, 45, true, false, true, true, true, '150 ml', 14),
  ('fc_ganesh_food_court_item_veg_sandwich_party_box', 'fc_ganesh_food_court', 'Veg Sandwich Party Box', 'Party Boxes', 'Four grilled vegetable sandwiches cut into shareable halves.', 420, 420, true, false, false, true, true, '8 halves - Serves 4', 15),
  ('cf_ze_flavors_item_veg_grilled_sandwich', 'cf_ze_flavors', 'Veg Grilled Sandwich', 'Sandwiches', 'Toasted bread filled with crunchy vegetables and a savoury spread — prepared fresh at Ze Flavors cafe.', 110, 110, true, false, true, true, true, '2 halves', 0),
  ('cf_ze_flavors_item_cheese_corn_sandwich', 'cf_ze_flavors', 'Cheese Corn Sandwich', 'Sandwiches', 'A golden grilled sandwich with sweet corn and melted cheese — prepared fresh at Ze Flavors cafe.', 135, 135, true, false, true, true, true, '2 halves', 1),
  ('cf_ze_flavors_item_paneer_tikka_sandwich', 'cf_ze_flavors', 'Paneer Tikka Sandwich', 'Sandwiches', 'Toasted bread packed with spiced paneer and vegetables.', 155, 155, true, false, false, true, true, '2 halves', 2),
  ('cf_ze_flavors_item_chicken_sandwich', 'cf_ze_flavors', 'Chicken Sandwich', 'Sandwiches', 'A hearty toasted sandwich with seasoned chicken and vegetables — prepared fresh at Ze Flavors cafe.', 165, 165, false, false, false, true, true, '2 halves', 3),
  ('cf_ze_flavors_item_veg_burger', 'cf_ze_flavors', 'Veg Burger', 'Burgers', 'A soft bun layered with a crisp vegetable patty and salad — prepared fresh at Ze Flavors cafe.', 110, 110, true, false, true, true, true, '1 burger', 4),
  ('cf_ze_flavors_item_chicken_burger', 'cf_ze_flavors', 'Chicken Burger', 'Burgers', 'A soft burger bun with a seasoned chicken patty and crunchy salad.', 155, 155, false, false, false, true, true, '1 burger', 5),
  ('cf_ze_flavors_item_masala_fries', 'cf_ze_flavors', 'Masala Fries', 'Snacks', 'Crisp potato fries tossed with a lively masala seasoning — prepared fresh at Ze Flavors cafe.', 95, 95, true, false, true, true, true, 'Serves 1', 6),
  ('cf_ze_flavors_item_cheese_garlic_bread', 'cf_ze_flavors', 'Cheese Garlic Bread', 'Quick Bites', 'Toasted bread with garlic butter and a melted cheese topping.', 145, 145, true, false, true, true, true, '4 pcs', 7),
  ('cf_ze_flavors_item_margherita_pizza', 'cf_ze_flavors', 'Margherita Pizza', 'Pizza', 'A personal pizza with tomato sauce and melted cheese.', 230, 230, true, false, false, true, true, '7 inch', 8),
  ('cf_ze_flavors_item_paneer_pizza', 'cf_ze_flavors', 'Paneer Pizza', 'Pizza', 'A personal pizza topped with paneer, peppers and cheese.', 280, 280, true, false, false, true, true, '7 inch', 9),
  ('cf_ze_flavors_item_chicken_pizza', 'cf_ze_flavors', 'Chicken Pizza', 'Pizza', 'A personal pizza with seasoned chicken and melted cheese.', 310, 310, false, false, false, true, true, '7 inch', 10),
  ('cf_ze_flavors_item_veg_pasta', 'cf_ze_flavors', 'Veg Pasta', 'Pasta', 'Pasta tossed with vegetables in a creamy, savoury sauce.', 220, 220, true, false, false, true, true, 'Serves 1', 11),
  ('cf_ze_flavors_item_cold_coffee', 'cf_ze_flavors', 'Cold Coffee', 'Beverages', 'Chilled coffee blended with milk for a creamy pick-me-up.', 120, 120, true, false, true, true, true, '300 ml', 12),
  ('cf_ze_flavors_item_chocolate_milkshake', 'cf_ze_flavors', 'Chocolate Milkshake', 'Beverages', 'Chocolate blended with milk into a thick, chilled shake.', 140, 140, true, false, true, true, true, '300 ml', 13),
  ('cf_ze_flavors_item_veg_sandwich_party_box', 'cf_ze_flavors', 'Veg Sandwich Party Box', 'Party Boxes', 'Four grilled vegetable sandwiches cut into shareable halves — prepared fresh at Ze Flavors cafe.', 420, 420, true, false, false, true, true, '8 halves - Serves 4', 14),
  ('cf_ze_flavors_item_chicken_party_platter', 'cf_ze_flavors', 'Chicken Party Platter', 'Party Boxes', 'A shareable assortment of seasoned chicken bites and fries — prepared fresh at Ze Flavors cafe.', 650, 650, false, false, false, true, true, 'Serves 4', 15),
  ('cf_london_cakes_item_eggless_vanilla_cupcake', 'cf_london_cakes', 'Eggless Vanilla Cupcake', 'Cupcakes', 'Soft eggless vanilla sponge finished with a swirl of frosting.', 85, 85, true, false, true, true, false, '1 pc', 0),
  ('cf_london_cakes_item_eggless_chocolate_cupcake', 'cf_london_cakes', 'Eggless Chocolate Cupcake', 'Cupcakes', 'A tender eggless cocoa cupcake with chocolate frosting.', 95, 95, true, false, true, true, false, '1 pc', 1),
  ('cf_london_cakes_item_eggless_chocolate_brownie', 'cf_london_cakes', 'Eggless Chocolate Brownie', 'Brownies', 'A rich, fudgy eggless chocolate brownie with a soft centre.', 110, 110, true, false, true, true, false, '1 pc', 2),
  ('cf_london_cakes_item_eggless_vanilla_pastry', 'cf_london_cakes', 'Eggless Vanilla Pastry', 'Pastries', 'Layers of eggless vanilla sponge and smooth cream.', 95, 95, true, false, true, true, false, '1 slice', 3),
  ('cf_london_cakes_item_eggless_black_forest_pastry', 'cf_london_cakes', 'Eggless Black Forest Pastry', 'Pastries', 'Chocolate sponge layered with cream and a cherry finish.', 120, 120, true, false, true, true, false, '1 slice', 4),
  ('cf_london_cakes_item_eggless_chocolate_truffle_pastry', 'cf_london_cakes', 'Eggless Chocolate Truffle Pastry', 'Pastries', 'Soft chocolate sponge with a rich truffle-style frosting.', 135, 135, true, false, true, true, false, '1 slice', 5),
  ('cf_london_cakes_item_eggless_butterscotch_pastry', 'cf_london_cakes', 'Eggless Butterscotch Pastry', 'Pastries', 'Tender vanilla sponge with creamy butterscotch notes.', 120, 120, true, false, true, true, false, '1 slice', 6),
  ('cf_london_cakes_item_chocolate_mousse_cup', 'cf_london_cakes', 'Chocolate Mousse Cup', 'Dessert Jars', 'A silky chocolate dessert with a light, creamy texture.', 140, 140, true, false, true, true, false, '150 ml', 7),
  ('cf_london_cakes_item_butter_cookies', 'cf_london_cakes', 'Butter Cookies', 'Cookies', 'Four crisp, buttery eggless cookies for a tea break.', 75, 75, true, false, true, true, false, '4 pcs', 8),
  ('cf_london_cakes_item_eggless_chocolate_chip_cookie', 'cf_london_cakes', 'Eggless Chocolate Chip Cookie', 'Cookies', 'A crisp-edged eggless cookie dotted with chocolate chips — prepared fresh at London Cakes.', 45, 45, true, false, true, true, false, '1 pc', 9),
  ('cf_london_cakes_item_eggless_vanilla_celebration_cake', 'cf_london_cakes', 'Eggless Vanilla Celebration Cake', 'Celebration Cakes', 'A soft eggless vanilla sponge layered with smooth vanilla cream.', 550, 550, true, false, false, true, false, '500 g - Serves 4 to 6', 10),
  ('cf_london_cakes_item_eggless_black_forest_cake', 'cf_london_cakes', 'Eggless Black Forest Cake', 'Celebration Cakes', 'Chocolate sponge, cream and cherries layered for a shared celebration.', 650, 650, true, false, false, true, false, '500 g - Serves 4 to 6', 11),
  ('cf_london_cakes_item_eggless_chocolate_truffle_cake', 'cf_london_cakes', 'Eggless Chocolate Truffle Cake', 'Celebration Cakes', 'A chocolate-rich eggless cake covered with smooth truffle frosting.', 750, 750, true, false, false, true, false, '500 g - Serves 4 to 6', 12),
  ('cf_london_cakes_item_eggless_chocolate_celebration_cake', 'cf_london_cakes', 'Eggless Chocolate Celebration Cake', 'Celebration Cakes', 'A generous eggless chocolate cake for a larger group celebration.', 1250, 1250, true, false, false, true, false, '1 kg - Serves 8 to 10', 13),
  ('cf_london_cakes_item_eggless_cupcake_party_box', 'cf_london_cakes', 'Eggless Cupcake Party Box', 'Party Boxes', 'Six individual eggless cupcakes with a mix of creamy frostings.', 480, 480, true, false, false, true, false, '6 pcs - Serves 6', 14),
  ('cf_london_cakes_item_eggless_brownie_party_box', 'cf_london_cakes', 'Eggless Brownie Party Box', 'Party Boxes', 'Six fudgy eggless chocolate brownies packed for sharing.', 550, 550, true, false, false, true, false, '6 pcs - Serves 6', 15),
  ('cf_muscat_bakery_item_veg_puff', 'cf_muscat_bakery', 'Veg Puff', 'Bakery Savouries', 'Flaky golden pastry filled with gently spiced vegetables — prepared fresh at Muscat bakery & Restaurants.', 40, 40, true, false, true, true, true, '1 pc', 0),
  ('cf_muscat_bakery_item_egg_puff', 'cf_muscat_bakery', 'Egg Puff', 'Bakery Savouries', 'A crisp puff pastry wrapped around egg and savoury masala — prepared fresh at Muscat bakery & Restaurants.', 55, 55, false, false, true, true, true, '1 pc', 1),
  ('cf_muscat_bakery_item_chicken_puff', 'cf_muscat_bakery', 'Chicken Puff', 'Bakery Savouries', 'Buttery pastry enclosing a savoury spiced chicken filling.', 65, 65, false, false, true, true, true, '1 pc', 2),
  ('cf_muscat_bakery_item_paneer_puff', 'cf_muscat_bakery', 'Paneer Puff', 'Bakery Savouries', 'Flaky pastry stuffed with seasoned paneer and vegetables — prepared fresh at Muscat bakery & Restaurants.', 65, 65, true, false, true, true, true, '1 pc', 3),
  ('cf_muscat_bakery_item_veg_samosa', 'cf_muscat_bakery', 'Veg Samosa', 'Snacks', 'A crisp triangular pastry filled with spiced potato and peas — prepared fresh at Muscat bakery & Restaurants.', 35, 35, true, false, true, true, true, '1 pc', 4),
  ('cf_muscat_bakery_item_veg_cutlet', 'cf_muscat_bakery', 'Veg Cutlet', 'Snacks', 'Golden crumb-coated vegetable patties with a savoury centre — prepared fresh at Muscat bakery & Restaurants.', 55, 55, true, false, true, true, true, '2 pcs', 5),
  ('cf_muscat_bakery_item_veg_grilled_sandwich', 'cf_muscat_bakery', 'Veg Grilled Sandwich', 'Sandwiches', 'Toasted bread filled with crunchy vegetables and a savoury spread — prepared fresh at Muscat bakery & Restaurants.', 110, 110, true, false, true, true, true, '2 halves', 6),
  ('cf_muscat_bakery_item_chicken_sandwich', 'cf_muscat_bakery', 'Chicken Sandwich', 'Sandwiches', 'A hearty toasted sandwich with seasoned chicken and vegetables — prepared fresh at Muscat bakery & Restaurants.', 165, 165, false, false, false, true, true, '2 halves', 7),
  ('cf_muscat_bakery_item_chicken_biryani', 'cf_muscat_bakery', 'Chicken Biryani', 'Rice Bowls', 'Fragrant rice layered with tender chicken and warm spices — prepared fresh at Muscat bakery & Restaurants.', 220, 220, false, false, false, true, true, 'Serves 1', 8),
  ('cf_muscat_bakery_item_eggless_marble_cake_slice', 'cf_muscat_bakery', 'Eggless Marble Cake Slice', 'Bakery Sweets', 'A soft eggless cake slice swirled with vanilla and chocolate.', 90, 90, true, false, true, true, true, '1 slice', 9),
  ('cf_muscat_bakery_item_butter_cookies', 'cf_muscat_bakery', 'Butter Cookies', 'Cookies', 'Four crisp, buttery eggless cookies for a tea break — prepared fresh at Muscat bakery & Restaurants.', 75, 75, true, false, true, true, true, '4 pcs', 10),
  ('cf_muscat_bakery_item_tea', 'cf_muscat_bakery', 'Tea', 'Beverages', 'A comforting cup of hot milk tea — prepared fresh at Muscat bakery & Restaurants.', 25, 25, true, false, true, true, true, '150 ml', 11),
  ('cf_muscat_bakery_item_filter_coffee', 'cf_muscat_bakery', 'Filter Coffee', 'Beverages', 'Aromatic South Indian filter coffee with warm, frothy milk — prepared fresh at Muscat bakery & Restaurants.', 45, 45, true, false, true, true, true, '150 ml', 12),
  ('cf_muscat_bakery_item_lime_juice', 'cf_muscat_bakery', 'Lime Juice', 'Beverages', 'A refreshing citrus cooler with a bright lime tang — prepared fresh at Muscat bakery & Restaurants.', 50, 50, true, false, true, true, true, '300 ml', 13),
  ('cf_muscat_bakery_item_veg_puff_party_box', 'cf_muscat_bakery', 'Veg Puff Party Box', 'Party Boxes', 'Ten flaky vegetable puffs packed for a savoury group break — prepared fresh at Muscat bakery & Restaurants.', 360, 360, true, false, false, true, true, '10 pcs - Serves 5', 14),
  ('cf_muscat_bakery_item_eggless_brownie_party_box', 'cf_muscat_bakery', 'Eggless Brownie Party Box', 'Party Boxes', 'Six fudgy eggless chocolate brownies packed for sharing — prepared fresh at Muscat bakery & Restaurants.', 550, 550, true, false, false, true, true, '6 pcs - Serves 6', 15),
  ('cf_robins_pastry_item_chocolate_waffle', 'cf_robins_pastry', 'Chocolate Waffle', 'Waffles', 'A warm waffle finished with a drizzle of chocolate sauce.', 150, 150, false, false, true, true, false, '1 waffle', 0),
  ('cf_robins_pastry_item_eggless_chocolate_waffle', 'cf_robins_pastry', 'Eggless Chocolate Waffle', 'Waffles', 'A warm eggless waffle with a glossy chocolate drizzle.', 165, 165, true, false, false, true, false, '1 waffle', 1),
  ('cf_robins_pastry_item_chocolate_brownie', 'cf_robins_pastry', 'Chocolate Brownie', 'Brownies', 'A dense cocoa brownie with a rich chocolate finish.', 105, 105, false, false, true, true, false, '1 pc', 2),
  ('cf_robins_pastry_item_walnut_brownie', 'cf_robins_pastry', 'Walnut Brownie', 'Brownies', 'A rich chocolate brownie with crunchy walnut pieces.', 130, 130, false, false, true, true, false, '1 pc', 3),
  ('cf_robins_pastry_item_eggless_chocolate_brownie', 'cf_robins_pastry', 'Eggless Chocolate Brownie', 'Brownies', 'A rich, fudgy eggless chocolate brownie with a soft centre — prepared fresh at Robin''s Pastry.', 110, 110, true, false, true, true, false, '1 pc', 4),
  ('cf_robins_pastry_item_eggless_vanilla_cupcake', 'cf_robins_pastry', 'Eggless Vanilla Cupcake', 'Cupcakes', 'Soft eggless vanilla sponge finished with a swirl of frosting — prepared fresh at Robin''s Pastry.', 85, 85, true, false, true, true, false, '1 pc', 5),
  ('cf_robins_pastry_item_eggless_chocolate_cupcake', 'cf_robins_pastry', 'Eggless Chocolate Cupcake', 'Cupcakes', 'A tender eggless cocoa cupcake with chocolate frosting — prepared fresh at Robin''s Pastry.', 95, 95, true, false, true, true, false, '1 pc', 6),
  ('cf_robins_pastry_item_eggless_chocolate_truffle_pastry', 'cf_robins_pastry', 'Eggless Chocolate Truffle Pastry', 'Pastries', 'Soft chocolate sponge with a rich truffle-style frosting — prepared fresh at Robin''s Pastry.', 135, 135, true, false, true, true, false, '1 slice', 7),
  ('cf_robins_pastry_item_eggless_vanilla_pastry', 'cf_robins_pastry', 'Eggless Vanilla Pastry', 'Pastries', 'Layers of eggless vanilla sponge and smooth cream — prepared fresh at Robin''s Pastry.', 95, 95, true, false, true, true, false, '1 slice', 8),
  ('cf_robins_pastry_item_eggless_vanilla_cake_jar', 'cf_robins_pastry', 'Eggless Vanilla Cake Jar', 'Dessert Jars', 'A spoonable jar layered with vanilla sponge and soft cream.', 150, 150, true, false, true, true, false, '200 ml', 9),
  ('cf_robins_pastry_item_eggless_chocolate_cake_jar', 'cf_robins_pastry', 'Eggless Chocolate Cake Jar', 'Dessert Jars', 'A chilled jar of chocolate sponge and creamy frosting.', 160, 160, true, false, false, true, false, '200 ml', 10),
  ('cf_robins_pastry_item_chocolate_milkshake', 'cf_robins_pastry', 'Chocolate Milkshake', 'Beverages', 'Chocolate blended with milk into a thick, chilled shake — prepared fresh at Robin''s Pastry.', 140, 140, true, false, true, true, false, '300 ml', 11),
  ('cf_robins_pastry_item_cold_coffee', 'cf_robins_pastry', 'Cold Coffee', 'Beverages', 'Chilled coffee blended with milk for a creamy pick-me-up — prepared fresh at Robin''s Pastry.', 120, 120, true, false, true, true, false, '300 ml', 12),
  ('cf_robins_pastry_item_eggless_black_forest_cake', 'cf_robins_pastry', 'Eggless Black Forest Cake', 'Celebration Cakes', 'Chocolate sponge, cream and cherries layered for a shared celebration — prepared fresh at Robin''s Pastry.', 650, 650, true, false, false, true, false, '500 g - Serves 4 to 6', 13),
  ('cf_robins_pastry_item_eggless_chocolate_celebration_cake', 'cf_robins_pastry', 'Eggless Chocolate Celebration Cake', 'Celebration Cakes', 'A generous eggless chocolate cake for a larger group celebration — prepared fresh at Robin''s Pastry.', 1250, 1250, true, false, false, true, false, '1 kg - Serves 8 to 10', 14),
  ('cf_robins_pastry_item_eggless_brownie_party_box', 'cf_robins_pastry', 'Eggless Brownie Party Box', 'Party Boxes', 'Six fudgy eggless chocolate brownies packed for sharing — prepared fresh at Robin''s Pastry.', 550, 550, true, false, false, true, false, '6 pcs - Serves 6', 15),
  ('cf_cakes_and_pies_item_eggless_vanilla_pastry', 'cf_cakes_and_pies', 'Eggless Vanilla Pastry', 'Pastries', 'Layers of eggless vanilla sponge and smooth cream — prepared fresh at CAKES & PIES.', 95, 95, true, false, true, true, false, '1 slice', 0),
  ('cf_cakes_and_pies_item_eggless_black_forest_pastry', 'cf_cakes_and_pies', 'Eggless Black Forest Pastry', 'Pastries', 'Chocolate sponge layered with cream and a cherry finish — prepared fresh at CAKES & PIES.', 120, 120, true, false, true, true, false, '1 slice', 1),
  ('cf_cakes_and_pies_item_eggless_butterscotch_pastry', 'cf_cakes_and_pies', 'Eggless Butterscotch Pastry', 'Pastries', 'Tender vanilla sponge with creamy butterscotch notes — prepared fresh at CAKES & PIES.', 120, 120, true, false, true, true, false, '1 slice', 2),
  ('cf_cakes_and_pies_item_eggless_chocolate_truffle_pastry', 'cf_cakes_and_pies', 'Eggless Chocolate Truffle Pastry', 'Pastries', 'Soft chocolate sponge with a rich truffle-style frosting — prepared fresh at CAKES & PIES.', 135, 135, true, false, true, true, false, '1 slice', 3),
  ('cf_cakes_and_pies_item_eggless_chocolate_brownie', 'cf_cakes_and_pies', 'Eggless Chocolate Brownie', 'Brownies', 'A rich, fudgy eggless chocolate brownie with a soft centre — prepared fresh at CAKES & PIES.', 110, 110, true, false, true, true, false, '1 pc', 4),
  ('cf_cakes_and_pies_item_eggless_vanilla_cupcake', 'cf_cakes_and_pies', 'Eggless Vanilla Cupcake', 'Cupcakes', 'Soft eggless vanilla sponge finished with a swirl of frosting — prepared fresh at CAKES & PIES.', 85, 85, true, false, true, true, false, '1 pc', 5),
  ('cf_cakes_and_pies_item_veg_puff', 'cf_cakes_and_pies', 'Veg Puff', 'Bakery Savouries', 'Flaky golden pastry filled with gently spiced vegetables — prepared fresh at CAKES & PIES.', 40, 40, true, false, true, true, false, '1 pc', 6),
  ('cf_cakes_and_pies_item_paneer_puff', 'cf_cakes_and_pies', 'Paneer Puff', 'Bakery Savouries', 'Flaky pastry stuffed with seasoned paneer and vegetables — prepared fresh at CAKES & PIES.', 65, 65, true, false, true, true, false, '1 pc', 7),
  ('cf_cakes_and_pies_item_veg_grilled_sandwich', 'cf_cakes_and_pies', 'Veg Grilled Sandwich', 'Sandwiches', 'Toasted bread filled with crunchy vegetables and a savoury spread — prepared fresh at CAKES & PIES.', 110, 110, true, false, true, true, false, '2 halves', 8),
  ('cf_cakes_and_pies_item_margherita_pizza', 'cf_cakes_and_pies', 'Margherita Pizza', 'Pizza', 'A personal pizza with tomato sauce and melted cheese — prepared fresh at CAKES & PIES.', 230, 230, true, false, false, true, false, '7 inch', 9),
  ('cf_cakes_and_pies_item_eggless_vanilla_celebration_cake', 'cf_cakes_and_pies', 'Eggless Vanilla Celebration Cake', 'Celebration Cakes', 'A soft eggless vanilla sponge layered with smooth vanilla cream — prepared fresh at CAKES & PIES.', 550, 550, true, false, false, true, false, '500 g - Serves 4 to 6', 10),
  ('cf_cakes_and_pies_item_eggless_black_forest_cake', 'cf_cakes_and_pies', 'Eggless Black Forest Cake', 'Celebration Cakes', 'Chocolate sponge, cream and cherries layered for a shared celebration — prepared fresh at CAKES & PIES.', 650, 650, true, false, false, true, false, '500 g - Serves 4 to 6', 11),
  ('cf_cakes_and_pies_item_eggless_chocolate_truffle_cake', 'cf_cakes_and_pies', 'Eggless Chocolate Truffle Cake', 'Celebration Cakes', 'A chocolate-rich eggless cake covered with smooth truffle frosting — prepared fresh at CAKES & PIES.', 750, 750, true, false, false, true, false, '500 g - Serves 4 to 6', 12),
  ('cf_cakes_and_pies_item_eggless_vanilla_party_cake', 'cf_cakes_and_pies', 'Eggless Vanilla Party Cake', 'Celebration Cakes', 'A generous vanilla-layer cake for birthdays and team treats.', 950, 950, true, false, false, true, false, '1 kg - Serves 8 to 10', 13),
  ('cf_cakes_and_pies_item_eggless_cupcake_party_box', 'cf_cakes_and_pies', 'Eggless Cupcake Party Box', 'Party Boxes', 'Six individual eggless cupcakes with a mix of creamy frostings — prepared fresh at CAKES & PIES.', 480, 480, true, false, false, true, false, '6 pcs - Serves 6', 14),
  ('cf_cakes_and_pies_item_mixed_veg_snack_box', 'cf_cakes_and_pies', 'Mixed Veg Snack Box', 'Party Boxes', 'A shareable assortment of vegetable puffs, cutlets and samosas — prepared fresh at CAKES & PIES.', 420, 420, true, false, false, true, false, '10 pcs - Serves 5', 15),
  ('cf_dessert_bee_item_chocolate_brownie', 'cf_dessert_bee', 'Chocolate Brownie', 'Brownies', 'A dense cocoa brownie with a rich chocolate finish — prepared fresh at Dessert bee.', 105, 105, false, false, true, true, false, '1 pc', 0),
  ('cf_dessert_bee_item_eggless_chocolate_brownie', 'cf_dessert_bee', 'Eggless Chocolate Brownie', 'Brownies', 'A rich, fudgy eggless chocolate brownie with a soft centre — prepared fresh at Dessert bee.', 110, 110, true, false, true, true, false, '1 pc', 1),
  ('cf_dessert_bee_item_eggless_ragi_brownie', 'cf_dessert_bee', 'Eggless Ragi Brownie', 'Brownies', 'A fudgy chocolate brownie made with ragi and no eggs.', 115, 115, true, false, true, true, false, '1 pc', 2),
  ('cf_dessert_bee_item_walnut_brownie', 'cf_dessert_bee', 'Walnut Brownie', 'Brownies', 'A rich chocolate brownie with crunchy walnut pieces — prepared fresh at Dessert bee.', 130, 130, false, false, true, true, false, '1 pc', 3),
  ('cf_dessert_bee_item_eggless_vanilla_cake_jar', 'cf_dessert_bee', 'Eggless Vanilla Cake Jar', 'Dessert Jars', 'A spoonable jar layered with vanilla sponge and soft cream — prepared fresh at Dessert bee.', 150, 150, true, false, true, true, false, '200 ml', 4),
  ('cf_dessert_bee_item_eggless_chocolate_cake_jar', 'cf_dessert_bee', 'Eggless Chocolate Cake Jar', 'Dessert Jars', 'A chilled jar of chocolate sponge and creamy frosting — prepared fresh at Dessert bee.', 160, 160, true, false, false, true, false, '200 ml', 5),
  ('cf_dessert_bee_item_korean_cheese_bun', 'cf_dessert_bee', 'Korean Cheese Bun', 'Bakery Savouries', 'A soft bun filled with cream cheese and savoury garlic butter.', 140, 140, true, false, true, true, false, '1 pc', 6),
  ('cf_dessert_bee_item_eggless_vanilla_cupcake', 'cf_dessert_bee', 'Eggless Vanilla Cupcake', 'Cupcakes', 'Soft eggless vanilla sponge finished with a swirl of frosting — prepared fresh at Dessert bee.', 85, 85, true, false, true, true, false, '1 pc', 7),
  ('cf_dessert_bee_item_eggless_chocolate_cupcake', 'cf_dessert_bee', 'Eggless Chocolate Cupcake', 'Cupcakes', 'A tender eggless cocoa cupcake with chocolate frosting — prepared fresh at Dessert bee.', 95, 95, true, false, true, true, false, '1 pc', 8),
  ('cf_dessert_bee_item_eggless_chocolate_chip_cookie', 'cf_dessert_bee', 'Eggless Chocolate Chip Cookie', 'Cookies', 'A crisp-edged eggless cookie dotted with chocolate chips — prepared fresh at Dessert bee.', 45, 45, true, false, true, true, false, '1 pc', 9),
  ('cf_dessert_bee_item_banana_bread_slice', 'cf_dessert_bee', 'Banana Bread Slice', 'Bakery Sweets', 'A tender eggless banana loaf slice with a mellow fruit sweetness.', 85, 85, true, false, true, true, false, '1 slice', 10),
  ('cf_dessert_bee_item_eggless_chocolate_truffle_pastry', 'cf_dessert_bee', 'Eggless Chocolate Truffle Pastry', 'Pastries', 'Soft chocolate sponge with a rich truffle-style frosting — prepared fresh at Dessert bee.', 135, 135, true, false, true, true, false, '1 slice', 11),
  ('cf_dessert_bee_item_eggless_vanilla_celebration_cake', 'cf_dessert_bee', 'Eggless Vanilla Celebration Cake', 'Celebration Cakes', 'A soft eggless vanilla sponge layered with smooth vanilla cream — prepared fresh at Dessert bee.', 550, 550, true, false, false, true, false, '500 g - Serves 4 to 6', 12),
  ('cf_dessert_bee_item_eggless_chocolate_truffle_cake', 'cf_dessert_bee', 'Eggless Chocolate Truffle Cake', 'Celebration Cakes', 'A chocolate-rich eggless cake covered with smooth truffle frosting — prepared fresh at Dessert bee.', 750, 750, true, false, false, true, false, '500 g - Serves 4 to 6', 13),
  ('cf_dessert_bee_item_eggless_brownie_party_box', 'cf_dessert_bee', 'Eggless Brownie Party Box', 'Party Boxes', 'Six fudgy eggless chocolate brownies packed for sharing — prepared fresh at Dessert bee.', 550, 550, true, false, false, true, false, '6 pcs - Serves 6', 14),
  ('cf_dessert_bee_item_eggless_cupcake_party_box', 'cf_dessert_bee', 'Eggless Cupcake Party Box', 'Party Boxes', 'Six individual eggless cupcakes with a mix of creamy frostings — prepared fresh at Dessert bee.', 480, 480, true, false, false, true, false, '6 pcs - Serves 6', 15);
insert into public.dineout_venues (venue_id, dining_type, ambience_tags, student_banner, avg_bill_for_4, hours_summary, seating_capacity, offers, signature_dishes, max_coins) values
  ('res_lemon_tree_kitchen', 'Casual Multi-Cuisine', array['Casual','Group-friendly','AC']::text[], 'Proposed: 10% off weekend group bills (min ₹600, up to ₹200) + redeem up to 100 Loop Coins.', 800, 'Mon-Sun: 10:00-23:00', 50, '[{"id": "res_lemon_tree_kitchen_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 200, "minBill": 600, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_lemon_tree_kitchen_flat", "title": "₹100 off group bill of ₹800+", "type": "FLAT", "percent": 0, "flat": 100, "max": 100, "minBill": 800, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_lemon_tree_kitchen_treat", "title": "Complimentary 2 Lemon Sodas on group bills of ₹800+ (party of 4+)", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 600, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "item_lemon_tree_kitchen_chicken_dum_biryani", "name": "Chicken Dum Biryani", "price": 210, "isVeg": false}, {"id": "item_lemon_tree_kitchen_pepper_chicken", "name": "Pepper Chicken", "price": 220, "isVeg": false}, {"id": "item_lemon_tree_kitchen_paneer_butter_masala", "name": "Paneer Butter Masala", "price": 220, "isVeg": true}]'::jsonb, 100),
  ('res_skj_multi_cuisine', 'Casual Multi-Cuisine', array['Casual','Campus-nearby','Family-friendly']::text[], 'Proposed: 12% off weekend group bills (min ₹600, up to ₹220) + redeem up to 100 Loop Coins.', 800, 'Estimated Mon-Sun: 10:00-22:30 (hours not listed on Maps)', 54, '[{"id": "res_skj_multi_cuisine_pct", "title": "12% off weekend group dining", "type": "PERCENT", "percent": 12, "flat": 0, "max": 220, "minBill": 600, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_skj_multi_cuisine_flat", "title": "₹120 off group bill of ₹850+", "type": "FLAT", "percent": 0, "flat": 120, "max": 120, "minBill": 850, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_skj_multi_cuisine_treat", "title": "Complimentary Masala Buttermilk round for 4+ students", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 600, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "item_skj_multi_cuisine_chicken_biryani", "name": "Chicken Biryani", "price": 210, "isVeg": false}, {"id": "item_skj_multi_cuisine_dragon_chicken", "name": "Dragon Chicken", "price": 220, "isVeg": false}, {"id": "item_skj_multi_cuisine_kadai_paneer", "name": "Kadai Paneer", "price": 220, "isVeg": true}]'::jsonb, 100),
  ('res_nivis_kitchen', 'South Indian Tiffin Diner', array['Homestyle','Late-night','Pocket-friendly']::text[], 'Proposed: 10% off weekend group bills (min ₹350, up to ₹120) + redeem up to 100 Loop Coins.', 500, 'Mon-Sun: 07:30-01:30 (next day)', 38, '[{"id": "res_nivis_kitchen_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 120, "minBill": 350, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_nivis_kitchen_flat", "title": "₹60 off group bill of ₹500+", "type": "FLAT", "percent": 0, "flat": 60, "max": 60, "minBill": 500, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_nivis_kitchen_treat", "title": "Complimentary Filter Coffee round for party of 4+", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 350, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "item_nivis_kitchen_ghee_roast_dosa", "name": "Ghee Roast Dosa", "price": 135, "isVeg": true}, {"id": "item_nivis_kitchen_ven_pongal", "name": "Ven Pongal", "price": 90, "isVeg": true}, {"id": "item_nivis_kitchen_samosa_chaat", "name": "Samosa Chaat", "price": 110, "isVeg": true}]'::jsonb, 100),
  ('res_nellai_nalabagam', 'Traditional South Indian', array['Highway diner','Traditional','Meals']::text[], 'Proposed: 10% off weekend group bills (min ₹450, up to ₹150) + redeem up to 100 Loop Coins.', 600, 'Mon-Sat: 07:00-22:00, Sun: 07:00-15:30', 54, '[{"id": "res_nellai_nalabagam_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 150, "minBill": 450, "days": ["SAT", "SUN"], "window": "Sat 12:00-20:00 & Sun 12:00-14:30 Asia/Kolkata", "minParty": 2}, {"id": "res_nellai_nalabagam_flat", "title": "₹80 off group bill of ₹600+", "type": "FLAT", "percent": 0, "flat": 80, "max": 80, "minBill": 600, "days": ["SAT", "SUN"], "window": "Sat 12:00-20:00 & Sun 12:00-14:30 Asia/Kolkata", "minParty": 2}, {"id": "res_nellai_nalabagam_treat", "title": "Complimentary Spiced Buttermilk for party of 4+ (Sun closes 3:30 PM)", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 450, "days": ["SAT", "SUN"], "window": "Sat 12:00-20:00 & Sun 12:00-14:30 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "item_nellai_nalabagam_tirunelveli_meals", "name": "Tirunelveli Meals", "price": 180, "isVeg": true}, {"id": "item_nellai_nalabagam_ghee_roast", "name": "Ghee Roast", "price": 125, "isVeg": true}, {"id": "item_nellai_nalabagam_sambar_rice", "name": "Sambar Rice", "price": 120, "isVeg": true}]'::jsonb, 100),
  ('res_ss_bucket_biryani', 'Biryani Specialty', array['Group-friendly','High-energy','Highway']::text[], 'Proposed: 10% off weekend group bills (min ₹1000, up to ₹250) + redeem up to 100 Loop Coins.', 1600, 'Mon-Tue, Thu-Sat: 11:00-23:00; Wed: 10:00-23:00; Sun: 09:30-23:00', 54, '[{"id": "res_ss_bucket_biryani_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 250, "minBill": 1000, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_ss_bucket_biryani_flat", "title": "₹150 off group bill of ₹1200+", "type": "FLAT", "percent": 0, "flat": 150, "max": 150, "minBill": 1200, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_ss_bucket_biryani_treat", "title": "Complimentary Onion Raita & Lime Soda pair on Bucket-for-4 dine-in", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 1000, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "item_ss_bucket_biryani_chicken_biryani_bucket_for_4", "name": "Chicken Biryani Bucket for 4", "price": 920, "isVeg": false}, {"id": "item_ss_bucket_biryani_chicken_65_family_pack", "name": "Chicken 65 Family Pack", "price": 590, "isVeg": false}, {"id": "item_ss_bucket_biryani_mutton_biryani_single", "name": "Mutton Biryani Single", "price": 340, "isVeg": false}]'::jsonb, 100),
  ('res_marakkesh_mandi', 'Arabian Mandi & Grill', array['Group-seating','Celebrations','Highway']::text[], 'Proposed: 12% off weekend group bills (min ₹1200, up to ₹300) + redeem up to 100 Loop Coins.', 2000, 'Mon-Sun: 11:00-23:00', 62, '[{"id": "res_marakkesh_mandi_pct", "title": "12% off weekend group dining", "type": "PERCENT", "percent": 12, "flat": 0, "max": 300, "minBill": 1200, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_marakkesh_mandi_flat", "title": "₹180 off group bill of ₹1400+", "type": "FLAT", "percent": 0, "flat": 180, "max": 180, "minBill": 1400, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_marakkesh_mandi_treat", "title": "Complimentary Garlic Dip & Mint Lime Coolers on Full Mandi platter", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 1200, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "item_marakkesh_mandi_chicken_mandi_full", "name": "Chicken Mandi Full", "price": 1250, "isVeg": false}, {"id": "item_marakkesh_mandi_mutton_mandi_family_platter", "name": "Mutton Mandi Family Platter", "price": 1750, "isVeg": false}, {"id": "item_marakkesh_mandi_al_faham_chicken_half", "name": "Al Faham Chicken Half", "price": 550, "isVeg": false}]'::jsonb, 100),
  ('res_raza_kitchen', 'Grill, Shawarma & Multi-Cuisine', array['Casual','Late-evening','Highway']::text[], 'Proposed: 10% off weekend group bills (min ₹700, up to ₹200) + redeem up to 100 Loop Coins.', 1000, 'Mon-Tue: 11:00-23:30; Wed-Sun: 11:00-23:00', 46, '[{"id": "res_raza_kitchen_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 200, "minBill": 700, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_raza_kitchen_flat", "title": "₹100 off group bill of ₹900+", "type": "FLAT", "percent": 0, "flat": 100, "max": 100, "minBill": 900, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_raza_kitchen_treat", "title": "Complimentary Fresh Lime Juice pair for party of 4+", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 700, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "item_raza_kitchen_al_faham_chicken_half", "name": "Al Faham Chicken Half", "price": 540, "isVeg": false}, {"id": "item_raza_kitchen_chicken_biryani", "name": "Chicken Biryani", "price": 230, "isVeg": false}, {"id": "item_raza_kitchen_chicken_shawarma_roll", "name": "Chicken Shawarma Roll", "price": 150, "isVeg": false}]'::jsonb, 100),
  ('res_sangeetha_veg', 'Pure Veg Family Restaurant', array['Pure-veg','Jain-options','AC','Landmark']::text[], 'Proposed: 10% off weekend group bills (min ₹1000, up to ₹250) + redeem up to 100 Loop Coins.', 1900, 'Mon-Sun: 07:00-23:00', 78, '[{"id": "res_sangeetha_veg_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 250, "minBill": 1000, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_sangeetha_veg_flat", "title": "₹150 off group bill of ₹1300+", "type": "FLAT", "percent": 0, "flat": 150, "max": 150, "minBill": 1300, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_sangeetha_veg_treat", "title": "Complimentary Filter Coffee round for party of 4+", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 1000, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "item_sangeetha_veg_south_indian_meals", "name": "South Indian Meals", "price": 240, "isVeg": true}, {"id": "item_sangeetha_veg_ghee_roast_dosa", "name": "Ghee Roast Dosa", "price": 175, "isVeg": true}, {"id": "item_sangeetha_veg_jain_paneer_masala", "name": "Jain Paneer Masala", "price": 280, "isVeg": true}]'::jsonb, 100),
  ('res_sri_motel_highway', 'Highway Pure Veg & Jain Restaurant', array['Pure-veg','Jain-friendly','Early-breakfast']::text[], 'Proposed: 10% off weekend group bills (min ₹750, up to ₹200) + redeem up to 100 Loop Coins.', 1100, 'Mon-Sun: 06:00-23:00', 66, '[{"id": "res_sri_motel_highway_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 200, "minBill": 750, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_sri_motel_highway_flat", "title": "₹100 off group bill of ₹1000+", "type": "FLAT", "percent": 0, "flat": 100, "max": 100, "minBill": 1000, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "res_sri_motel_highway_treat", "title": "Complimentary Sweet Lassi pair for party of 4+", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 750, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "item_sri_motel_highway_south_indian_meals", "name": "South Indian Meals", "price": 220, "isVeg": true}, {"id": "item_sri_motel_highway_jain_vegetable_pulao", "name": "Jain Vegetable Pulao", "price": 220, "isVeg": true}, {"id": "item_sri_motel_highway_ghee_roast_dosa", "name": "Ghee Roast Dosa", "price": 160, "isVeg": true}]'::jsonb, 100),
  ('fc_tummy_temptation', '24x7 Fast Bites & Food Court', array['Open-24x7','Casual','Late-night']::text[], 'Proposed: 10% off weekend group bills (min ₹500, up to ₹150) + redeem up to 100 Loop Coins.', 800, 'Mon-Sun: Open 24 hours', 42, '[{"id": "fc_tummy_temptation_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 150, "minBill": 500, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "fc_tummy_temptation_flat", "title": "₹75 off group bill of ₹700+", "type": "FLAT", "percent": 0, "flat": 75, "max": 75, "minBill": 700, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "fc_tummy_temptation_treat", "title": "Complimentary Masala Fries sharing tray on bills of ₹750+ (party of 4+)", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 500, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "fc_tummy_temptation_item_chicken_party_platter", "name": "Chicken Party Platter", "price": 650, "isVeg": false}, {"id": "fc_tummy_temptation_item_chicken_shawarma_roll", "name": "Chicken Shawarma Roll", "price": 160, "isVeg": false}, {"id": "fc_tummy_temptation_item_mixed_veg_snack_box", "name": "Mixed Veg Snack Box", "price": 420, "isVeg": true}]'::jsonb, 100),
  ('fc_geant_cafe', 'All-Day Highway Cafe', array['Early-morning','Quick-bites','Budget']::text[], 'Proposed: 10% off weekend group bills (min ₹350, up to ₹100) + redeem up to 100 Loop Coins.', 500, 'Mon, Thu, Sat-Sun: 04:30-23:00; Tue: 04:00-23:30; Wed, Fri: 04:30-23:30', 34, '[{"id": "fc_geant_cafe_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 100, "minBill": 350, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "fc_geant_cafe_flat", "title": "₹50 off group bill of ₹450+", "type": "FLAT", "percent": 0, "flat": 50, "max": 50, "minBill": 450, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "fc_geant_cafe_treat", "title": "Complimentary Masala Tea round for party of 4+", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 350, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "fc_geant_cafe_item_veg_puff_party_box", "name": "Veg Puff Party Box", "price": 360, "isVeg": true}, {"id": "fc_geant_cafe_item_cheese_corn_sandwich", "name": "Cheese Corn Sandwich", "price": 135, "isVeg": true}, {"id": "fc_geant_cafe_item_filter_coffee", "name": "Filter Coffee", "price": 45, "isVeg": true}]'::jsonb, 100),
  ('cf_ze_flavors', 'Resort-Campus Cafe', array['Airy','Garden-view','Hangout']::text[], 'Proposed: 12% off weekend group bills (min ₹750, up to ₹220) + redeem up to 100 Loop Coins.', 1200, 'Mon-Sun: 07:00-22:00', 46, '[{"id": "cf_ze_flavors_pct", "title": "12% off weekend group dining", "type": "PERCENT", "percent": 12, "flat": 0, "max": 220, "minBill": 750, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "cf_ze_flavors_flat", "title": "₹120 off group bill of ₹950+", "type": "FLAT", "percent": 0, "flat": 120, "max": 120, "minBill": 950, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "cf_ze_flavors_treat", "title": "Complimentary Cold Coffee pair on group bills of ₹1,000+ (party of 4+)", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 750, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "cf_ze_flavors_item_chicken_party_platter", "name": "Chicken Party Platter", "price": 650, "isVeg": false}, {"id": "cf_ze_flavors_item_paneer_pizza", "name": "Paneer Pizza", "price": 280, "isVeg": true}, {"id": "cf_ze_flavors_item_cold_coffee", "name": "Cold Coffee", "price": 120, "isVeg": true}]'::jsonb, 100),
  ('cf_muscat_bakery', 'Highway Bakery & Casual Diner', array['Casual','Bakery-plus-meals','Highway']::text[], 'Proposed: 10% off weekend group bills (min ₹450, up to ₹150) + redeem up to 100 Loop Coins.', 700, 'Mon-Sun: 07:00-22:00', 42, '[{"id": "cf_muscat_bakery_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 150, "minBill": 450, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "cf_muscat_bakery_flat", "title": "₹70 off group bill of ₹650+", "type": "FLAT", "percent": 0, "flat": 70, "max": 70, "minBill": 650, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 2}, {"id": "cf_muscat_bakery_treat", "title": "Complimentary Tea round on group bills of ₹650+ (party of 4+)", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 450, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-20:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "cf_muscat_bakery_item_veg_puff_party_box", "name": "Veg Puff Party Box", "price": 360, "isVeg": true}, {"id": "cf_muscat_bakery_item_chicken_biryani", "name": "Chicken Biryani", "price": 220, "isVeg": false}, {"id": "cf_muscat_bakery_item_eggless_brownie_party_box", "name": "Eggless Brownie Party Box", "price": 550, "isVeg": true}]'::jsonb, 100),
  ('cf_dessert_bee', 'Boutique Dessert & Bakery Lounge', array['Dessert-bar','Birthday-hangout','Weekend-evening']::text[], 'Proposed: 10% off weekend group bills (min ₹500, up to ₹150) + redeem up to 100 Loop Coins.', 700, 'Mon-Fri: 10:00-17:00; Sat-Sun: 10:00-22:00', 30, '[{"id": "cf_dessert_bee_pct", "title": "10% off weekend group dining", "type": "PERCENT", "percent": 10, "flat": 0, "max": 150, "minBill": 500, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-21:00 Asia/Kolkata", "minParty": 2}, {"id": "cf_dessert_bee_flat", "title": "₹75 off group bill of ₹700+", "type": "FLAT", "percent": 0, "flat": 75, "max": 75, "minBill": 700, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-21:00 Asia/Kolkata", "minParty": 2}, {"id": "cf_dessert_bee_treat", "title": "Complimentary Eggless Chocolate Chip Cookie tray on Sat-Sun bills ₹700+ (party of 4+)", "type": "COMPLIMENTARY_TREAT", "percent": 0, "flat": 0, "max": 0, "minBill": 500, "days": ["SAT", "SUN"], "window": "Sat-Sun 12:00-21:00 Asia/Kolkata", "minParty": 4}]'::jsonb, '[{"id": "cf_dessert_bee_item_eggless_brownie_party_box", "name": "Eggless Brownie Party Box", "price": 550, "isVeg": true}, {"id": "cf_dessert_bee_item_korean_cheese_bun", "name": "Korean Cheese Bun", "price": 140, "isVeg": true}, {"id": "cf_dessert_bee_item_eggless_chocolate_cake_jar", "name": "Eggless Chocolate Cake Jar", "price": 160, "isVeg": true}]'::jsonb, 100);
insert into public.coupons (code, title, description, discount_type, discount_value, min_order, max_discount, venue_ids, valid_days, is_pool_only, terms, sort_order) values
  ('MORNING10', 'Morning Saver', '10% off weekday breakfast orders.', 'PERCENT', 10, 100, 25, array['res_nellai_raja_tiffin','res_sangeetha_veg','res_sri_motel_highway']::text[], array['MON','TUE','WED','THU','FRI']::text[], false, 'One promo code per order; applies to item subtotal before fees. May stack with Loop Coins.', 0),
  ('TIFFIN15', 'Tiffin Flat ₹15 Off', 'Flat ₹15 off breakfast tiffin at Palanjur favorites.', 'FLAT', 15, 120, 15, array['res_nivis_kitchen','res_nellai_raja_tiffin']::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], false, 'One promo code per order; applies to item subtotal before fees.', 1),
  ('LUNCH10', 'Campus Lunch 10%', '10% off weekday lunch bowls and rice meals.', 'PERCENT', 10, 150, 30, array['res_lemon_tree_kitchen','res_nellai_nalabagam','fc_ganesh_food_court']::text[], array['MON','TUE','WED','THU','FRI']::text[], false, 'One promo code per order; applies to item subtotal before fees.', 2),
  ('VEG20', 'Pure Veg Flat ₹20', '₹20 off lunch or dinner at pure-veg landmarks.', 'FLAT', 20, 180, 20, array['res_sangeetha_veg','res_sri_motel_highway']::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], false, 'One promo code per order; includes Jain menu orders.', 3),
  ('BIRYANI12', 'Biryani Cravings 12%', '12% off lunch & dinner biryani orders.', 'PERCENT', 12, 200, 45, array['res_ss_bucket_biryani','res_raza_kitchen']::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], false, 'One promo code per order; applies to eligible item subtotal before fees.', 4),
  ('MANDI40', 'Mandi Pool ₹40 Off', '₹40 off pooled mandi platters for groups.', 'FLAT', 40, 500, 40, array['res_marakkesh_mandi']::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], true, 'Requires qualifying 3-6 student Gate Drop pool.', 5),
  ('GATEDROP25', 'Gate Drop Flat ₹25', '₹25 off any qualifying pooled order across all clusters.', 'FLAT', 25, 250, 25, array[]::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], true, 'Applies across all 3 clusters when order joins a qualifying 3-6 student pool.', 6),
  ('POOL15', 'Cluster Pool 15%', '15% off pooled group meals (up to ₹60).', 'PERCENT', 15, 300, 60, array['res_skj_multi_cuisine','res_nellai_nalabagam','res_ss_bucket_biryani','res_marakkesh_mandi']::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], true, 'Requires qualifying pool. Note: Nellai Nalabagam closes 15:30 on Sundays (LUNCH only on Sun).', 7),
  ('CAFE10', 'Afternoon Cafe 10%', '10% off weekday cafe snacks & drinks.', 'PERCENT', 10, 150, 30, array['fc_geant_cafe','cf_ze_flavors']::text[], array['MON','TUE','WED','THU','FRI']::text[], false, 'One promo code per order; applies to item subtotal before fees.', 8),
  ('BAKERY15', 'Bakery Treat ₹15 Off', '₹15 off snack & pastry orders across local bakeries.', 'FLAT', 15, 150, 15, array['cf_london_cakes','cf_muscat_bakery','cf_robins_pastry','cf_cakes_and_pies']::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], false, 'Note: bakery-only venues (London Cakes, Robin''s Pastry, CAKES & PIES) do not earn Loop Coins.', 9),
  ('DESSERT10', 'Sweet Tooth 10%', '10% off pastries, brownies & weekend dessert cravings.', 'PERCENT', 10, 180, 35, array['cf_robins_pastry','cf_cakes_and_pies','cf_dessert_bee']::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], false, 'Valid during venue hours (Dessert bee closes 17:00 Mon-Fri, 22:00 Sat-Sun; Robin''s opens 18:00).', 10),
  ('WEEKEND30', 'Weekend Flat ₹30', '₹30 off weekend lunch or dinner orders.', 'FLAT', 30, 300, 30, array['res_lemon_tree_kitchen','res_skj_multi_cuisine','res_raza_kitchen','fc_tummy_temptation']::text[], array['SAT','SUN']::text[], false, 'Valid Saturday & Sunday only; one promo code per order.', 11),
  ('FRIDAY15', 'Friday Unwind ₹15', '₹15 off Friday evening snacks or dinner.', 'FLAT', 15, 150, 15, array['fc_tummy_temptation','fc_geant_cafe','cf_ze_flavors']::text[], array['FRI']::text[], false, 'Valid Fridays only; helps complete the weekday leg of the Loop Coins streak.', 12),
  ('SQUAD60', 'Squad Feast ₹60 Off', '₹60 off pooled orders of ₹750+ for hostel squads.', 'FLAT', 60, 750, 60, array['res_nellai_nalabagam','res_ss_bucket_biryani','res_marakkesh_mandi']::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], true, 'Requires qualifying 3-6 student pool. Nellai Nalabagam Sun valid for LUNCH only (closes 15:30).', 13),
  ('NIGHTBITE15', 'Late-Night Study ₹15', '₹15 off late-night exam orders at open-late venues.', 'FLAT', 15, 150, 15, array['res_nivis_kitchen','fc_tummy_temptation','res_raza_kitchen','fc_geant_cafe']::text[], array['MON','TUE','WED','THU','FRI','SAT','SUN']::text[], false, 'Valid at venues open past 22:30 (Nivi''s till 01:30, Tummy Temptation 24x7, Geant & RAZA till 23:00/23:30).', 14);
insert into public.combos (id, title, meal_time, price, regular_total, serves, is_pool_only, venue_id, items) values
  ('C01', 'Idli & Filter Coffee Saver', 'BREAKFAST', 75, 85, 1, false, 'res_nellai_raja_tiffin', '[{"id": "item_nellai_raja_tiffin_idli_sambar", "venueId": "res_nellai_raja_tiffin", "name": "Idli Sambar", "qty": 1, "price": 50}, {"id": "item_nellai_raja_tiffin_filter_coffee", "venueId": "res_nellai_raja_tiffin", "name": "Filter Coffee", "qty": 1, "price": 35}]'::jsonb),
  ('C02', 'Nivi''s Pongal & Coffee', 'BREAKFAST', 115, 135, 1, false, 'res_nivis_kitchen', '[{"id": "item_nivis_kitchen_ven_pongal", "venueId": "res_nivis_kitchen", "name": "Ven Pongal", "qty": 1, "price": 90}, {"id": "item_nivis_kitchen_filter_coffee", "venueId": "res_nivis_kitchen", "name": "Filter Coffee", "qty": 1, "price": 45}]'::jsonb),
  ('C03', 'Sangeetha Plain Dosa & Coffee', 'BREAKFAST', 160, 185, 1, false, 'res_sangeetha_veg', '[{"id": "item_sangeetha_veg_plain_dosa", "venueId": "res_sangeetha_veg", "name": "Plain Dosa", "qty": 1, "price": 120}, {"id": "item_sangeetha_veg_filter_coffee", "venueId": "res_sangeetha_veg", "name": "Filter Coffee", "qty": 1, "price": 65}]'::jsonb),
  ('C04', 'Nalabagam Sambar Rice & Buttermilk', 'LUNCH', 145, 165, 1, false, 'res_nellai_nalabagam', '[{"id": "item_nellai_nalabagam_sambar_rice", "venueId": "res_nellai_nalabagam", "name": "Sambar Rice", "qty": 1, "price": 120}, {"id": "item_nellai_nalabagam_spiced_buttermilk", "venueId": "res_nellai_nalabagam", "name": "Spiced Buttermilk", "qty": 1, "price": 45}]'::jsonb),
  ('C05', 'Lemon Tree Egg Rice & Lime', 'LUNCH', 180, 205, 1, false, 'res_lemon_tree_kitchen', '[{"id": "item_lemon_tree_kitchen_egg_fried_rice", "venueId": "res_lemon_tree_kitchen", "name": "Egg Fried Rice", "qty": 1, "price": 155}, {"id": "item_lemon_tree_kitchen_lime_juice", "venueId": "res_lemon_tree_kitchen", "name": "Lime Juice", "qty": 1, "price": 50}]'::jsonb),
  ('C06', 'Geant Veg Sandwich & Tea', 'SNACKS', 115, 135, 1, false, 'fc_geant_cafe', '[{"id": "fc_geant_cafe_item_veg_grilled_sandwich", "venueId": "fc_geant_cafe", "name": "Veg Grilled Sandwich", "qty": 1, "price": 110}, {"id": "fc_geant_cafe_item_tea", "venueId": "fc_geant_cafe", "name": "Tea", "qty": 1, "price": 25}]'::jsonb),
  ('C07', 'Muscat Veg Puff & Tea', 'SNACKS', 55, 65, 1, false, 'cf_muscat_bakery', '[{"id": "cf_muscat_bakery_item_veg_puff", "venueId": "cf_muscat_bakery", "name": "Veg Puff", "qty": 1, "price": 40}, {"id": "cf_muscat_bakery_item_tea", "venueId": "cf_muscat_bakery", "name": "Tea", "qty": 1, "price": 25}]'::jsonb),
  ('C08', 'Robin''s Brownie & Cold Coffee', 'SNACKS', 200, 230, 1, false, 'cf_robins_pastry', '[{"id": "cf_robins_pastry_item_eggless_chocolate_brownie", "venueId": "cf_robins_pastry", "name": "Eggless Chocolate Brownie", "qty": 1, "price": 110}, {"id": "cf_robins_pastry_item_cold_coffee", "venueId": "cf_robins_pastry", "name": "Cold Coffee", "qty": 1, "price": 120}]'::jsonb),
  ('C09', 'Ganesh Meals & Cutlet', 'LUNCH', 190, 215, 1, false, 'fc_ganesh_food_court', '[{"id": "fc_ganesh_food_court_item_south_indian_meals", "venueId": "fc_ganesh_food_court", "name": "South Indian Meals", "qty": 1, "price": 160}, {"id": "fc_ganesh_food_court_item_veg_cutlet", "venueId": "fc_ganesh_food_court", "name": "Veg Cutlet", "qty": 1, "price": 55}]'::jsonb),
  ('C10', 'SKJ Chicken Rice & Buttermilk', 'LUNCH', 200, 230, 1, false, 'res_skj_multi_cuisine', '[{"id": "item_skj_multi_cuisine_chicken_fried_rice", "venueId": "res_skj_multi_cuisine", "name": "Chicken Fried Rice", "qty": 1, "price": 185}, {"id": "item_skj_multi_cuisine_masala_buttermilk", "venueId": "res_skj_multi_cuisine", "name": "Masala Buttermilk", "qty": 1, "price": 45}]'::jsonb),
  ('C11', 'SS Egg Biryani & Lime Soda', 'LUNCH', 215, 245, 1, false, 'res_ss_bucket_biryani', '[{"id": "item_ss_bucket_biryani_egg_biryani_single", "venueId": "res_ss_bucket_biryani", "name": "Egg Biryani Single", "qty": 1, "price": 185}, {"id": "item_ss_bucket_biryani_lime_soda", "venueId": "res_ss_bucket_biryani", "name": "Lime Soda", "qty": 1, "price": 60}]'::jsonb),
  ('C12', 'RAZA Shawarma & Lime Juice', 'DINNER', 180, 210, 1, false, 'res_raza_kitchen', '[{"id": "item_raza_kitchen_chicken_shawarma_roll", "venueId": "res_raza_kitchen", "name": "Chicken Shawarma Roll", "qty": 1, "price": 150}, {"id": "item_raza_kitchen_fresh_lime_juice", "venueId": "res_raza_kitchen", "name": "Fresh Lime Juice", "qty": 1, "price": 60}]'::jsonb),
  ('C13', 'Sri Motel Jain Pulao & Lassi', 'DINNER', 280, 320, 1, false, 'res_sri_motel_highway', '[{"id": "item_sri_motel_highway_jain_vegetable_pulao", "venueId": "res_sri_motel_highway", "name": "Jain Vegetable Pulao", "qty": 1, "price": 220}, {"id": "item_sri_motel_highway_sweet_lassi", "venueId": "res_sri_motel_highway", "name": "Sweet Lassi", "qty": 1, "price": 100}]'::jsonb),
  ('C14', 'Tummy Temptation Burger & Juice', 'LATE_NIGHT', 140, 160, 1, false, 'fc_tummy_temptation', '[{"id": "fc_tummy_temptation_item_veg_burger", "venueId": "fc_tummy_temptation", "name": "Veg Burger", "qty": 1, "price": 110}, {"id": "fc_tummy_temptation_item_lime_juice", "venueId": "fc_tummy_temptation", "name": "Lime Juice", "qty": 1, "price": 50}]'::jsonb),
  ('C15', 'Ze Flavors Sandwich & Cold Coffee', 'SNACKS', 200, 230, 1, false, 'cf_ze_flavors', '[{"id": "cf_ze_flavors_item_veg_grilled_sandwich", "venueId": "cf_ze_flavors", "name": "Veg Grilled Sandwich", "qty": 1, "price": 110}, {"id": "cf_ze_flavors_item_cold_coffee", "venueId": "cf_ze_flavors", "name": "Cold Coffee", "qty": 1, "price": 120}]'::jsonb),
  ('C16', 'Biryani Bucket & Birthday Cake Pool', 'DINNER', 1380, 1570, 4, true, 'res_ss_bucket_biryani', '[{"id": "item_ss_bucket_biryani_chicken_biryani_bucket_for_4", "venueId": "res_ss_bucket_biryani", "name": "Chicken Biryani Bucket for 4", "qty": 1, "price": 920}, {"id": "cf_london_cakes_item_eggless_black_forest_cake", "venueId": "cf_london_cakes", "name": "Eggless Black Forest Cake", "qty": 1, "price": 650}]'::jsonb),
  ('C17', 'Mandi Squad Full Platter', 'DINNER', 1495, 1700, 5, true, 'res_marakkesh_mandi', '[{"id": "item_marakkesh_mandi_chicken_mandi_full", "venueId": "res_marakkesh_mandi", "name": "Chicken Mandi Full", "qty": 1, "price": 1250}, {"id": "item_marakkesh_mandi_mint_lime_cooler", "venueId": "res_marakkesh_mandi", "name": "Mint Lime Cooler", "qty": 5, "price": 90}]'::jsonb),
  ('C18', 'Nalabagam Tirunelveli Group Feast', 'LUNCH', 790, 900, 4, true, 'res_nellai_nalabagam', '[{"id": "item_nellai_nalabagam_tirunelveli_meals", "venueId": "res_nellai_nalabagam", "name": "Tirunelveli Meals", "qty": 4, "price": 180}, {"id": "item_nellai_nalabagam_spiced_buttermilk", "venueId": "res_nellai_nalabagam", "name": "Spiced Buttermilk", "qty": 4, "price": 45}]'::jsonb),
  ('C19', 'Palanjur Snack & Brownie Pool', 'SNACKS', 850, 970, 4, true, 'fc_tummy_temptation', '[{"id": "fc_tummy_temptation_item_mixed_veg_snack_box", "venueId": "fc_tummy_temptation", "name": "Mixed Veg Snack Box", "qty": 1, "price": 420}, {"id": "cf_dessert_bee_item_eggless_brownie_party_box", "venueId": "cf_dessert_bee", "name": "Eggless Brownie Party Box", "qty": 1, "price": 550}]'::jsonb),
  ('C20', 'Celebration Cake & Snack Box', 'SNACKS', 850, 970, 4, true, 'cf_cakes_and_pies', '[{"id": "cf_cakes_and_pies_item_eggless_vanilla_celebration_cake", "venueId": "cf_cakes_and_pies", "name": "Eggless Vanilla Celebration Cake", "qty": 1, "price": 550}, {"id": "cf_cakes_and_pies_item_mixed_veg_snack_box", "venueId": "cf_cakes_and_pies", "name": "Mixed Veg Snack Box", "qty": 1, "price": 420}]'::jsonb);
insert into public.pods (id, name, gate_id, shop_name) values
  ('pod_main_gate', 'Main Gate Essentials Pod', 'gate_main', 'Balaji General Stores'),
  ('pod_boys_hostel', 'Boys Hostel Essentials Pod', 'gate_boys', 'Sri Murugan Stores');
insert into public.pod_partner_codes (pod_id, code) values
  ('pod_main_gate', 'PL-204'),
  ('pod_boys_hostel', 'PL-311');
insert into public.pod_skus (id, name, category, price, earn_coins, student_tag, avg_daily_demand, sort_order) values
  ('sku_noodles_4pk', 'Masala Noodles (Pack of 4)', 'noodles-soup', 60, true, 'Hostel staple', 24, 0),
  ('sku_cup_noodles', 'Cup Noodles Masala', 'noodles-soup', 50, true, 'Ready in 3 mins', 18, 1),
  ('sku_chips', 'Classic Salted Chips', 'chips-snacks', 20, true, 'Study snack', 26, 2),
  ('sku_biscuits', 'Glucose Biscuits', 'chips-snacks', 10, true, 'Chai partner', 20, 3),
  ('sku_chikki', 'Peanut Chikki', 'chips-snacks', 20, true, 'Protein bite', 9, 4),
  ('sku_poha_cup', 'Instant Poha Cup', 'late-night-bites', 45, true, 'Late-night bite', 8, 5),
  ('sku_cold_coffee', 'Cold Coffee Bottle', 'tea-coffee', 40, true, 'Lab-day pick-me-up', 14, 6),
  ('sku_energy_drink', 'Energy Drink Can', 'drinks-soda', 125, true, 'Exam week', 12, 7),
  ('sku_water_1l', 'Water Bottle 1L', 'drinks-soda', 20, true, 'Everyday', 30, 8),
  ('sku_notebook', 'Long Notebook (200 pages)', 'stationery-lab', 60, true, 'Lab record ready', 7, 9),
  ('sku_gel_pens', 'Gel Pens (Pack of 5)', 'stationery-lab', 50, true, 'Exam ready', 9, 10),
  ('sku_highlighters', 'Highlighters (Pack of 4)', 'stationery-lab', 99, true, 'Revision kit', 4, 11),
  ('sku_desk_lamp', 'LED Desk Lamp', 'dorm-hygiene', 349, true, 'Night study', 2, 12),
  ('sku_shampoo', 'Shampoo 180 ml', 'dorm-hygiene', 149, true, 'Hostel essential', 5, 13),
  ('sku_toothpaste', 'Toothpaste 100 g', 'dorm-hygiene', 65, true, 'Hostel essential', 6, 14);
insert into public.pod_stock (pod_id, sku_id, on_hand, capacity, place) values
  ('pod_main_gate', 'sku_noodles_4pk', 26, 30, 'Rack A1'),
  ('pod_main_gate', 'sku_cup_noodles', 5, 24, 'Rack A2'),
  ('pod_main_gate', 'sku_chips', 24, 40, 'Rack A3'),
  ('pod_main_gate', 'sku_biscuits', 40, 40, 'Rack A4'),
  ('pod_main_gate', 'sku_chikki', 11, 24, 'Rack A5'),
  ('pod_main_gate', 'sku_poha_cup', 15, 18, 'Rack B1'),
  ('pod_main_gate', 'sku_cold_coffee', 5, 24, 'Fridge 1'),
  ('pod_main_gate', 'sku_energy_drink', 14, 24, 'Fridge 2'),
  ('pod_main_gate', 'sku_water_1l', 48, 48, 'Rack B2'),
  ('pod_main_gate', 'sku_notebook', 9, 20, 'Rack C1'),
  ('pod_main_gate', 'sku_gel_pens', 17, 20, 'Rack C2'),
  ('pod_main_gate', 'sku_highlighters', 2, 12, 'Rack C3'),
  ('pod_main_gate', 'sku_desk_lamp', 4, 6, 'Rack D1'),
  ('pod_main_gate', 'sku_shampoo', 12, 12, 'Rack D2'),
  ('pod_main_gate', 'sku_toothpaste', 7, 16, 'Rack D3'),
  ('pod_boys_hostel', 'sku_noodles_4pk', 26, 30, 'Rack A1'),
  ('pod_boys_hostel', 'sku_cup_noodles', 5, 24, 'Rack A2'),
  ('pod_boys_hostel', 'sku_chips', 24, 40, 'Rack A3'),
  ('pod_boys_hostel', 'sku_biscuits', 40, 40, 'Rack A4'),
  ('pod_boys_hostel', 'sku_chikki', 11, 24, 'Rack A5'),
  ('pod_boys_hostel', 'sku_poha_cup', 15, 18, 'Rack B1'),
  ('pod_boys_hostel', 'sku_cold_coffee', 5, 24, 'Fridge 1'),
  ('pod_boys_hostel', 'sku_energy_drink', 14, 24, 'Fridge 2'),
  ('pod_boys_hostel', 'sku_water_1l', 48, 48, 'Rack B2'),
  ('pod_boys_hostel', 'sku_notebook', 9, 20, 'Rack C1'),
  ('pod_boys_hostel', 'sku_gel_pens', 17, 20, 'Rack C2'),
  ('pod_boys_hostel', 'sku_highlighters', 2, 12, 'Rack C3'),
  ('pod_boys_hostel', 'sku_desk_lamp', 4, 6, 'Rack D1'),
  ('pod_boys_hostel', 'sku_shampoo', 12, 12, 'Rack D2'),
  ('pod_boys_hostel', 'sku_toothpaste', 7, 16, 'Rack D3');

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
