const PUBLIC_IMAGE_SERVICE = "https://express-catalogue-connect.lovable.app";

/** Use the same server locally and the published Cloud image service on external hosting. */
export function publicImageUrl(path: string, hostname = ""): string {
  const external = hostname !== "" && hostname !== "localhost" && !hostname.endsWith(".lovable.app");
  const base = external ? PUBLIC_IMAGE_SERVICE : "";
  return `${base}/api/public/image?path=${encodeURIComponent(path)}`;
}

/**
 * Only the server can read the private bucket. It publishes an image only when
 * its path belongs to an active product/slide or a public catalogue/gallery row.
 */
export async function trySignImageUrls(paths: string[]): Promise<Record<string, string>> {
  const hostname = typeof window === "undefined" ? "" : window.location.hostname;
  const urls: Record<string, string> = {};
  for (const path of new Set(paths)) {
    if (!path || path.includes("..")) continue;
    urls[path] = path.startsWith("/") ? path : publicImageUrl(path, hostname);
  }
  return urls;
}
