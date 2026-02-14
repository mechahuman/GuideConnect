
-- Allow admins to update guide profiles (needed for Aadhaar verification)
CREATE POLICY "Admins can update guide profiles"
  ON public.guide_profiles FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));
