-- What's In My Fridge: initial schema
create extension if not exists "pgcrypto";

-- Ingredients a user currently has on hand
create table if not exists ingredients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  quantity numeric not null default 1,
  unit text not null default '',
  expires_on date,
  added_at timestamptz not null default now()
);

alter table ingredients enable row level security;

create policy "Users manage their own ingredients"
  on ingredients for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Cuisines for the explore/learning page
create table if not exists cuisines (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  summary text not null default '',
  staples text[] not null default '{}',
  techniques text[] not null default '{}',
  hero_image_url text
);

alter table cuisines enable row level security;

create policy "Cuisines are publicly readable"
  on cuisines for select
  using (true);

-- Recipes seeded into the app (rule-based matching source data)
create table if not exists recipes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cuisine_id uuid references cuisines(id) on delete set null,
  instructions text[] not null default '{}',
  source_attribution text
);

alter table recipes enable row level security;

create policy "Recipes are publicly readable"
  on recipes for select
  using (true);

-- Ingredient lines belonging to a recipe
create table if not exists recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references recipes(id) on delete cascade,
  ingredient_name text not null,
  quantity numeric not null default 1,
  unit text not null default '',
  optional boolean not null default false
);

alter table recipe_ingredients enable row level security;

create policy "Recipe ingredients are publicly readable"
  on recipe_ingredients for select
  using (true);

create index if not exists recipe_ingredients_recipe_id_idx on recipe_ingredients (recipe_id);
create index if not exists recipe_ingredients_name_idx on recipe_ingredients (ingredient_name);

-- Waste the user has logged, for the personal stats vs. benchmark comparison
create table if not exists waste_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ingredient_name text not null,
  quantity numeric not null default 1,
  unit text not null default '',
  estimated_cost numeric,
  logged_at timestamptz not null default now()
);

alter table waste_logs enable row level security;

create policy "Users manage their own waste logs"
  on waste_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
