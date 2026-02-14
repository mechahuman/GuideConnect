-- Add city column to bookings
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS city text;

-- Drop existing FKs if they reference auth.users directly (optional, but cleaner for relationships)
-- Actually, we can keep them checking auth.users for integrity, but we need FKs to profiles for PostgREST joins.
-- PostgREST uses FKs to detect relationships.
-- Since tourist_id references auth.users, and profiles.user_id references auth.users, they are not directly linked via FK.
-- We will add a FK from bookings.tourist_id to profiles.user_id.

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_tourist_id_profile_fkey') THEN
    ALTER TABLE public.bookings
    ADD CONSTRAINT bookings_tourist_id_profile_fkey
    FOREIGN KEY (tourist_id)
    REFERENCES public.profiles(user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_guide_id_profile_fkey') THEN
    ALTER TABLE public.bookings
    ADD CONSTRAINT bookings_guide_id_profile_fkey
    FOREIGN KEY (guide_id)
    REFERENCES public.guide_profiles(user_id);
  END IF;
END $$;
