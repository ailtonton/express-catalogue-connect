import { describe, expect, it } from "vitest";
import { publicImageUrl, trySignImageUrls } from "@/lib/signed-images";

describe("public image delivery", () => {
  it("uses the local server on the Lovable preview", () => {
    expect(publicImageUrl("products/spatula.png", "localhost")).toBe(
      "/api/public/image?path=products%2Fspatula.png",
    );
  });

  it("uses the published Cloud image service on external hosting", () => {
    expect(publicImageUrl("products/spatula.png", "5maxx.pulodigital.com.br")).toBe(
      "https://express-catalogue-connect.lovable.app/api/public/image?path=products%2Fspatula.png",
    );
  });

  it("maps bucket images and keeps bundled images local", async () => {
    await expect(trySignImageUrls(["products/spatula.png", "/images/hero-ppf.png"])).resolves.toEqual({
      "products/spatula.png": "/api/public/image?path=products%2Fspatula.png",
      "/images/hero-ppf.png": "/images/hero-ppf.png",
    });
  });

  it("rejects path traversal and accepts an empty list", async () => {
    await expect(trySignImageUrls(["../private.png"])).resolves.toEqual({});
    await expect(trySignImageUrls([])).resolves.toEqual({});
  });
});
