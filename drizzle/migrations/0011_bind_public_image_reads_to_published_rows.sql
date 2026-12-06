CREATE POLICY "Public reads published product images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'product-images'
  AND (
    EXISTS (
      SELECT 1 FROM public.products AS p
      WHERE p.active AND p.image_url = storage.objects.name
    )
    OR EXISTS (
      SELECT 1 FROM public.gallery_images AS g
      WHERE g.image_url = storage.objects.name
    )
    OR EXISTS (
      SELECT 1 FROM public.catalogs AS c
      WHERE c.image_url = storage.objects.name
    )
    OR EXISTS (
      SELECT 1 FROM public.hero_slides AS h
      WHERE h.active AND h.image_url = storage.objects.name
    )
  )
);