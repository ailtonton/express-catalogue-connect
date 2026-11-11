import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { IMAGE_BUCKET } from "@/lib/catalog";
import heroA from "@/assets/hero-ppf.png.asset.json";
import heroB from "@/assets/hero-comunicacao.jpg.asset.json";
import heroC from "@/assets/hero-vinil-amadeirado.png.asset.json";

export type HeroSlide = {
  id: string;
  imagePath: string;
  imageUrl: string | null;
  eyebrow: string;
  title: string;
  titleHighlight: string;
  copy: string;
  label: string;
  sortOrder: number;
  active: boolean;
  ctaLabel: string;
  ctaHref: string;
};

/** Static fallback so the home hero renders even if the database is unreachable. */
export const fallbackSlides: HeroSlide[] = [
  {
    id: "fallback-1",
    imagePath: heroA.url,
    imageUrl: heroA.url,
    eyebrow: "PERFORMANCE QUE VOCÊ SENTE NA MÃO",
    title: "PRECISÃO QUE\nTRANSFORMA.",
    titleHighlight: "RESULTADOS QUE\nIMPRESSIONAM.",
    copy: "Ferramentas premium para quem exige mais. Mais controle, mais desempenho e um acabamento impecável em cada aplicação.",
    label: "ENVELOPAMENTO AUTOMOTIVO",
    sortOrder: 0,
    active: true,
    ctaLabel: "",
    ctaHref: "",
  },
  {
    id: "fallback-2",
    imagePath: heroB.url,
    imageUrl: heroB.url,
    eyebrow: "CADA DETALHE FAZ A DIFERENÇA",
    title: "SUA VISÃO.\nNOSSA PRECISÃO.",
    titleHighlight: "UM RESULTADO\nEXCEPCIONAL.",
    copy: "Da impressão à aplicação, ferramentas que acompanham o ritmo e a exigência da comunicação visual.",
    label: "COMUNICAÇÃO VISUAL",
    sortOrder: 1,
    active: true,
    ctaLabel: "",
    ctaHref: "",
  },
  {
    id: "fallback-3",
    imagePath: heroC.url,
    imageUrl: heroC.url,
    eyebrow: "NOVAS SUPERFÍCIES. NOVAS POSSIBILIDADES.",
    title: "TRANSFORME\nAMBIENTES.",
    titleHighlight: "ELEVE CADA\nACABAMENTO.",
    copy: "Controle e precisão para revestimentos arquitetônicos, móveis e os detalhes que tornam cada projeto único.",
    label: "ARQUITETURA & DECORAÇÃO",
    sortOrder: 2,
    active: true,
    ctaLabel: "",
    ctaHref: "",
  },
];

export async function fetchHeroSlides(): Promise<HeroSlide[]> {
  const { data, error } = await supabase
    .from("hero_slides")
    .select("*")
    .order("sort_order")
    .order("created_at");
  if (error || !data || data.length === 0) return fallbackSlides;
  const bucketPaths = data.map((r) => r.image_url).filter((p) => !p.startsWith("/"));
  const urls = new Map<string, string>();
  if (bucketPaths.length) {
    const { data: signed } = await supabase.storage
      .from(IMAGE_BUCKET)
      .createSignedUrls(bucketPaths, 60 * 60 * 24);
    signed?.forEach((s) => {
      if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl);
    });
  }
  return data.map((r) => ({
    id: r.id,
    imagePath: r.image_url,
    imageUrl: r.image_url.startsWith("/") ? r.image_url : (urls.get(r.image_url) ?? null),
    eyebrow: r.eyebrow,
    title: r.title,
    titleHighlight: r.title_highlight,
    copy: r.copy,
    label: r.label,
    sortOrder: r.sort_order,
    active: r.active,
    ctaLabel: r.cta_label ?? "",
    ctaHref: r.cta_href ?? "",
  }));
}

export const heroSlidesQuery = queryOptions({
  queryKey: ["hero-slides"],
  queryFn: fetchHeroSlides,
});
