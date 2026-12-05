DROP POLICY IF EXISTS "Anyone views product images" ON storage.objects;

CREATE POLICY "Admins view product images"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'product-images'
  AND (select public.has_role((select auth.uid()), 'admin'::public.app_role))
);