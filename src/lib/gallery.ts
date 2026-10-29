import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { IMAGE_BUCKET } from '@/lib/catalog';

export type GalleryImage = { id: string; caption: string; imagePath: string; imageUrl: string | null; sortOrder: number };

export async function fetchGallery(): Promise<GalleryImage[]> {
  const { data, error } = await supabase.from('gallery_images').select('*').order('sort_order').order('created_at');
  if (error || !data) return [];
  const urls = new Map<string, string>();
  if (data.length) {
    const { data: signed } = await supabase.storage.from(IMAGE_BUCKET).createSignedUrls(data.map(r => r.image_url), 60 * 60 * 24);
    signed?.forEach(s => { if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl); });
  }
  return data.map(r => ({ id: r.id, caption: r.caption, imagePath: r.image_url, imageUrl: urls.get(r.image_url) ?? null, sortOrder: r.sort_order }));
}

export const galleryQuery = queryOptions({ queryKey: ['gallery'], queryFn: fetchGallery });
