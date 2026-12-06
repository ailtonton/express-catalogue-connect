import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { trySignImageUrls } from '@/lib/signed-images';

export type GalleryImage = { id: string; caption: string; imagePath: string; imageUrl: string | null; sortOrder: number };

export async function fetchGallery(): Promise<GalleryImage[]> {
  const { data, error } = await supabase.from('gallery_images').select('*').order('sort_order').order('created_at');
  if (error || !data) return [];
  const paths = data.map(r => r.image_url);
  const urls = await trySignImageUrls(paths);
  return data.map(r => ({ id: r.id, caption: r.caption, imagePath: r.image_url, imageUrl: urls[r.image_url] ?? null, sortOrder: r.sort_order }));
}

export const galleryQuery = queryOptions({ queryKey: ['gallery'], queryFn: fetchGallery });
