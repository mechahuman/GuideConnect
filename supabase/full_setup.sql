
-- 1. ENUMS & TYPES
create type public.app_role as enum ('tourist', 'guide', 'admin');

-- 2. TABLES

-- User Roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

-- Profiles
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  full_name text not null default '',
  avatar_url text,
  phone text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);
alter table public.profiles enable row level security;

-- Guide Profiles
create table public.guide_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  name text not null,
  avatar_url text,
  bio text not null default '',
  languages text[] not null default '{}',
  hourly_rate integer not null default 500,
  experience integer not null default 0,
  specialties text[] not null default '{}',
  locations_served text[] not null default '{}',
  verified boolean not null default false,
  aadhaar_url text default null,
  aadhaar_status text not null default 'not_submitted' check (aadhaar_status in ('not_submitted', 'pending', 'approved', 'denied')),
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);
alter table public.guide_profiles enable row level security;

-- Guide Availability
create table public.guide_availability (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  city text not null,
  available_date date not null,
  description text default '',
  created_at timestamp with time zone not null default now(),
  unique (user_id, city, available_date)
);
alter table public.guide_availability enable row level security;

-- Bookings
create table public.bookings (
  id uuid default gen_random_uuid() primary key,
  tourist_id uuid references auth.users(id) not null,
  guide_id uuid references auth.users(id) not null,
  booking_date date not null,
  status text check (status in ('pending', 'confirmed', 'cancelled', 'completed')) default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.bookings enable row level security;

-- Messages
create table public.messages (
  id uuid not null default gen_random_uuid() primary key,
  sender_id uuid not null,
  receiver_id uuid not null,
  content text not null,
  created_at timestamp with time zone not null default now(),
  read boolean not null default false
);
alter table public.messages enable row level security;
alter publication supabase_realtime add table public.messages;

-- Call Logs
create table public.call_logs (
  id uuid default gen_random_uuid() primary key,
  caller_id uuid references auth.users(id) not null,
  receiver_id uuid references auth.users(id) not null,
  start_time timestamp with time zone default timezone('utc'::text, now()) not null,
  duration integer,
  status text check (status in ('completed', 'missed', 'rejected')) default 'completed',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.call_logs enable row level security;


-- 3. STORAGE BUCKETS
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('aadhaar-docs', 'aadhaar-docs', false) on conflict (id) do nothing;


-- 4. FUNCTIONS & TRIGGERS

-- Check Role Helper
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;

-- Handle New User (Auto Profile & Role)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce(new.raw_user_meta_data->>'phone', ''));
  
  insert into public.user_roles (user_id, role)
  values (new.id, coalesce((new.raw_user_meta_data->>'role')::app_role, 'tourist'));
  
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Update Timestamp Trigger
create or replace function public.update_updated_at_column()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql set search_path = public;

create trigger update_profiles_updated_at before update on public.profiles for each row execute function public.update_updated_at_column();
create trigger update_guide_profiles_updated_at before update on public.guide_profiles for each row execute function public.update_updated_at_column();


-- 5. RLS POLICIES

-- User Roles
create policy "Users can read own roles" on public.user_roles for select using (auth.uid() = user_id);
create policy "Admins can read all roles" on public.user_roles for select using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete roles" on public.user_roles for delete using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can insert roles" on public.user_roles for insert with check (public.has_role(auth.uid(), 'admin'));

-- Profiles
create policy "Authenticated users can read profiles" on public.profiles for select to authenticated using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = user_id);
create policy "Admins can delete profiles" on public.profiles for delete using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update any profile" on public.profiles for update using (public.has_role(auth.uid(), 'admin'));

-- Guide Profiles
create policy "Anyone authenticated can view guide profiles" on public.guide_profiles for select to authenticated using (true);
create policy "Public can view guide profiles" on public.guide_profiles for select to anon using (true);
create policy "Guides can create own profile" on public.guide_profiles for insert to authenticated with check (auth.uid() = user_id and public.has_role(auth.uid(), 'guide'));
create policy "Guides can update own profile" on public.guide_profiles for update to authenticated using (auth.uid() = user_id and public.has_role(auth.uid(), 'guide'));
create policy "Admins can delete guide profiles" on public.guide_profiles for delete using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update guide profiles" on public.guide_profiles for update using (public.has_role(auth.uid(), 'admin')); -- CRITICAL FIX

-- Guide Availability
create policy "Anyone authenticated can view availability" on public.guide_availability for select to authenticated using (true);
create policy "Public can view availability" on public.guide_availability for select to anon using (true);
create policy "Guides can create availability" on public.guide_availability for insert to authenticated with check (auth.uid() = user_id and public.has_role(auth.uid(), 'guide'));
create policy "Guides can update own availability" on public.guide_availability for update to authenticated using (auth.uid() = user_id);
create policy "Guides can delete own availability" on public.guide_availability for delete to authenticated using (auth.uid() = user_id);
create policy "Admins can delete availability" on public.guide_availability for delete using (public.has_role(auth.uid(), 'admin'));

-- Bookings
create policy "Users can view their own bookings" on public.bookings for select using (auth.uid() = tourist_id or auth.uid() = guide_id);
create policy "Users can insert bookings" on public.bookings for insert with check (auth.uid() = tourist_id);
create policy "Users can update their own bookings" on public.bookings for update using (auth.uid() = tourist_id or auth.uid() = guide_id);

-- Messages
create policy "Users can read own messages" on public.messages for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "Users can send messages" on public.messages for insert with check (auth.uid() = sender_id);
create policy "Users can update own received messages" on public.messages for update using (auth.uid() = receiver_id);
create policy "Admins can delete messages" on public.messages for delete using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can read all messages" on public.messages for select using (public.has_role(auth.uid(), 'admin'));

-- Call Logs
create policy "Users can view their call logs" on public.call_logs for select using (auth.uid() = caller_id or auth.uid() = receiver_id);
create policy "Users can insert call logs" on public.call_logs for insert with check (auth.uid() = caller_id);

-- Storage: Avatars
create policy "Anyone can view avatars" on storage.objects for select using (bucket_id = 'avatars');
create policy "Authenticated users can upload avatars" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users can update own avatars" on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users can delete own avatars" on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Storage: Aadhaar Docs
create policy "Guides can upload own aadhaar" on storage.objects for insert with check (bucket_id = 'aadhaar-docs' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Guides can view own aadhaar" on storage.objects for select using (bucket_id = 'aadhaar-docs' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Admins can view all aadhaar" on storage.objects for select using (bucket_id = 'aadhaar-docs' and public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete aadhaar" on storage.objects for delete using (bucket_id = 'aadhaar-docs' and public.has_role(auth.uid(), 'admin'));
