
-- Add Aadhaar fields to guide_profiles
ALTER TABLE public.guide_profiles
ADD COLUMN aadhaar_url text DEFAULT NULL,
ADD COLUMN aadhaar_status text NOT NULL DEFAULT 'not_submitted'
  CHECK (aadhaar_status IN ('not_submitted', 'pending', 'approved', 'denied'));

-- Create private bucket for Aadhaar documents
INSERT INTO storage.buckets (id, name, public) VALUES ('aadhaar-docs', 'aadhaar-docs', false);

-- Guides can upload their own Aadhaar
CREATE POLICY "Guides can upload own aadhaar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'aadhaar-docs'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Guides can view their own Aadhaar
CREATE POLICY "Guides can view own aadhaar"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'aadhaar-docs'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Admins can view all Aadhaar docs
CREATE POLICY "Admins can view all aadhaar"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'aadhaar-docs'
  AND public.has_role(auth.uid(), 'admin')
);

-- Admins can delete aadhaar docs
CREATE POLICY "Admins can delete aadhaar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'aadhaar-docs'
  AND public.has_role(auth.uid(), 'admin')
);
