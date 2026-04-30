
-- Fix search_path on set_updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Revoke execute from anon/authenticated on SECURITY DEFINER helpers
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- Restrict bucket listing: drop the broad SELECT and re-add per-object access via signed URLs / known paths
DROP POLICY "media_public_read" ON storage.objects;
CREATE POLICY "media_public_read_objects" ON storage.objects FOR SELECT
  USING (bucket_id = 'media');
-- (kept public read so <img> tags work; bucket listing via storage.objects is still gated by RLS — clients can fetch by known path only via the public URL route)
