import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const imagePathSchema = z
  .string()
  .min(1)
  .max(500)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9/_.-]*$/)
  .refine((path) => !path.includes("..") && !path.startsWith("/"));

function imageResponse(body: BodyInit | null, status: number, contentType?: string) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": contentType ?? "text/plain; charset=utf-8",
      "Cache-Control": status === 200 ? "public, max-age=300, stale-while-revalidate=3600" : "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export const Route = createFileRoute("/api/public/image")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const parsed = imagePathSchema.safeParse(new URL(request.url).searchParams.get("path"));
        if (!parsed.success) return imageResponse("Imagem inválida.", 400);
        const path = parsed.data;

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const [products, gallery, catalogs, hero] = await Promise.all([
            supabaseAdmin.from("products").select("id").eq("image_url", path).eq("active", true).limit(1),
            supabaseAdmin.from("gallery_images").select("id").eq("image_url", path).limit(1),
            supabaseAdmin.from("catalogs").select("id").eq("image_url", path).limit(1),
            supabaseAdmin.from("hero_slides").select("id").eq("image_url", path).eq("active", true).limit(1),
          ]);
          if ([products, gallery, catalogs, hero].some((result) => result.error)) {
            return imageResponse("Imagem indisponível.", 500);
          }
          const published = [products, gallery, catalogs, hero].some((result) => (result.data?.length ?? 0) > 0);
          if (!published) return imageResponse("Imagem não encontrada.", 404);

          const { data: file, error } = await supabaseAdmin.storage.from("product-images").download(path);
          if (error || !file) return imageResponse("Imagem não encontrada.", 404);
          if (!file.type.startsWith("image/")) return imageResponse("Arquivo inválido.", 415);
          return imageResponse(file, 200, file.type);
        } catch {
          return imageResponse("Imagem indisponível.", 500);
        }
      },
    },
  },
});
