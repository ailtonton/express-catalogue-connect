import { beforeEach, describe, expect, it, vi } from "vitest";
import { signImageUrls } from "@/lib/storage.functions";
import { trySignImageUrls } from "@/lib/signed-images";

vi.mock("@/lib/storage.functions", () => ({ signImageUrls: vi.fn() }));

const mockedSignImageUrls = vi.mocked(signImageUrls);

describe("temporary image links", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns signed links when the server is configured", async () => {
    mockedSignImageUrls.mockResolvedValue({ "products/spatula.png": "https://images.example/signed" });
    await expect(trySignImageUrls(["products/spatula.png"])).resolves.toEqual({
      "products/spatula.png": "https://images.example/signed",
    });
  });

  it("keeps catalogue data available when image signing fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mockedSignImageUrls.mockRejectedValue(new Error("server secret missing"));
    await expect(trySignImageUrls(["products/spatula.png"])).resolves.toEqual({});
  });

  it("does not call the server when there are no images", async () => {
    await expect(trySignImageUrls([])).resolves.toEqual({});
    expect(mockedSignImageUrls).not.toHaveBeenCalled();
  });
});
