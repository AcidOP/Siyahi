// Loads and checks everything clients can edit. A wrong or missing value stops the build with a clear message.
import { z } from 'astro/zod';
import siteJson from '@/data/site.json';
import homeJson from '@/data/home.json';
import workJson from '@/data/work.json';
import galleryJson from '@/data/gallery.json';
import processJson from '@/data/process.json';
import artistsJson from '@/data/artists.json';
import pricingJson from '@/data/pricing.json';
import faqJson from '@/data/faq.json';

const text = z.string().trim().min(1);
const photo = z.object({
  src: text,
  alt: z.string(),
  focus: z.string().optional(),
});
const card = z.object({ title: text, text, photo });

const load = <T extends z.ZodType>(name: string, schema: T, data: unknown): z.output<T> => {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const problems = result.error.issues.map((i) => `  ${i.path.join(' > ') || 'file'}: ${i.message}`).join('\n');
  throw new Error(`Problem in src/data/${name}.json\n${problems}`);
};

export const site = load('site', z.object({
  demo: z.boolean(),
  name: text,
  title: text,
  description: text,
  whatsapp: z.string().regex(/^\d*$/, 'Digits only, with country code, e.g. 919800000000'),
  phone: text,
  address: text,
  hours: text,
  instagram: z.url(),
}), siteJson);

export const home = load('home', z.object({
  hero: z.object({ line1: text, line2: text, text, photo }),
  statement: text,
  about: z.array(text).min(1),
  aboutLarge: photo,
  aboutSmall: photo,
  piercing: card,
  design: card,
  hygiene: z.array(text).min(1),
  healing: z.array(z.object({ when: text, what: text })).min(1),
  visitPhoto: photo,
}), homeJson);

export const pricing = load('pricing', z.object({
  setupFee: z.number().nonnegative(),
  styles: z.array(z.object({ key: text, name: text, rate: z.number().positive() })).min(1),
  placements: z.array(text).min(1),
}), pricingJson);

export const work = load('work', z.array(z.object({ title: text, text, style: text, large: photo, small: photo })), workJson);
export const gallery = load('gallery', z.array(z.object({ title: text, photo })), galleryJson);
export const process = load('process', z.array(card).min(1), processJson);
export const artists = load('artists', z.array(z.object({ name: text, speciality: text, photo })), artistsJson);
export const faq = load('faq', z.array(z.object({ question: text, answer: text })), faqJson);

export type PhotoData = z.output<typeof photo>;
