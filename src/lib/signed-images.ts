import { signImageUrls } from "@/lib/storage.functions";

/**
 * Image signing must never hide database rows. This also lets externally hosted
 * copies show their catalogue content while their server secrets are configured.
 */
export async function trySignImageUrls(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  try {
    return await signImageUrls({ data: { paths } });
  } catch (error) {
    console.error("Não foi possível gerar os links temporários das imagens.", error);
    return {};
  }
}
