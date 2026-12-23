-- ============================================================================
-- SCHEMA SUPABASE CHO APP THEO DÕI CALO & CÂN NẶNG 2027 (CÁ NHÂN)
-- Cách dùng: Mở Supabase -> SQL Editor -> New Query -> Dán toàn bộ file này -> Run
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Hồ sơ cá nhân & Mục tiêu (chỉ 1 dòng duy nhất id = 'default')
create table if not exists user_profile (
  id text primary key default 'default',
  sex text not null default 'Nam',
  age int not null default 19,
  height_cm numeric not null default 175,
  start_weight_kg numeric not null default 72,
  target_weight_kg numeric not null default 68,
  activity_level text not null default 'Vừa phải (3-5 buổi/tuần)',
  primary_goal text not null default 'Giảm cân (-500 kcal)',
  protein_pct numeric not null default 30,
  carb_pct numeric not null default 45,
  fat_pct numeric not null default 25,
  updated_at timestamptz not null default now()
);

-- 2. Theo dõi cân nặng theo tháng năm 2027
create table if not exists monthly_weights (
  id uuid primary key default gen_random_uuid(),
  year int not null default 2027,
  month int not null check (month between 1 and 12),
  actual_weight_kg numeric,
  notes text not null default '',
  updated_at timestamptz not null default now(),
  unique (year, month)
);

-- 3. Kho nguyên liệu DB (tính trên 100g)
create table if not exists food_items (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null default '1. Thịt & Tinh bột',
  calories_per_100g numeric not null default 0,
  protein_per_100g numeric not null default 0,
  fat_per_100g numeric not null default 0,
  carb_per_100g numeric not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 4. Block nhật ký theo từng ngày
create table if not exists daily_blocks (
  id uuid primary key default gen_random_uuid(),
  log_date date not null unique,
  target_calories_snapshot numeric not null,
  target_protein_g numeric not null,
  target_fat_g numeric not null,
  target_carb_g numeric not null,
  status text not null default 'open' check (status in ('open', 'closed')),
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Các món ăn trong từng Block ngày
create table if not exists daily_log_entries (
  id uuid primary key default gen_random_uuid(),
  block_id uuid not null references daily_blocks(id) on delete cascade,
  food_item_id uuid references food_items(id) on delete set null,
  food_name_snapshot text not null,
  meal text not null default 'Trưa',
  grams numeric not null check (grams > 0),
  calories numeric not null default 0,
  protein_g numeric not null default 0,
  fat_g numeric not null default 0,
  carb_g numeric not null default 0,
  created_at timestamptz not null default now()
);

-- Tắt RLS và cấp quyền cho app cá nhân dùng 1 mình
alter table user_profile disable row level security;
alter table monthly_weights disable row level security;
alter table food_items disable row level security;
alter table daily_blocks disable row level security;
alter table daily_log_entries disable row level security;

grant usage on schema public to anon, authenticated;
grant all privileges on table user_profile, monthly_weights, food_items, daily_blocks, daily_log_entries to anon, authenticated;

-- Bật Realtime đồng bộ 2 chiều tức thì giữa điện thoại và web PC
alter publication supabase_realtime add table food_items;
alter publication supabase_realtime add table daily_blocks;
alter publication supabase_realtime add table daily_log_entries;
alter publication supabase_realtime add table user_profile;
alter publication supabase_realtime add table monthly_weights;

-- ============================================================================
-- DỮ LIỆU MẶC ĐỊNH BAN ĐẦU
-- ============================================================================

insert into user_profile (id, sex, age, height_cm, start_weight_kg, target_weight_kg, activity_level, primary_goal, protein_pct, carb_pct, fat_pct)
values ('default', 'Nam', 19, 175, 72, 68, 'Vừa phải (3-5 buổi/tuần)', 'Giảm cân (-500 kcal)', 30, 45, 25)
on conflict (id) do nothing;

insert into monthly_weights (year, month, actual_weight_kg, notes) values
  (2027, 1, 72, 'Mốc khởi đầu'),
  (2027, 2, null, ''),
  (2027, 3, null, ''),
  (2027, 4, null, ''),
  (2027, 5, null, ''),
  (2027, 6, null, ''),
  (2027, 7, null, ''),
  (2027, 8, null, ''),
  (2027, 9, null, ''),
  (2027, 10, null, ''),
  (2027, 11, null, ''),
  (2027, 12, null, '')
on conflict (year, month) do nothing;

insert into food_items (name, category, calories_per_100g, protein_per_100g, fat_per_100g, carb_per_100g, notes) values
  ('Ức gà có da (đã lọc bỏ xương)', '1. Thịt & Tinh bột', 172, 20.9, 9.3, 0, 'Cân phần thịt + da sống trước khi ướp'),
  ('Ức gà nạc (bỏ da, bỏ xương)', '1. Thịt & Tinh bột', 120, 22.5, 2.6, 0, 'Dùng nếu lột bỏ lớp da sau/trước khi ăn'),
  ('Đùi góc tư có da (đã lọc bỏ xương)', '1. Thịt & Tinh bột', 193, 18.3, 13.0, 0, 'Cân phần thịt + da sống (hoặc trừ cân nặng xương)'),
  ('Đùi góc tư nạc (bỏ da, bỏ xương)', '1. Thịt & Tinh bột', 120, 19.7, 3.9, 0, 'Phần thịt đùi đỏ, mềm hơn ức gà'),
  ('Thịt bò bít tết – Thăn nội', '1. Thịt & Tinh bột', 156, 21.6, 7.1, 0, 'Phần thịt bò nạc nhất, ít vân mỡ'),
  ('Thịt bò bít tết – Thăn ngoại', '1. Thịt & Tinh bột', 195, 21.4, 11.6, 0, 'Có viền mỡ ở cạnh (tính cả viền mỡ)'),
  ('Thịt bò bít tết – Đầu thăn ngoại', '1. Thịt & Tinh bột', 248, 19.3, 18.5, 0, 'Nhiều vân mỡ dắt, độ béo cao nhất'),
  ('Khoai tây tươi (còn vỏ/gọt vỏ sống)', '1. Thịt & Tinh bột', 77, 2.0, 0.1, 17.5, 'Cân lúc còn sống trước khi luộc/nướng nồi chiên'),
  ('Xà lách các loại', '2. Rau ăn sống', 16, 1.2, 0.2, 2.9, 'Calo cực thấp, ăn thoải mái (15–17 kcal/100g)'),
  ('Dưa leo (Dưa chuột)', '2. Rau ăn sống', 15, 0.7, 0.1, 3.6, 'Tính cả vỏ'),
  ('Cà chua bi / Cà chua thường', '2. Rau ăn sống', 18, 0.9, 0.2, 3.9, 'Tươi sống'),
  ('Hành tây / Ớt chuông', '2. Rau ăn sống', 33, 1.0, 0.2, 7.7, 'Trộn rau sống hoặc áp chảo (26–40 kcal; 6,0–9,3g tinh bột)'),
  ('Sốt Mayonnaise truyền thống (Kewpie nắp đỏ)', '3. Sốt & Dầu ăn', 700, 0, 75.0, 0, 'Nhiều dầu thực vật, cần cân kỹ (~680–720 kcal/100g; 15g ≈ 105 kcal)'),
  ('Sốt Mayonnaise giảm béo (Kewpie nắp xanh)', '3. Sốt & Dầu ăn', 340, 0, 33.0, 0, 'Giảm một nửa calo so với loại thường (~320–360 kcal/100g; 15g ≈ 50 kcal)'),
  ('Dầu ăn / Dầu Oliu (áp chảo)', '3. Sốt & Dầu ăn', 884, 0, 100.0, 0, 'Chỉ tính lượng dầu bám vào thịt/ăn hết (15g ≈ 130 kcal)'),
  ('Bơ lạt (áp chảo)', '3. Sốt & Dầu ăn', 717, 0, 81.0, 0, 'Chỉ tính lượng bơ thực tế ăn hết (15g ≈ 108 kcal)'),
  ('Tương ớt / Tương cà', '3. Sốt & Dầu ăn', 108, 0, 0.1, 25.0, 'Chủ yếu là đường và tinh bột (~100–115 kcal/100g; 15g ≈ 16 kcal)'),
  ('Mù tạt vàng', '3. Sốt & Dầu ăn', 60, 0, 3.3, 0, 'Rất ít calo, hợp ướp thịt hoặc trộn rau (15g ≈ 9 kcal)')
on conflict (name) do nothing;
