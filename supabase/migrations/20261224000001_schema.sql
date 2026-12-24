-- Money is stored as whole paise (integer). Rs 200 is 20000.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text unique,
  created_at timestamptz not null default now()
);
create index profiles_email_idx on public.profiles (lower(email));

create table public.admin_roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'manager', 'support', 'editor')),
  created_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  name text not null,
  phone text not null,
  line1 text not null,
  line2 text not null default '',
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index addresses_user_idx on public.addresses (user_id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  sort int not null default 0,
  is_active boolean not null default true
);

create table public.flavours (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  colour text not null default '#F45B9A' check (colour ~ '^#[0-9A-Fa-f]{6}$'),
  ink text not null default '#24133F' check (ink ~ '^#[0-9A-Fa-f]{6}$'),
  image text not null default '',
  sort int not null default 0,
  is_active boolean not null default true
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  short_description text not null default '',
  description text not null default '',
  flavour_id uuid references public.flavours(id) on delete set null,
  -- Null means the brand has not supplied it. The site says so and never guesses.
  ingredients text,
  allergens text,
  nutrition jsonb,
  storage text,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  counts_for_combo boolean not null default false,
  is_placeholder boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_flavour_idx on public.products (flavour_id);
create index products_status_sort_idx on public.products (status, sort);

create table public.product_categories (
  product_id uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (product_id, category_id)
);
create index product_categories_category_idx on public.product_categories (category_id);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text not null default '',
  sort int not null default 0
);
create index product_images_product_idx on public.product_images (product_id, sort);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  price int not null check (price > 0),
  sku text unique,
  sort int not null default 0,
  is_active boolean not null default true
);
create index product_variants_product_idx on public.product_variants (product_id, sort);

create table public.inventory (
  variant_id uuid primary key references public.product_variants(id) on delete cascade,
  quantity int not null default 0 check (quantity >= 0),
  low_stock_at int not null default 5 check (low_stock_at >= 0),
  updated_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  address text,
  city text,
  pincode text,
  phone text,
  hours text,
  map_url text,
  offers_pickup boolean not null default true,
  is_placeholder boolean not null default false,
  is_active boolean not null default true,
  sort int not null default 0
);

create table public.store_products (
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  primary key (store_id, product_id)
);
create index store_products_product_idx on public.store_products (product_id);

create table public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  -- Space or comma separated PIN codes. Empty means every PIN code.
  pincodes text not null default '',
  fee int not null default 0 check (fee >= 0),
  free_over int check (free_over >= 0),
  min_order int not null default 0 check (min_order >= 0),
  is_active boolean not null default true
);

create table public.delivery_slots (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  starts_at time not null,
  ends_at time not null,
  capacity int check (capacity > 0),
  is_active boolean not null default true,
  check (ends_at > starts_at)
);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles(id) on delete cascade,
  coupon_code text,
  updated_at timestamptz not null default now()
);
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  quantity int not null check (quantity between 1 and 20),
  created_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);
create index cart_items_variant_idx on public.cart_items (variant_id);

create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.wishlist_items (
  wishlist_id uuid not null references public.wishlists(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (wishlist_id, product_id)
);
create index wishlist_items_product_idx on public.wishlist_items (product_id);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null check (code = upper(code)),
  title text not null,
  description text not null default '',
  -- percent: value is a whole percentage. fixed: value is paise.
  -- bundle: for every (buy_qty + free_qty) eligible cups, the cheapest free_qty are free.
  kind text not null check (kind in ('percent', 'fixed', 'bundle')),
  value int not null default 0 check (value >= 0),
  buy_qty int not null default 0,
  free_qty int not null default 0,
  max_discount int check (max_discount > 0),
  min_subtotal int not null default 0,
  auto_apply boolean not null default false,
  starts_at timestamptz,
  expires_at timestamptz,
  usage_limit int check (usage_limit > 0),
  per_customer_limit int check (per_customer_limit > 0),
  used_count int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (kind <> 'percent' or value between 1 and 100),
  check (kind <> 'fixed' or value > 0),
  check (kind <> 'bundle' or (buy_qty > 0 and free_qty > 0))
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number text unique not null,
  access_token uuid not null default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  phone text not null,
  fulfilment text not null check (fulfilment in ('delivery', 'pickup')),
  address jsonb,
  store_id uuid references public.stores(id) on delete set null,
  store_name text,
  slot_id uuid references public.delivery_slots(id) on delete set null,
  slot_date date,
  slot_label text,
  status text not null check (status in
    ('pending_payment', 'placed', 'preparing', 'ready', 'dispatched', 'delivered', 'cancelled')),
  payment_method text not null check (payment_method in ('razorpay', 'cod')),
  payment_status text not null check (payment_status in
    ('pending', 'paid', 'failed', 'cod_due', 'refund_due', 'refunded', 'void')),
  subtotal int not null check (subtotal >= 0),
  discount int not null default 0 check (discount >= 0),
  delivery_fee int not null default 0 check (delivery_fee >= 0),
  tax_included int not null default 0 check (tax_included >= 0),
  total int not null check (total >= 0),
  coupon_code text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total = subtotal - discount + delivery_fee),
  check (fulfilment = 'pickup' or address is not null)
);
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);
create index orders_created_idx on public.orders (created_at desc);
create index orders_slot_idx on public.orders (slot_id, slot_date) where slot_id is not null;

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  name text not null,
  variant_name text not null,
  image text not null default '',
  unit_price int not null,
  quantity int not null check (quantity > 0)
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);

create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index order_events_order_idx on public.order_events (order_id, created_at);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null default 'razorpay',
  provider_order_id text unique,
  provider_payment_id text unique,
  amount int not null check (amount > 0),
  status text not null default 'created' check (status in ('created', 'captured', 'failed', 'refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index payments_order_idx on public.payments (order_id);

create table public.webhook_events (
  id text primary key,
  event text not null,
  received_at timestamptz not null default now()
);

create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  order_id uuid not null unique references public.orders(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  phone text not null,
  created_at timestamptz not null default now()
);
create index coupon_redemptions_coupon_idx on public.coupon_redemptions (coupon_id, phone);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  rating int not null check (rating between 1 and 5),
  body text not null,
  is_verified boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
create index reviews_status_idx on public.reviews (status, created_at desc);
create index reviews_user_idx on public.reviews (user_id);

create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  sort int not null default 0
);
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  cover text not null default '',
  category_id uuid references public.blog_categories(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  is_sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create index blog_posts_published_idx on public.blog_posts (status, published_at desc);
create index blog_posts_category_idx on public.blog_posts (category_id);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  detail text not null default '',
  quote text not null,
  is_active boolean not null default true,
  sort int not null default 0
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  question text not null,
  answer text not null,
  sort int not null default 0,
  is_active boolean not null default true
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  subject text not null,
  message text not null,
  is_handled boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.newsletter_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

-- Fixed-window counters used to slow down guessing on sign-in, tracking and coupons.
create table public.rate_limits (
  key text primary key,
  hits int not null default 1,
  resets_at timestamptz not null
);

-- A profile row is created with every account.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id, lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    -- A phone number already on another account is left blank here.
    case when exists (select 1 from public.profiles p where p.phone = new.raw_user_meta_data ->> 'phone')
      then null else nullif(new.raw_user_meta_data ->> 'phone', '') end
  );
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
