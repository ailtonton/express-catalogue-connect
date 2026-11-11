import { describe, expect, it } from "vitest";
import { ctaTarget } from "@/lib/hero-cta";

describe("hero slide call-to-action", () => {
  it("links the catalogues slide to the catalogues page", () => {
    expect(ctaTarget({ ctaLabel: "Ver catálogos", ctaHref: "/catalogos" })).toEqual({
      kind: "internal",
      href: "/catalogos",
      label: "Ver catálogos",
    });
  });

  it("keeps the default hero buttons when the slide has no destination", () => {
    expect(ctaTarget({ ctaLabel: "Ver catálogos", ctaHref: "   " })).toEqual({ kind: "none" });
  });

  it("opens an outside link in a new tab and labels it Saiba mais when the text is empty", () => {
    expect(ctaTarget({ ctaLabel: "", ctaHref: "https://www.instagram.com/5maxxbyexfak" })).toEqual({
      kind: "external",
      href: "https://www.instagram.com/5maxxbyexfak",
      label: "Saiba mais",
    });
  });

  it("ignores destinations that are neither an internal path nor a web address", () => {
    expect(ctaTarget({ ctaLabel: "Clique", ctaHref: "javascript:alert(1)" })).toEqual({
      kind: "none",
    });
  });
});
