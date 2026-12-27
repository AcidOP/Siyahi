# Siyahi Tattoo

A website for a custom tattoo and piercing studio: photo-led design, a price calculator, a sideways gallery and booking through WhatsApp.

This is a demo. The studio name, artists, prices, address and photos are samples.

![Home page on a computer](docs/desktop.jpg)

<img src="docs/phone.jpg" alt="Home page and price calculator on a phone" width="520">

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.23.4 or newer, and [Git](https://git-scm.com). Check your version with `node -v`.

1. Download the project.

   ```
   git clone https://github.com/iRegrettCoding/Siyahi.git
   cd Siyahi
   ```

2. Install what it needs. This is only required the first time.

   ```
   npm install
   ```

3. Start it.

   ```
   npm run dev
   ```

4. Open <http://localhost:4321>. The page updates by itself when you save a file. Press `Ctrl + C` in the terminal to stop.

You need an internet connection, because the sample photos are fetched from Unsplash. The first load and the first build are slower while the photos are prepared.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site while you work on it |
| `npm run check` | Looks for TypeScript errors |
| `npm run build` | Makes the finished site in `dist/` |
| `npm run preview` | Shows the finished site at <http://localhost:4321>. Run `npm run build` first |

To judge speed, use `build` and then `preview`. The `dev` version is always slower.

## Change the content

All of these are in `src/data`.

| File | What is in it |
|---|---|
| `site.json` | Studio name, WhatsApp number, phone, address, hours, demo mode |
| `home.json` | Opening text, about, services, hygiene, aftercare |
| `pricing.json` | Setup fee, price per square inch for each style, placements |
| `work.json` | The main styles |
| `gallery.json` | The sideways gallery |
| `process.json` | The steps from first message to healed skin |
| `artists.json` | Artists |
| `faq.json` | Questions and answers |

If something is missing or wrong, the build stops and names the file and field.

**WhatsApp:** put the number in `site.json` with the country code and digits only, for example `919800000000`. While it is empty, WhatsApp asks the visitor to choose a chat.

**Photos:** put the file in `src/assets/photos` and write its path as `/photos/my-photo.jpg`. Smaller AVIF and WebP versions are made for you. Photo addresses on `images.unsplash.com` also work.

**Still in the code:** some headings, the menu links and the footer line are in `src/components`.

**Colours and fonts:** they are at the top of `src/styles/global.css`. The headline font in `src/assets/fonts` is Playfair cut down to one light style and Latin letters, to keep it small. A heavier weight or another alphabet needs a new cut.

## Put it online with Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages** and create a new application from this GitHub repository.
2. Set the build command to `npm run build` and the deploy command to `npx wrangler deploy`.
3. Deploy. Every push to `main` then updates the site.

The site's name on Cloudflare comes from `name` in `wrangler.jsonc`. You can also deploy from your computer with `npm run build` and then `npx wrangler deploy`.

## Let the client edit it

`.pages.yml` sets the site up for [Pages CMS](https://pagescms.org), a simple editor for the content files. It has not been tried with a live account yet.

1. Sign in at <https://app.pagescms.org> with GitHub and open this repository.
2. Under **Collaborators**, invite the client by email. They do not need a GitHub account.
3. Each time they save, the change goes to GitHub. If Cloudflare is connected, the site updates too.

## Before a real launch

- [ ] Replace the sample name, artists, prices, address and policies
- [ ] Replace the Unsplash photos with the studio's own work
- [ ] Add the WhatsApp number and try a booking
- [ ] Set `demo` to `false` in `site.json`. This lets Google list the site and removes the demo notes

## What it is built with

| Part | Used |
|---|---|
| Framework | [Astro](https://astro.build) 7, static output |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Interactive parts | React: calculator, estimate bar, gallery, booking form |
| Animation | GSAP, CSS scroll timelines, Lenis |
| Client editing | Pages CMS |

```
src/
  components/   Page sections
  islands/      Interactive React parts
  data/         Content
  lib/          Content checks, pricing, shared state
  scripts/      Menu, scrolling and animation
  styles/       Colours, fonts and global styles
  assets/       Photos and fonts
```

## Credits

Sample photos are from [Unsplash](https://unsplash.com/license). Playfair is used under the SIL Open Font License, included in `src/assets/fonts`.

Made by [ShopFluence](https://shopfluence.souradipmaiti6.workers.dev).
