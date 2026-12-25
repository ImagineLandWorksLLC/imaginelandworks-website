import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import { SITE_URL } from "@utils/schema";

/** Size every share image is cropped to (what Facebook, iMessage and others expect). */
export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

/** Crop a photo to the share size and return its absolute URL. JPEG, because some apps still skip WebP. */
export async function shareImageUrl(src: ImageMetadata): Promise<string> {
  const image = await getImage({
    src,
    width: SHARE_WIDTH,
    height: SHARE_HEIGHT,
    fit: "cover",
    format: "jpg",
    quality: 80,
  });
  return new URL(image.src, SITE_URL).href;
}
