import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { products as fallbackProducts } from '@/data/products';

export type CatalogProduct = {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  tagline: string;
  hardness: string;
  material: string;
  bufferType: string;
  surfaces: string[];
  description: string;
  features: string[];
  imagePath: string | null;
  imageUrl: string | null;
  youtubeUrl: string;
  sortOrder: number;
  active: boolean;
};

export const CATEGORIES = [
  { id: 'envelopamento-automotivo', label: 'Envelopamento Automotivo' },
  { id: 'comunicacao-visual', label: 'Comunicação Visual' },
  { id: 'arquitetura', label: 'Arquitetura & Decoração' },
  { id: 'corte-acessorios', label: 'Corte & Acessórios' },
] as const;

export const IMAGE_BUCKET = 'product-images';

const fallback: CatalogProduct[] = fallbackProducts.map((p, i) => ({
  ...p,
  surfaces: [...p.surfaces],
  features: [...p.features],
  imagePath: null,
  imageUrl: null,
  youtubeUrl: '',
  sortOrder: i,
  active: true,
}));

export async function fetchCatalog(): Promise<CatalogProduct[]> {
  const { data, error } = await supabase.from('products').select('*').order('sort_order').order('created_at');
  if (error || !data) return fallback;
  const paths = data.map((r) => r.image_url).filter((p): p is string => !!p);
  const urls = new Map<string, string>();
  if (paths.length) {
    const { data: signed } = await supabase.storage.from(IMAGE_BUCKET).createSignedUrls(paths, 60 * 60 * 24);
    signed?.forEach((s) => { if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl); });
  }
  return data.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    categoryLabel: r.category_label,
    tagline: r.tagline,
    hardness: r.hardness,
    material: r.material,
    bufferType: r.buffer_type,
    surfaces: r.surfaces,
    description: r.description,
    features: r.features,
    imagePath: r.image_url,
    imageUrl: r.image_url ? urls.get(r.image_url) ?? null : null,
    youtubeUrl: r.youtube_url,
    sortOrder: r.sort_order,
    active: r.active,
  }));
}

export const catalogQuery = queryOptions({ queryKey: ['catalog'], queryFn: fetchCatalog, initialData: fallback, initialDataUpdatedAt: 0 });

export function youtubeEmbedUrl(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

export function slugify(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}
