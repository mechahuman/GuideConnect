-- Create Bookings Table
create table if not exists public.bookings (
  id uuid default gen_random_uuid() primary key,
  tourist_id uuid references auth.users(id) not null,
  guide_id uuid references auth.users(id) not null,
  booking_date date not null,
  status text check (status in ('pending', 'confirmed', 'cancelled', 'completed')) default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Bookings
alter table public.bookings enable row level security;

create policy "Users can view their own bookings"
  on public.bookings for select
  using (auth.uid() = tourist_id or auth.uid() = guide_id);

create policy "Users can insert bookings"
  on public.bookings for insert
  with check (auth.uid() = tourist_id);

create policy "Users can update their own bookings"
  on public.bookings for update
  using (auth.uid() = tourist_id or auth.uid() = guide_id);

-- Create Call Logs Table
create table if not exists public.call_logs (
  id uuid default gen_random_uuid() primary key,
  caller_id uuid references auth.users(id) not null,
  receiver_id uuid references auth.users(id) not null,
  start_time timestamp with time zone default timezone('utc'::text, now()) not null,
  duration integer, -- in seconds
  status text check (status in ('completed', 'missed', 'rejected')) default 'completed',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Call Logs
alter table public.call_logs enable row level security;

create policy "Users can view their call logs"
  on public.call_logs for select
  using (auth.uid() = caller_id or auth.uid() = receiver_id);

create policy "Users can insert call logs"
  on public.call_logs for insert
  with check (auth.uid() = caller_id);
