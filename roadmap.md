# Vettly roadmap

## Home banner update (Dec 16)
- [ ] Clean the supplied banner image and add its saved image pointer.
- [ ] Add the banner with the existing headline, subtitle, and Browse all products button.
- [ ] Verify the home banner on desktop and phone without changing the product feed.

## Big update (uploaded brief, Nov 9)
- [x] Database: categories, banners, settings tables; product category + ASIN columns; unique episode
- [x] Shared shell: announcement bar, header (menu / logo / My list heart), drawer, search pill, Shop from pill, mobile bottom bar, footer with How it works
- [x] Home: banner carousel, Shop by category circles, single-column reel feed (6 at a time, skeleton, end message)
- [x] Browse: Photos | Reels switch, category chips, search incl. category, sort, infinite scroll (12 / 6), lazy reels
- [x] Product page /ep/:episode with share + More picks, 404 for unknown/hidden
- [x] Country in URL (?country=), notes under every button
- [x] My list (browser only), /list with shared links and Amazon cart button
- [x] About + Contact pages
- [x] Admin: Categories, Banners, Settings sections; product form category dropdowns, ASINs, validation
- [x] Motion: marquee, slides, fade-up, ring pulse, shimmer, reduced motion
- [x] Tests for search, country, cart link, ASIN extraction

- [x] Set Instagram profile to https://www.instagram.com/vettly.store/

## Verification
- [x] Public search → country change → save → My list → product page → unknown-episode 404
- [x] Desktop and phone menu/layout checks; no horizontal overflow at 375px
- [x] Home appended all 17 published reels and displayed the end message
- [x] Signed-in admin: Settings, banner save/read-back/delete, product ASIN autofill
- [x] 93 unit/routing tests passed; latest build OK
- [x] Instagram follow URL saved and read back

## Deployment note
Changes are in this project's preview. Deployment to vettly-one.vercel.app is outside this project's available publishing destination.
