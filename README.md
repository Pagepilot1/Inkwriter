# Inkwriters, Book Marketing & Author Growth Agency

A premium, conversion-focused marketing website for **Inkwriters**, built as a
static HTML/CSS/JS site (no build step, no framework, no runtime dependencies).

The site positions Inkwriters as a strategic growth partner for authors and
independent publishers, combining reader research, market intelligence,
reverse engineering, creative strategy and conversion optimization.

---

## Project structure

```
inkwriters/
├── index.html                  Homepage
├── services.html               Seven services + Reverse Engineering Preview
├── process.html                7-stage process + Reader Journey visualization
├── for-authors.html            Author audience paths
├── case-studies.html           Case-study framework + labeled demos
├── insights.html               Content hub
├── insights/                   Three full sample articles (article template)
│   ├── why-readers-buy.html
│   ├── book-positioning-guide.html
│   └── reverse-engineer-your-market.html
├── contact.html                Book Growth Assessment + enquiry form
├── 404.html                    Not-found page
├── css/styles.css              Design system
├── js/config.js                ★ Centralized configuration
├── js/main.js                  Header/footer rendering + all interactions
├── assets/                     Logo files
│   ├── logomark.svg            The nib mark (tinted via currentColor)
│   ├── logo.svg                Full lockup, light backgrounds
│   └── logo-dark.svg           Full lockup, dark backgrounds
├── favicon.svg                 Brand favicon (nib)
├── robots.txt
├── sitemap.xml
└── README.md
```

---

## Logo

The brand mark is a fountain-pen nib with a gold "ink" breather hole.

- `assets/logomark.svg` is the reusable mark; it uses `currentColor` for the nib
  body so it can be tinted anywhere. The header renders it in ink and the
  footer in gold, inline via `js/main.js` (`LOGOMARK_SVG`).
- `assets/logo.svg` and `assets/logo-dark.svg` are horizontal lockups (nib +
  "Inkwriters" wordmark) for light and dark backgrounds respectively, for use
  in documents, social profiles and other brand materials.
- `favicon.svg` is the nib on an ink rounded square.

To change the mark, edit `LOGOMARK_SVG` in `js/main.js` and the three SVG files
so they stay in sync.

---

## Running the site

No build step is required. Open `index.html` directly in a browser, or serve the
folder locally:

```bash
# Python
python -m http.server 8080
# or Node
npx serve .
```

Then visit `http://localhost:8080/`.

> **Note:** the header and footer are rendered by `js/main.js` from
> `js/config.js`. If you open the raw files via `file://`, some browsers may
> block local JavaScript; use a local server for the intended experience.

---

## ★ Updating brand information (centralized)

Everything brand-related lives in **`js/config.js`**, edit that single file and
the changes propagate across every page:

| What to change       | Where in `js/config.js`                       |
| -------------------- | --------------------------------------------- |
| Brand name / wordmark | `brand.name`, `brand.wordmark`               |
| Tagline / descriptor | `brand.tagline`, `brand.descriptor`            |
| Contact email / phone | `contact.email`, `contact.phone` (phone is empty by default) |
| Availability note    | `contact.availability`                         |
| Location             | `contact.location`                             |
| Navigation (dropdowns)| `nav` (array of `{ label, items: [{ label, url }] }`) |
| Primary header CTA   | `primaryCta`                                   |
| Footer links         | `footer.explore`, `footer.services`            |
| Trust line           | `trustLine`                                    |
| Platforms            | `platforms` (array of platform names)          |
| Stats                | `stats` (array of `{ value, label }`)          |
| Founder / leader     | `founder` (name, title, quote, photo; name/photo empty by default) |
| Meta defaults        | `meta.*`                                       |
| Reused CTAs          | `ctas.*`                                       |
| Scam-alert notice    | `scamNotice` (set `enabled: false` to hide)    |
| Testimonials         | `testimonials` (array of `{ quote, name, role }`) |

Social media icons have been removed from the site by design. To add them
back, re-add a `social` array to `js/config.js` and an `ICONS` map plus the
footer rendering block to `js/main.js`.

### Testimonials
The testimonials on the homepage are rendered from `config.js` → `testimonials`.
They are real client reviews carried over from the publishing record; edit the
array to add, remove or reorder quotes.

### Updating page titles & meta
Each HTML file has its own `<title>` and meta description in `<head>`. Change
them per page as needed.

---

## Interactive features

1. **Book Growth Assessment** (`contact.html`), a guided multi-step assessment
   (publication status, genre, audience, channels, challenge, objective) that
   shows a directional summary and recommended next area. Not a scientific score.
2. **Reverse Engineering Preview** (`services.html#reverse-engineering`), an
   interactive tabbed walkthrough of the 7-step method with explicitly
   illustrative data.
3. **Reader Journey visualization** (`process.html`), clickable
   Discovery → Interest → Consideration → Purchase → Reader relationship →
   Repeat purchase, with Inkwriters' role at each stage.
4. **Lead capture**, both the guided assessment and the enquiry form validate
   inputs and show success states. See "Integrations" below for wiring a backend.

---

## Integrations (require external setup)

The forms currently validate and show a success state **client-side only** ,
submissions are **not** stored or sent anywhere (nothing is pretended to be
saved).

To connect a real backend/CRM:

1. Open `js/main.js`, find `initForms()`, and locate the success-state block
   (the comment: `// Success state (integration-ready: hook your endpoint here)`).
2. Replace the placeholder with a `fetch()` POST to your endpoint (e.g. a
   serverless function, Formspree, HubSpot, or your CRM's forms API).
3. Handle errors by showing a failure message instead of the success state.

The same applies to the guided assessment's final results screen if you want to
capture those answers, currently they are shown to the visitor only.

No API keys or credentials are included or required to run the site.

---

## SEO & discoverability

- Unique `<title>` and meta descriptions per page
- Semantic heading structure, canonical tags, Open Graph + Twitter cards
- `robots.txt` and `sitemap.xml` (update the domain in `sitemap.xml` when you
  deploy, it currently uses `https://inkwriters.co/`)
- JSON-LD structured data (`ProfessionalService`) on the homepage
- Descriptive `alt`-free decorative SVGs (marked `aria-hidden`) and real link text

---

## Design system

- **Palette:** deep ink navy `#0d1626`, warm ivory `#fbf7ef`, bronze/gold
  `#cfa966`, neutral slate.
- **Type:** Fraunces (serif display), Instrument Sans (body/UI),
  IBM Plex Mono (labels/data).
- **Principles:** editorial grid, hairline rules, indexed sections, layered CSS
  book mockups, no gradients or stock photos, no fabricated performance statistics.

All visual tokens live at the top of `css/styles.css` under `:root`.

---

## Known limitations / notes

- The canonical domain (`inkwriters.co`) is a placeholder, confirm it in each
  page's `<head>`, `robots.txt` and `sitemap.xml` before launch. The contact
  email is set to `info@inkwriters.co`.
- The scam-alert banner shows on first visit and can be dismissed per browser;
  it is stored in `localStorage`. Edit its copy in `js/config.js` → `scamNotice`.
- Case studies are intentionally **hypothetical demonstrations**, clearly
  labeled, until real client work is available. No performance statistics are
  fabricated.
- The Google Fonts load from the network; if you need full offline/self-hosted
  operation, download and self-host the three font families.
- The header/footer are injected via JavaScript for maintainability. If
  no-JavaScript SEO is a hard requirement, replace the injection with a static
  include or build step.

---

## Tests performed

- All internal links and anchors resolve (7 pages + 3 articles + anchors).
- Header/footer render correctly from `js/config.js` on every page.
- Mobile navigation toggle, FAQ accordion, journey selector, reverse-engineering
  preview, guided assessment and form validation all function.
- Responsive layouts verified across mobile / tablet / desktop breakpoints.
- No console errors; decorative SVGs are hidden from screen readers; focus
  states and keyboard navigation are in place.
