// A photo is either a file uploaded in the CMS ("/photos/name.jpg", kept in src/assets/photos) or an allowed web address.
import type { ImageMetadata } from 'astro';
import { inferRemoteSize } from 'astro:assets';
import { join } from 'node:path';
import sharp from 'sharp';

const uploads = import.meta.glob<{ default: ImageMetadata }>('/src/assets/photos/**/*.{jpg,jpeg,png,webp,avif}');
const sizes = new Map<string, ReturnType<typeof inferRemoteSize>>();

export async function resolvePhoto(src: string): Promise<{ src: ImageMetadata } | { src: string; width: number; height: number }> {
  if (/^https:/.test(src)) {
    if (!sizes.has(src)) sizes.set(src, inferRemoteSize(src));
    const { width, height } = await sizes.get(src)!;
    return { src, width, height };
  }
  const file = uploads[`/src/assets${src}`];
  if (!file) throw new Error(`Photo "${src}" was not found in src/assets/photos.`);
  return { src: (await file()).default };
}

/** The same Unsplash photo at another width, prepared by Unsplash. */
export const unsplash = (src: string, width: number) => {
  const url = new URL(src);
  url.searchParams.delete('fm');
  url.searchParams.set('auto', 'format');
  url.searchParams.set('w', String(width));
  url.searchParams.set('q', '70');
  return url.href;
};

const previews = new Map<string, Promise<string | undefined>>();
/** A tiny blurred version, written straight into the page so a photo is never an empty box while it arrives. */
export function preview(src: string) {
  if (!previews.has(src)) previews.set(src, (async () => {
    try {
      const file = /^https:/.test(src)
        ? Buffer.from(await (await fetch(unsplash(src, 40))).arrayBuffer())
        : join(process.cwd(), 'src/assets', src);
      const tiny = await sharp(file).rotate().resize(20).webp({ quality: 45 }).toBuffer();
      return `url(data:image/webp;base64,${tiny.toString('base64')})`;
    } catch {
      return undefined; // the plain dark background is used instead
    }
  })());
  return previews.get(src)!;
}
