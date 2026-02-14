-- Add meeting_time column to bookings table
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS meeting_time text;
