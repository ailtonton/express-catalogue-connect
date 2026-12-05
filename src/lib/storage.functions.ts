import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const signImagesInput = z.object({
  paths: z.array(z.string().min(1).max(500)).max(200),
});

export const signImageUrls = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => signImagesInput.parse(raw))
  .handler(async ({ data }): Promise<Record<string, string>> => {
    const unique = Array.from(
      new Set(data.paths.filter((p) => p && !p.startsWith("/") && !p.includes(".."))),
    );
    if (unique.length === 0) return {};

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [products, gallery, catalogs, hero] = await Promise.all([
      supabaseAdmin.from("products").select("image_url").in("image_url", unique),
      supabaseAdmin.from("gallery_images").select("image_url").in("image_url", unique),
      supabaseAdmin.from("catalogs").select("image_url").in("image_url", unique),
      supabaseAdmin.from("hero_slides").select("image_url").in("image_url", unique),
    ]);

    const allowed = new Set<string>();
    for (const res of [products, gallery, catalogs, hero]) {
      for (const row of res.data ?? []) {
        if (row.image_url) allowed.add(row.image_url);
      }
    }

    const validPaths = unique.filter((p) => allowed.has(p));
    if (validPaths.length === 0) return {};

    const { data: signed } = await supabaseAdmin.storage
      .from("product-images")
      .createSignedUrls(validPaths, 60 * 60 * 24);

    const urls: Record<string, string> = {};
    for (const s of signed ?? []) {
      if (s.path && s.signedUrl) urls[s.path] = s.signedUrl;
    }
    return urls;
  });