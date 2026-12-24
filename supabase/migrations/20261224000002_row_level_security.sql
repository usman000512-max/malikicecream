-- The website reads and writes through its own server, which connects as the
-- database owner and checks permissions in code. These policies protect the
-- public Supabase API: with the browser key, people can read published content
-- and their own records. Nothing can be written from the browser.

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
grant usage on schema public to anon, authenticated;

-- Published content, readable by anyone
grant select on public.categories, public.flavours, public.products, public.product_categories,
  public.product_images, public.product_variants, public.stores, public.store_products,
  public.blog_categories, public.blog_posts, public.testimonials, public.faqs to anon, authenticated;

create policy "active categories" on public.categories for select to anon, authenticated using (is_active);
create policy "active flavours" on public.flavours for select to anon, authenticated using (is_active);
create policy "active products" on public.products for select to anon, authenticated using (status = 'active');
create policy "categories of active products" on public.product_categories for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));
create policy "images of active products" on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));
create policy "sizes of active products" on public.product_variants for select to anon, authenticated
  using (is_active and exists (select 1 from public.products p where p.id = product_id));
create policy "active stores" on public.stores for select to anon, authenticated using (is_active);
create policy "products at active stores" on public.store_products for select to anon, authenticated
  using (exists (select 1 from public.stores s where s.id = store_id));
create policy "blog categories" on public.blog_categories for select to anon, authenticated using (true);
create policy "published posts" on public.blog_posts for select to anon, authenticated using (status = 'published');
create policy "active testimonials" on public.testimonials for select to anon, authenticated using (is_active);
create policy "active faqs" on public.faqs for select to anon, authenticated using (is_active);

-- A signed-in customer can read their own records
grant select on public.profiles, public.addresses, public.carts, public.cart_items, public.wishlists,
  public.wishlist_items, public.order_items, public.order_events to authenticated;
-- access_token is left out on purpose: it opens the guest confirmation page.
grant select (id, number, user_id, name, email, phone, fulfilment, address, store_name, slot_date, slot_label,
  status, payment_method, payment_status, subtotal, discount, delivery_fee, tax_included, total, coupon_code,
  created_at) on public.orders to authenticated;

create policy "own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own addresses" on public.addresses for select to authenticated using (user_id = (select auth.uid()));
create policy "own cart" on public.carts for select to authenticated using (user_id = (select auth.uid()));
create policy "own cart items" on public.cart_items for select to authenticated
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = (select auth.uid())));
create policy "own wishlist" on public.wishlists for select to authenticated using (user_id = (select auth.uid()));
create policy "own wishlist items" on public.wishlist_items for select to authenticated
  using (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = (select auth.uid())));
create policy "own orders" on public.orders for select to authenticated using (user_id = (select auth.uid()));
create policy "own order items" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
create policy "own order events" on public.order_events for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- No policy and no grant: admin_roles, inventory, payments, webhook_events,
-- coupons, coupon_redemptions, reviews, delivery_zones, delivery_slots,
-- site_settings, contact_messages, newsletter_subscribers, rate_limits.
