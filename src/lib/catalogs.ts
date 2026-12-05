import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { signImageUrls } from '@/lib/storage.functions';

export type PdfCatalog = { id: string; title: string; pdfUrl: string; imagePath: string | null; imageUrl: string | null; sortOrder: number };

export async function fetchPdfCatalogs(): Promise<PdfCatalog[]> {
  const { data, error } = await supabase.from('catalogs').select('*').order('sort_order').order('created_at');
  if (error || !data) return [];
  const paths = data.map(r => r.image_url).filter((p): p is string => !!p);
  const urls = paths.length ? await signImageUrls({ data: { paths } }) : {};
  return data.map(r => ({ id: r.id, title: r.title, pdfUrl: r.pdf_url, imagePath: r.image_url, imageUrl: r.image_url ? urls[r.image_url] ?? null : null, sortOrder: r.sort_order }));
}

export const pdfCatalogsQuery = queryOptions({ queryKey: ['pdf-catalogs'], queryFn: fetchPdfCatalogs });
