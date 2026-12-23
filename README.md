# CodeFryDev

## Prerequisites

- [Hugo Extended](https://gohugo.io/installation/) (0.160+)
- [Node.js](https://nodejs.org/) 18+ and npm

## Development

```bash
npm install   # first time only
npm run dev   # builds CSS/JS bundles and starts Hugo dev server (http://localhost:1313/)
```

Production build:

```bash
npm run build && hugo --minify
```

Output is written to `public/`.

## Structure

```text
content/       Markdown pages and front matter
data/          YAML/JSON data files
layouts/       Hugo templates and partials
assets/css/    Tailwind and theme CSS sources (bundled to static/css/site.min.css)
scripts/       Build scripts for CSS, JS, blog covers and images
static/        Static assets and JS sources (bundled to static/js/*.min.js)
```

- Edit CSS in `assets/css/` and JS in `static/js/*.js` (not `*.min.js`), then run `npm run build`.
- Pushes to `main` deploy automatically via [`.github/workflows/hugo.yaml`](.github/workflows/hugo.yaml).

## Writing a blog post

1. Create `content/blog/<slug>/index.md` and copy the front matter from a recent post. The templates read:

   | Field | What it does |
   | --- | --- |
   | `topic`, `part` | Groups the post. Topics are listed in `data/blog_topics.yaml` |
   | `takeaways` | "The short version" box |
   | `sources` | The numbered list of links at the end |
   | `interactive` | The small label on the cover, such as "Brick calculator" |
   | `next` | Slugs to suggest under "Keep reading" |
   | `lead: true`, `pick: 1` | Puts the post at the top of `/blog/` and on the homepage |
   | `relatedProjects` | Links the post and a product page to each other |

2. Add something to try. Each shortcode in `layouts/shortcodes/` starts with a usage note: `demo`, `board`, `bars`, `stats`, `screens`, `note`, `diagram`.
3. Draw a cover in `scripts/build-blog-covers.mjs` and run `npm run build:covers -- <slug>`. Without one the post uses the default cover. Restart `hugo server` afterwards.

Product pages are in `content/projects/`. The `facts` list fills the "At a glance" panel, and `article` names the post whose cover the page borrows.

## Ads

Ads load only on blog pages and only in a production build. Paste the slot IDs from AdSense into `[params.ads.slots]` in `hugo.toml`. An empty slot shows nothing on the live site, and a dashed outline on `hugo server`.

## License

Content and branding © CodeFryDev.
