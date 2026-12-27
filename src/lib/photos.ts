// A photo is either a file uploaded in the CMS ("/photos/name.jpg", kept in src/assets/photos) or an allowed web address.
import type { ImageMetadata } from 'astro';
import { inferRemoteSize } from 'astro:assets';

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
