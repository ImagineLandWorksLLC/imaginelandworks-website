import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import { SITE_URL } from "@utils/schema";

/** Size every share image is cropped to (what Facebook, iMessage and others expect). */
export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

/** Real sizes by URL, so SEO.astro never claims 1200x630 for a smaller photo. */
const sizes = new Map<string, { width: number; height: number }>();
export const shareImageSize = (url: string) => sizes.get(url);

/** Crop a photo to the share size and return its absolute URL. JPEG, because some apps still skip WebP. */
export async function shareImageUrl(src: ImageMetadata): Promise<string> {
  // Photos are never enlarged: a smaller one keeps the same shape at the size it has.
  const scale = Math.min(1, src.width / SHARE_WIDTH, src.height / SHARE_HEIGHT);
  const width = Math.floor(SHARE_WIDTH * scale);
  const height = Math.floor(SHARE_HEIGHT * scale);
  const image = await getImage({
    src,
    width,
    height,
    fit: "cover",
    format: "jpg",
    quality: 80,
  });
  const url = new URL(image.src, SITE_URL).href;
  sizes.set(url, { width, height });
  return url;
}
