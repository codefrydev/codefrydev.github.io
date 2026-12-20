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
static/        Static assets and JS sources (bundled to static/js/*.min.js)
```

- Edit CSS in `assets/css/` and JS in `static/js/*.js` (not `*.min.js`), then run `npm run build`.
- Pushes to `main` deploy automatically via [`.github/workflows/hugo.yaml`](.github/workflows/hugo.yaml).

## License

Content and branding © CodeFryDev.
