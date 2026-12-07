import { supabase } from "@/integrations/supabase/client";

/**
 * Signs only images referenced by public catalogue rows through storage RLS.
 * This works on external hosting without exposing or requiring a service key.
 */
export async function trySignImageUrls(paths: string[]): Promise<Record<string, string>> {
  const unique = Array.from(new Set(paths.filter((path) => path && !path.includes(".."))));
  const localUrls = Object.fromEntries(
    unique.filter((path) => path.startsWith("/")).map((path) => [path, path]),
  );
  const bucketPaths = unique.filter((path) => !path.startsWith("/"));
  if (bucketPaths.length === 0) return localUrls;

  try {
    const { data, error } = await supabase.storage
      .from("product-images")
      .createSignedUrls(bucketPaths, 60 * 60 * 24);
    if (error) throw error;

    const urls: Record<string, string> = { ...localUrls };
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) urls[item.path] = item.signedUrl;
    }
    return urls;
  } catch (error) {
    console.error("Não foi possível gerar os links temporários das imagens.", error);
    return localUrls;
  }
}
