-- Delete all users from auth.users
-- This will CASCADE to: public.profiles, public.guide_profiles, public.user_roles, public.bookings, public.messages, etc.
DELETE FROM auth.users;

-- Clear storage files from the Supabase Dashboard -> Storage if needed.
-- Direct SQL deletion is blocked by Supabase to prevent data loss.
-- DELETE FROM storage.objects;
