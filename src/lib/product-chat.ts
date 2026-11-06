import { z } from "zod";

export const chatRequestSchema = z
  .object({
    messages: z
      .array(
        z.object({
          id: z.string().min(1).max(200),
          role: z.enum(["user", "assistant"]),
          parts: z
            .array(
              z.discriminatedUnion("type", [
                z.object({ type: z.literal("text"), text: z.string().max(12000) }),
                z.object({ type: z.literal("step-start") }),
              ]),
            )
            .min(1)
            .max(20)
            .transform((parts) =>
              parts.filter((part): part is { type: "text"; text: string } => part.type === "text"),
            )
            .refine((parts) => parts.length > 0),
        }),
      )
      .min(1)
      .max(100),
  })
  .refine(({ messages }) => messages.at(-1)?.role === "user", "Envie uma pergunta.");

export type ChatProduct = {
  id: string;
  name: string;
  category_label: string;
  tagline: string;
  hardness: string;
  material: string;
  buffer_type: string;
  description: string;
  surfaces: string[];
  features: string[];
  usages: string[];
};

export function productKnowledge(products: ChatProduct[]) {
  return products.map((p) => ({ ...p, link: `/produtos?produto=${encodeURIComponent(p.id)}` }));
}
