-- Dummy data for local development. `supabase db reset` runs this after the migrations.
-- Everything here is made up: users, shops, prices and contact details.
-- Emails use example.com and phone numbers use the fictional 604-555-01xx range.
-- Photos are files in public/demo (sources in public/demo/CREDITS.md); five room photos
-- take turns across the rent posts, and each job and market post has its own.

-- ---------------------------------------------------------------------------
-- Users who own the dummy posts
-- To sign in locally, use your own address; the one-time code arrives in the local mail viewer.
-- ---------------------------------------------------------------------------

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
values
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated',
   'demo1@example.com', '', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated',
   'demo2@example.com', '', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated',
   'demo3@example.com', '', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

insert into public.profiles (id, username)
values
  ('00000000-0000-4000-8000-000000000001', 'maple_taro'),
  ('00000000-0000-4000-8000-000000000002', 'kits_hana'),
  ('00000000-0000-4000-8000-000000000003', 'seabus_ken');

-- ---------------------------------------------------------------------------
-- Rent (24 posts, more than one page of 20)
-- owner 1..3 maps to the users above; n orders the posts from newest to oldest
-- ---------------------------------------------------------------------------

create temporary table seed_rent (
  n int,
  owner int,
  status public.post_status,
  title text,
  area text,
  money numeric,
  room_type text,
  address_rough text,
  access text,
  deposit int,
  move_in_days int,
  move_in_conditions jsonb,
  amenities jsonb,
  description text
);

insert into seed_rent values
  (1, 1, 'open', 'ダウンタウン 専用バス付きマスタールーム', 'downtown', 1450, 'master_room',
   'Davie St & Burrard St 付近', 'Burrard駅まで徒歩8分', 725, 7,
   '["viewing_available", "no_smoking"]', '["furnished", "private_bathroom", "wifi_included", "utilities_included", "gym"]',
   '2LDKコンドのマスタールームです。専用バスルーム付きで、ビルにはジムもあります。ルームメイトは日本人の社会人1名です。'),
  (2, 2, 'open', 'キツラノビーチまで徒歩5分のセカンドルーム', 'kitsilano', 1100, 'second_room',
   'W 4th Ave & Yew St 付近', 'W 4th Aveのバス停まで徒歩2分', 550, 14,
   '["viewing_available", "students_welcome", "working_holiday_welcome"]', '["furnished", "wifi_included", "bus_stop_nearby"]',
   'ビーチまで歩いて5分。近くにカフェやスーパーがあり生活に便利です。ハウスメイトは日本人2名とカナダ人1名です。'),
  (3, 3, 'open', '独立入口のベースメントスイート', 'east_vancouver', 1350, 'basement',
   'Commercial Dr & E 12th Ave 付近', 'Commercial–Broadway駅まで徒歩10分', 675, 30,
   '["pets_ok", "couples_ok"]', '["washer_dryer", "private_bathroom", "skytrain_nearby"]',
   'キッチンとバスルームは専用です。小型犬・猫は相談可。カップルでの入居も歓迎します。'),
  (4, 1, 'open', 'メトロタウン駅近 1LDKまるごと', 'burnaby', 2350, 'one_ldk',
   'Metrotown駅周辺', 'Metrotown駅まで徒歩4分', 1175, 45,
   '["viewing_available", "no_smoking", "minimum_period_6_month"]', '["furnished", "washer_dryer", "pool", "gym", "security", "skytrain_nearby", "parking"]',
   '高層コンドの1LDKを丸ごとお貸しします。家具はそのまま使えます。契約は6ヶ月以上でお願いします。'),
  (5, 2, 'open', '日本人家庭の一軒家 2階のお部屋', 'richmond', 950, 'second_room',
   'No. 3 Rd & Westminster Hwy 付近', 'Richmond–Brighouse駅まで徒歩12分', 475, 10,
   '["female_only", "japanese_only", "no_smoking"]', '["furnished", "wifi_included", "utilities_included", "rice_free", "daily_necessities_free"]',
   '日本人夫婦の一軒家です。お米や調味料はご自由にどうぞ。女性の方限定です。'),
  (6, 3, 'open', '山が見えるソラリウム すぐ入居OK', 'north_vancouver', 900, 'solarium',
   'Lonsdale Ave & E 3rd St 付近', 'Lonsdale Quayまで徒歩7分', 450, 0,
   '["immediate_move_in", "working_holiday_welcome"]', '["wifi_included", "utilities_included", "bus_stop_nearby"]',
   '窓の大きなソラリウムで、晴れた日はノースショアの山がよく見えます。シーバスでダウンタウンまで約15分です。'),
  (7, 1, 'open', 'リビングシェア 到着直後の短期もOK', 'downtown', 750, 'living_room_share',
   'Robson St & Thurlow St 付近', 'Burrard駅まで徒歩6分', 375, 3,
   '["immediate_move_in", "male_only", "working_holiday_welcome"]', '["wifi_included", "utilities_included", "gym"]',
   'リビングの一角をカーテンで仕切ったスペースです。家賃を抑えたい方、到着直後の短期滞在にもどうぞ。'),
  (8, 2, 'open', '閑静な住宅街の一軒家シェア', 'vancouver_west_side', 1250, 'master_room',
   'W 41st Ave & Granville St 付近', 'Oakridge–41st Ave駅まで徒歩9分', 625, 21,
   '["no_smoking", "students_welcome"]', '["furnished", "washer_dryer", "wifi_included", "parking"]',
   'オークリッジ近くの静かな住宅街です。UBCやランガラ方面へのバスも便利です。'),
  (9, 3, 'open', '川沿いのスタジオ 駅から徒歩5分', 'new_westminster', 1650, 'studio',
   'Columbia St 付近', 'New Westminster駅まで徒歩5分', 825, 30,
   '["viewing_available", "pets_ok"]', '["washer_dryer", "security", "skytrain_nearby"]',
   'フレーザー川沿いのスタジオです。駅前のショッピングモールが近く、買い物に困りません。'),
  (10, 1, 'open', '2LDKのお部屋 カップル相談可', 'surrey', 800, 'second_room',
   'King George Blvd & 104 Ave 付近', 'Surrey Central駅まで徒歩6分', 400, 14,
   '["couples_ok", "no_smoking"]', '["furnished", "parking", "wifi_included", "skytrain_nearby"]',
   '広めのお部屋で、カップルでの入居も相談できます。駐車スペースが1台分あります。'),
  (11, 2, 'open', '海の見えるコンドのデン', 'west_vancouver', 980, 'den',
   'Marine Dr & 14th St 付近', 'Park Royalのバス停まで徒歩5分', 490, 30,
   '["female_only", "no_smoking"]', '["furnished", "wifi_included", "utilities_included", "bus_stop_nearby"]',
   'デンに窓はありませんが、リビングからイングリッシュベイが見えます。落ち着いた環境で暮らしたい方へ。'),
  (12, 3, 'closed', 'イエールタウンのスタジオ 家具付き', 'downtown', 2100, 'studio',
   'Mainland St 付近', 'Yaletown–Roundhouse駅まで徒歩3分', 1050, 60,
   '["viewing_available"]', '["furnished", "washer_dryer", "gym", "jacuzzi", "security"]',
   '家具付きのスタジオです。洗濯機と乾燥機は室内にあります。'),
  (13, 1, 'open', 'ブロードウェイ沿いの1ベッドルーム', 'kitsilano', 2200, 'one_bedroom',
   'W Broadway & Macdonald St 付近', '99 B-Lineのバス停まで徒歩1分', 1100, 40,
   '["viewing_available", "pets_ok", "couples_ok"]', '["washer_dryer", "bus_stop_nearby"]',
   '家具なしの1ベッドルームです。UBCにもダウンタウンにもバス1本で行けます。'),
  (14, 2, 'open', 'メインストリート近くのシェアハウス', 'east_vancouver', 1000, 'second_room',
   'Main St & E 21st Ave 付近', 'Main Stのバス停まで徒歩1分', 500, 7,
   '["working_holiday_welcome", "students_welcome"]', '["furnished", "wifi_included", "utilities_included", "rice_free"]',
   'おしゃれなカフェや古着屋が多いエリアです。ハウスメイトは全員日本人です。'),
  (15, 3, 'open', 'SFU近く 学生向けシェア', 'burnaby', 850, 'second_room',
   'Production Way 付近', 'Production Way–University駅まで徒歩8分', 425, 20,
   '["students_welcome", "no_smoking"]', '["furnished", "wifi_included", "utilities_included", "skytrain_nearby"]',
   'SFUへのバスが近く、通学に便利です。勉強に集中できる静かな環境です。'),
  (16, 1, 'open', '家族向け 2LDKまるごと', 'richmond', 2600, 'two_ldk',
   'Lansdowne Rd 付近', 'Lansdowne駅まで徒歩5分', 1300, 60,
   '["viewing_available", "pets_ok", "minimum_period_12_month"]', '["washer_dryer", "parking", "security", "skytrain_nearby", "pool"]',
   '日本食スーパーやショッピングモールが近く、家族での生活に向いています。契約は12ヶ月以上です。'),
  (17, 2, 'closed', 'ウォーターフロント近くのマスタールーム', 'downtown', 1600, 'master_room',
   'W Cordova St 付近', 'Waterfront駅まで徒歩5分', 800, 25,
   '["no_smoking", "couples_ok"]', '["furnished", "private_bathroom", "gym", "pool", "wifi_included"]',
   'ガスタウンまで歩いてすぐです。専用バスルーム付きのマスタールームです。'),
  (18, 3, 'open', '自然が好きな方に 一軒家の1部屋', 'north_vancouver', 880, 'second_room',
   'Lynn Valley Rd 付近', 'バス停まで徒歩3分', 440, 14,
   '["no_smoking"]', '["furnished", "washer_dryer", "parking", "wifi_included"]',
   'リンキャニオンまで車で5分。週末はハイキングを楽しめます。'),
  (19, 1, 'open', 'コキットラムのタウンハウス', 'other', 920, 'second_room',
   'Coquitlam Centre 付近', 'Coquitlam Central駅まで徒歩10分', 460, 30,
   '["viewing_available", "students_welcome"]', '["furnished", "wifi_included", "parking", "skytrain_nearby"]',
   '3階建てのタウンハウスです。ダウンタウンまではスカイトレインで約40分です。'),
  (20, 2, 'open', 'UBC近くのベースメント', 'vancouver_west_side', 1150, 'basement',
   'W 10th Ave & Sasamat St 付近', 'UBC行きのバス停まで徒歩2分', 575, 10,
   '["students_welcome", "no_smoking"]', '["private_bathroom", "wifi_included", "utilities_included", "bus_stop_nearby"]',
   '専用バスルーム付きのベースメントです。UBCまでバスで10分ほどです。'),
  (21, 3, 'open', 'スタンレーパーク近くのセカンドルーム', 'downtown', 1200, 'second_room',
   'Denman St & Nelson St 付近', 'Denman Stのバス停まで徒歩2分', 600, 5,
   '["immediate_move_in", "viewing_available"]', '["furnished", "wifi_included", "washer_dryer"]',
   'ウエストエンドの落ち着いたエリアです。イングリッシュベイやスタンレーパークまで歩いて行けます。'),
  (22, 1, 'open', 'キングスウェイ沿いのルームシェア', 'east_vancouver', 1050, 'master_room',
   'Kingsway & Knight St 付近', 'Kingswayのバス停まで徒歩1分', 525, 18,
   '["japanese_only", "no_smoking"]', '["furnished", "wifi_included", "utilities_included", "rice_free", "daily_necessities_free"]',
   '日本人のハウスメイト2名と一緒に暮らすお部屋です。日用品は共有のものを使えます。'),
  (23, 2, 'open', '一軒家のベースメント 2ベッド', 'surrey', 1700, 'basement',
   'Fleetwood 付近', 'バス停まで徒歩5分', 850, 30,
   '["couples_ok", "pets_ok"]', '["washer_dryer", "parking", "private_bathroom"]',
   '2ベッドルームのベースメントです。庭付きで、ペットと一緒に暮らせます。'),
  (24, 3, 'open', '駅近のソラリウム', 'new_westminster', 850, 'solarium',
   'Sapperton 付近', 'Sapperton駅まで徒歩3分', 425, 8,
   '["working_holiday_welcome"]', '["wifi_included", "utilities_included", "skytrain_nearby"]',
   '明るいソラリウムです。駅まで近く、ダウンタウンへの通勤もしやすいです。');

insert into public.posts (category, slug, title, status, area, money, description, created_by, created_at)
select
  'rent',
  'rent-seed-' || n,
  title,
  status,
  area,
  money,
  description,
  ('00000000-0000-4000-8000-00000000000' || owner)::uuid,
  now() - n * interval '9 hours'
from seed_rent;

insert into public.rent_details (
  post_id, room_type, address_rough, access, deposit, available_from,
  move_in_conditions, amenities, contact_email
)
select
  p.id,
  s.room_type,
  s.address_rough,
  s.access,
  s.deposit,
  (current_date + s.move_in_days)::timestamptz::text, -- same format the create RPC stores
  s.move_in_conditions,
  s.amenities,
  'demo' || s.owner || '@example.com'
from seed_rent s
join public.posts p on p.slug = 'rent-seed-' || s.n;

insert into public.post_images (post_id, path, sort_order)
select p.id, '/demo/rent-' || ((s.n - 1) % 5 + 1) || '.jpg', 0
from seed_rent s
join public.posts p on p.slug = 'rent-seed-' || s.n;

-- ---------------------------------------------------------------------------
-- Jobs (hourly wages keep their decimals)
-- ---------------------------------------------------------------------------

create temporary table seed_job (
  n int,
  owner int,
  status public.post_status,
  title text,
  area text,
  money numeric,
  store_name text,
  address text,
  access text,
  work_hours text,
  requirements text,
  start_in_days int,
  benefits jsonb,
  extra_note text,
  description text
);

insert into seed_job values
  (1, 1, 'open', '和食レストランのホール・キッチンスタッフ', 'downtown', 18.5, '和ダイニング こもれび',
   'W Georgia St & Thurlow St 付近', 'Burrard駅まで徒歩4分', 'part_time',
   '日常会話程度の英語ができる方。週3日以上、夜のシフトに入れる方。', 7,
   '["tips", "meal_included", "flexible_shift"]', '面接は店舗で行います。英文の履歴書をお持ちください。',
   'ダウンタウン中心部の和食レストランです。未経験の方も、先輩スタッフが丁寧に教えます。'),
  (2, 2, 'open', 'カフェのバリスタ（朝シフト）', 'kitsilano', 18.75, 'Kits Morning Coffee',
   'W 4th Ave & Vine St 付近', 'W 4th Aveのバス停まで徒歩1分', 'part_time',
   '経験不問。朝6時からのシフトに入れる方を歓迎します。', 14,
   '["tips", "employee_discount", "flexible_shift"]', '',
   '地元の常連さんが多い小さなカフェです。英語で接客をしたい方にぴったりです。'),
  (3, 3, 'open', '日系スーパーの店内スタッフ', 'richmond', 19.25, 'さくらマート リッチモンド店',
   'No. 3 Rd & Alderbridge Way 付近', 'Lansdowne駅まで徒歩3分', 'full_time',
   '日本語と英語で簡単な接客ができる方。', 10,
   '["employee_discount", "parking", "uniform_provided"]', '品出し、レジ、売り場づくりをお願いします。',
   '日本の食品や日用品を扱うスーパーです。週40時間勤務できる方を募集しています。'),
  (4, 1, 'open', '寿司テイクアウト店のキッチンスタッフ', 'burnaby', 19.75, '寿司テイクアウト まる',
   'Kingsway & Willingdon Ave 付近', 'Metrotown駅まで徒歩6分', 'casual_shift',
   '包丁の扱いに慣れている方歓迎（未経験も可）。', 3,
   '["meal_included", "tips", "flexible_shift"]', '',
   'テイクアウト専門の寿司店です。シフトは週ごとに相談して決めます。'),
  (5, 2, 'open', '旅行会社の予約スタッフ（正社員）', 'downtown', 23.5, 'ノースコースト トラベル',
   'W Hastings St & Howe St 付近', 'Waterfront駅まで徒歩5分', 'full_time_employee',
   'ビジネスレベルの日本語と、日常会話以上の英語ができる方。', 30,
   '["visa_sponsorship", "zone1_location"]', '試用期間は3ヶ月です。条件によりビザのサポートを相談できます。',
   '日本からのお客様向けにカナダ旅行を手配する会社です。電話とメールでの予約対応をお願いします。'),
  (6, 3, 'open', 'ラーメン店のホールスタッフ', 'north_vancouver', 18.25, 'らーめん 港や',
   'Lonsdale Ave & W Esplanade 付近', 'Lonsdale Quayまで徒歩2分', 'part_time',
   '土日に入れる方歓迎。', 7,
   '["tips", "meal_included"]', '',
   'ロンズデールキー近くのラーメン店です。まかないは毎回ラーメン1杯無料です。'),
  (7, 1, 'closed', 'ベーカリーの製造スタッフ', 'east_vancouver', 20, 'こむぎ堂ベーカリー',
   'Main St & E 28th Ave 付近', 'Main Stのバス停まで徒歩2分', 'contract_employee',
   '早朝5時からの勤務ができる方。', 14,
   '["employee_discount", "uniform_provided"]', '6ヶ月ごとの契約更新です。',
   '日本のパンを焼いているベーカリーです。パン作りに興味のある方を歓迎します。'),
  (8, 2, 'open', '日本語カスタマーサポート（在宅可）', 'other', 22, 'Maple Support Desk',
   '在宅勤務（オフィスはバーナビー）', 'オフィスはGilmore駅まで徒歩5分', 'full_time',
   '日本語ネイティブで、パソコンの基本操作ができる方。', 21,
   '["flexible_shift"]', '研修期間の2週間はオフィスに出社していただきます。',
   '日本のお客様からの問い合わせにメールとチャットで対応するお仕事です。');

insert into public.posts (category, slug, title, status, area, money, description, created_by, created_at)
select
  'job',
  'job-seed-' || n,
  title,
  status,
  area,
  money,
  description,
  ('00000000-0000-4000-8000-00000000000' || owner)::uuid,
  now() - n * interval '13 hours'
from seed_job;

insert into public.job_details (
  post_id, store_name, address, access, work_hours, requirements, start_timing,
  benefits, extra_note, contact_email, contact_phone
)
select
  p.id,
  s.store_name,
  s.address,
  s.access,
  s.work_hours,
  s.requirements,
  to_char(current_date + s.start_in_days, 'YYYY-MM-DD'),
  s.benefits,
  nullif(s.extra_note, ''),
  'demo' || s.owner || '@example.com',
  '604-555-01' || lpad(s.n::text, 2, '0')
from seed_job s
join public.posts p on p.slug = 'job-seed-' || s.n;

insert into public.post_images (post_id, path, sort_order)
select p.id, '/demo/job-' || s.n || '.jpg', 0
from seed_job s
join public.posts p on p.slug = 'job-seed-' || s.n;

-- ---------------------------------------------------------------------------
-- Market (a price of 0 is shown as free)
-- ---------------------------------------------------------------------------

create temporary table seed_market (
  n int,
  owner int,
  status public.post_status,
  title text,
  area text,
  money numeric,
  condition public.market_condition,
  handoff_method text,
  extra_note text,
  description text
);

insert into seed_market values
  (1, 3, 'open', 'デスクと椅子のセット', 'burnaby', 60, 'good',
   'Metrotown駅付近で手渡し', '分解済みなので車に積めます。',
   '1年ほど使ったデスクと椅子です。目立つ傷はありません。'),
  (2, 1, 'open', '電子レンジ（帰国のため）', 'downtown', 25, 'like_new',
   'Burrard駅付近で手渡し', '',
   '半年ほど使いました。帰国が決まったのでお譲りします。'),
  (3, 2, 'open', '電気ケトル 1.7L', 'kitsilano', 20, 'good',
   'W 4th Ave付近の自宅まで取りに来られる方', '北米の電圧（120V）用です。',
   '1年ほど使いました。中もきれいにしてあります。'),
  (4, 3, 'open', '冬用ジャケット メンズM', 'east_vancouver', 0, 'fair',
   'Commercial–Broadway駅で手渡し', '',
   '袖口に少し使用感があります。無料でお譲りします。'),
  (5, 1, 'closed', 'クロスバイク ヘルメット付き', 'vancouver_west_side', 180, 'good',
   'Broadway–City Hall駅付近で手渡し', 'ライトと鍵もお付けします。',
   '通勤用に使っていたクロスバイクです。半年前にタイヤを交換しました。'),
  (6, 2, 'open', '日本の文庫本 20冊まとめて', 'richmond', 15, 'fair',
   'Aberdeen駅付近で手渡し', '',
   '小説やエッセイなど、ジャンルはいろいろです。バラ売りはしていません。'),
  (7, 3, 'open', '大型スーツケース', 'north_vancouver', 50, 'like_new',
   'Lonsdale Quayで手渡し', '',
   '2回だけ使用した大型のスーツケースです。TSAロック付きです。'),
  (8, 1, 'open', '新品の加湿器', 'new_westminster', 35, 'new',
   'New Westminster駅で手渡し', '箱から出していません。',
   '2台買ってしまったため、1台をお譲りします。冬の乾燥対策にどうぞ。');

insert into public.posts (category, slug, title, status, area, money, description, created_by, created_at)
select
  'market',
  'market-seed-' || n,
  title,
  status,
  area,
  money,
  description,
  ('00000000-0000-4000-8000-00000000000' || owner)::uuid,
  now() - n * interval '11 hours'
from seed_market;

insert into public.market_details (
  post_id, condition, handoff_method, extra_note, contact_email, contact_line_id
)
select
  p.id,
  s.condition,
  s.handoff_method,
  nullif(s.extra_note, ''),
  'demo' || s.owner || '@example.com',
  'vanbase_demo' || s.owner
from seed_market s
join public.posts p on p.slug = 'market-seed-' || s.n;

insert into public.post_images (post_id, path, sort_order)
select p.id, '/demo/market-' || s.n || '.jpg', 0
from seed_market s
join public.posts p on p.slug = 'market-seed-' || s.n;

-- The demo posts stay listed: new posts expire after 30 days, these do not
update public.posts
set expires_at = '2099-12-31 00:00:00+00'
where slug like '%-seed-%';

drop table seed_rent, seed_job, seed_market;
