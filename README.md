# CJJF Las Vegas — Complete Site (v3 · final)

All 11 pages, built to spec with your professional photos fully integrated. Open `index.html` in any browser — no build step required.

## Pages

```
cjjf-v3/
├── index.html                   Homepage (hero + 6 program cards + coach + gallery)
├── about.html                   About + Coach Caveirinha story
├── adult-jiu-jitsu.html         Adults 16+ program page
├── womens-jiu-jitsu.html        Women's BJJ program page
├── teens-jiu-jitsu.html         Teens 10+ program page
├── kids-jiu-jitsu.html          Kids 6–9 program page
├── little-kids-jiu-jitsu.html   Little Warriors 4–5 program page
├── schedule.html                Full weekly class schedule
├── gallery.html                 Filterable gallery with lightbox
├── faq.html                     20 questions, 5 categories, FAQ schema
├── contact.html                 Contact + free-class form + map
├── css/styles.css               Complete design system (~2,300 lines)
├── js/app.js                    GSAP animations + fallbacks
└── images/                      14 high-quality professional photos
```

## What's in this build

**Your professional photos are now the primary visuals.** All 14 uploaded images are in `images/` with semantic filenames, optimized to ~200 KB web JPGs. The site now leads with:

- `hero-women-rolling.jpg` — Women laughing during rolls (women's hero, homepage gallery, contact)
- `nogi-adults-wide.webp` — Wide no-gi action (homepage hero, about page, gallery)
- `coach-aldo.webp` — Coach Aldo portrait (homepage coach section, about page, gallery)
- `coach-hawaii-award.webp` — Aldo with Hawaii's Best 2022 award (about page)
- `kids-gi-backs.jpg` — Kids with CJJF Caveirinha patches (kids hero, gallery)
- `kids-patches.jpg` — Line of kids with instructor (little warriors hero)
- `kids-coach-teaching.jpg` — Coach + smiling boy (kids intro, gallery)
- `kids-piggyback.jpg`, `kids-pushups.jpg`, `kids-instructor-kids.jpg` — kids action
- `teens-breakfall.jpg` — Coach throwing teen (teens hero, homepage gallery)
- `adults-nogi-throw.jpg`, `adults-gi-rolling.jpg` — Adult training action
- `fitness-conditioning.jpg` — Adults conditioning (schedule hero)

Drive images remain as backup for gallery variety (22 total gallery items, ~15 local + 7 Drive fill).

**Design system.** Archivo Black display + Fraunces italic accents + Inter body + JetBrains Mono labels; near-black `#0A0A0A` base + signature red `#E63946`. Numbered 01–06 program grid, big outlined watermarks, pinned horizontal pillars on homepage, asymmetric gallery, red CTA strips.

**Motion.** GSAP + ScrollTrigger. Hero split-text entrance, Ken Burns pan, scroll-linked parallax on hero + coach + gallery, pinned horizontal pillars on homepage, cascade reveals across all sections, counter animations on stats. `prefers-reduced-motion` respected, IntersectionObserver fallback, noscript unhide.

**SEO.** Every page: unique title + description (location + program + coach-brand), canonical, geo meta, OG, Twitter card, two JSON-LD blocks (primary page-type schema + BreadcrumbList). Single H1, clean hierarchy. FAQPage schema on FAQ page for rich results.

**Mobile nav.** Full-screen overlay with proper typography (Archivo Black 1.35rem), working dropdown for Programs, active-page red highlight, dedicated red CTA button at the bottom.

## Academy info (from your Drive flyer)

- **5195 Camino Al Norte, Suite 200, North Las Vegas, NV 89031**
- **(702) 720-4735** · info@cjjflv.com
- Women's BJJ confirmed: **Saturdays, 10:30 AM**

## Still needs your input before launch

1. **Booking calendar embed** — slot in `contact.html` marked with `<!-- BOOKING CALENDAR EMBED HERE -->`.
2. **Form backend** — contact form `onsubmit` is an alert placeholder; wire to Formspree/Netlify Forms/HubSpot/whatever you use.
3. **Schedule verification** — only the Saturday 10:30 Women's class is confirmed from your flyer; other times are reasonable placeholders to replace.
4. **Social links** — footer points to `instagram.com/cjjflv`, `facebook.com/cjjflv`, `youtube.com/@cjjflv`. Confirm or update.

## Hosting

Any static host: Netlify, Vercel, Cloudflare Pages, GitHub Pages, S3+CloudFront. Drop the whole folder in, point the domain at it, you're live. Total site size: ~3.6 MB including all 14 high-res images.
