-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  name text not null,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamp with time zone default now()
);

-- Tasks table
create table tasks (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  due_date date,
  assigned_to uuid references profiles(id) on delete set null,
  created_by uuid references profiles(id) on delete set null,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);

-- Task completions table
create table task_completions (
  id uuid default uuid_generate_v4() primary key,
  task_id uuid references tasks(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  completed_at timestamp with time zone default now(),
  notes text
);

-- Row Level Security
alter table profiles enable row level security;
alter table tasks enable row level security;
alter table task_completions enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Admins can view all profiles"
  on profiles for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Admins can update any profile"
  on profiles for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Tasks policies
create policy "Users can view their own or global tasks"
  on tasks for select using (
    assigned_to = auth.uid()
    or assigned_to is null
    or exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can insert tasks"
  on tasks for insert with check (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can update tasks"
  on tasks for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can delete tasks"
  on tasks for delete using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Task completions policies
create policy "Users can view own completions or admins view all"
  on task_completions for select using (
    user_id = auth.uid()
    or exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Users can insert own completions"
  on task_completions for insert with check (user_id = auth.uid());

create policy "Users can delete own completions"
  on task_completions for delete using (user_id = auth.uid());

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email, name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    'user'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
