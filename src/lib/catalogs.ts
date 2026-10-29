import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { IMAGE_BUCKET } from '@/lib/catalog';

export type PdfCatalog = { id: string; title: string; pdfUrl: string; imagePath: string | null; imageUrl: string | null; sortOrder: number };

export async function fetchPdfCatalogs(): Promise<PdfCatalog[]> {
  const { data, error } = await supabase.from('catalogs').select('*').order('sort_order').order('created_at');
  if (error || !data) return [];
  const paths = data.map(r => r.image_url).filter((p): p is string => !!p);
  const urls = new Map<string, string>();
  if (paths.length) {
    const { data: signed } = await supabase.storage.from(IMAGE_BUCKET).createSignedUrls(paths, 60 * 60 * 24);
    signed?.forEach(s => { if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl); });
  }
  return data.map(r => ({ id: r.id, title: r.title, pdfUrl: r.pdf_url, imagePath: r.image_url, imageUrl: r.image_url ? urls.get(r.image_url) ?? null : null, sortOrder: r.sort_order }));
}

export const pdfCatalogsQuery = queryOptions({ queryKey: ['pdf-catalogs'], queryFn: fetchPdfCatalogs });
