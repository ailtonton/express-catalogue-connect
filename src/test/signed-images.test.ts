import { beforeEach, describe, expect, it, vi } from "vitest";
import { trySignImageUrls } from "@/lib/signed-images";

const { createSignedUrls } = vi.hoisted(() => ({ createSignedUrls: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { storage: { from: () => ({ createSignedUrls }) } },
}));

describe("temporary image links", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("signs public bucket images with the visitor publishable client", async () => {
    createSignedUrls.mockResolvedValue({
      data: [{ path: "products/spatula.png", signedUrl: "https://images.example/signed" }],
      error: null,
    });
    await expect(trySignImageUrls(["products/spatula.png"])).resolves.toEqual({
      "products/spatula.png": "https://images.example/signed",
    });
    expect(createSignedUrls).toHaveBeenCalledWith(["products/spatula.png"], 86400);
  });

  it("keeps catalogue data available when image signing fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    createSignedUrls.mockResolvedValue({ data: null, error: new Error("not allowed") });
    await expect(trySignImageUrls(["products/spatula.png"])).resolves.toEqual({});
  });

  it("keeps bundled images local without calling storage", async () => {
    await expect(trySignImageUrls(["/images/hero-ppf.png"])).resolves.toEqual({
      "/images/hero-ppf.png": "/images/hero-ppf.png",
    });
    expect(createSignedUrls).not.toHaveBeenCalled();
  });

  it("does not call storage when there are no images", async () => {
    await expect(trySignImageUrls([])).resolves.toEqual({});
    expect(createSignedUrls).not.toHaveBeenCalled();
  });
});
