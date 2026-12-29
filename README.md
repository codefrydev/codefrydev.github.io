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
scripts/       Build scripts for CSS, JS, blog covers, images and the suggestions on /shorts/
static/        Static assets and JS sources (bundled to static/js/*.min.js)
```

- Edit CSS in `assets/css/` and JS in `static/js/*.js` (not `*.min.js`), then run `npm run build`.
- Pushes to `main` deploy automatically via [`.github/workflows/hugo.yaml`](.github/workflows/hugo.yaml).

## Writing a blog post

Every post has a **topic** (what it's about) and a **kind** (how it's told). Readers can filter by both.

| Kind | Good for | Seen in |
| --- | --- | --- |
| `explained` | The story behind something in the news | How to catch a rocket |
| `list` | A top 10 with a rule you can count | Top 10 robots |
| `calculator` | A question with a different answer for everyone | 2027 leave planner |
| `quiz` | Something people think they know | Real or scam? |
| `tutorial` | One job, start to finish | How to redact a PDF |
| `engineering` | Something we tested ourselves | 2048 strategy |
| `devlog` | Who made a thing, and why | Who made 2048? |

Before writing about something in the news, find the one part only we would have: a thing to try, a number we worked out, a drawing. Google lists summaries that add nothing as a warning sign, and AdSense doesn't allow ads on them.

1. Start from the template for the kind, for example `hugo new content --kind quiz blog/<slug>/index.md`. New posts are drafts until you set `draft: false`; `hugo server -D` shows them. The templates read:

   | Field | What it does |
   | --- | --- |
   | `postType` | The kind of post. Kinds are listed in `data/blog_kinds.yaml` |
   | `topic`, `part` | Groups the post. Topics are listed in `data/blog_topics.yaml` |
   | `takeaways` | "The short version" box |
   | `sources` | The numbered list of links at the end |
   | `interactive` | The small label on the cover, such as "Brick calculator" |
   | `next` | Slugs to suggest under "Keep reading" |
   | `lead: true` | The big story on `/blog/`. The newest one wins |
   | `pick: 1` | "Good places to start", and the first four are on the homepage |
   | `relatedProjects` | Links the post and a product page to each other |

2. Add something to try. Each shortcode in `layouts/shortcodes/` starts with a usage note: `quiz`, `demo`, `board`, `bars`, `curve`, `stats`, `timeline`, `photo`, `screens`, `note`, `diagram`. A `quiz` needs no code. A demo made for one post goes in `static/js/posts/<name>.js`, with styles in `static/css/posts/<name>.css`, and is used with `demo kind="<name>"`. Only that post loads it. Run `npm run build:js` after changing it.
3. Draw a cover in `scripts/build-blog-covers.mjs` and run `npm run build:covers -- <slug>`. Without one the post uses the default cover. Restart `hugo server` afterwards.

Product pages are in `content/projects/`. The `facts` list fills the "At a glance" panel, and `article` names the post whose cover the page borrows. A product without a post can have its own: `static/images/projects/<slug>/cover.webp` (640 by 360) for its card, and `og_image` for the link preview.

The leave planner reads its dates from `data/holidays_2027.json`, and the robots in the top 10 come from `data/robots.json`. The ticket calculator reads its films and ticket prices from `data/box_office.json`. The average price for 2026 comes out in February 2027: add it there, then update the figures in the article.

After each deploy, blog posts from the last three days are sent to Bing and other search engines through [IndexNow](https://www.indexnow.org/). Its key is the name and the content of a file in `static/`, and is repeated in the workflow. If the search engines ever answer 403, make a new key: a refused one stays refused.

### In Hindi

A Hindi post goes in `content-hi/blog/<slug>/index.md`, with the slug of the English post. That is what pairs the two for search engines. Give its headings the English ids, as in `## शीर्षक {#english-id}`.

| Words | Where they are |
| --- | --- |
| In the templates | `blog_...` entries in `i18n/hi.yaml` |
| In the scripts | `js_...` entries in the same file. The English ones are built in, so run `npm run build:js` after changing them in `i18n/en.yaml` |
| Topics and kinds | `data/hi/blog_topics.yaml` and `data/hi/blog_kinds.yaml` |
| Holidays in the leave planner | `data/hi/holidays_2027.yaml`. The build warns about a missing name |

`npm run build:covers -- <slug>` also makes the link preview with the Hindi title. `/hi/blog/` shows plain cards until it has six posts, then the full front page. Quizzes and the leave planner work in Hindi. The older demos (`board`, `totp`, `bricks` and so on) still have English words in their scripts.

## Writing a short

A short is one fact from an article, in 30 to 55 words, on a screen of its own. `/shorts/` shows them one to a swipe. Each also has a page for sharing, which opens on that short and carries on with others.

```bash
hugo new content shorts/<slug>.md
```

| Field | What it does |
| --- | --- |
| `article` | The folder name of the post it comes from. The short borrows its drawing and topic, and links to it. The post's `takeaways` open under "More" |
| `figure` | Optional. The number that proves the point, set as big as the screen allows. The title has to start with it: `410` and `410 bricks for a 10 by 10 foot wall` |
| `more` | The words on the button, up to 19 characters, such as "Move the fog slider". Without it: "Read the full story" |
| `about` | Its subject in two to four words, for lines such as "because you read about *rocket landings*" |
| `feel` | `useful`, `surprising` or `playful` |
| `level` | 1 for anyone, 2 for people with some interest, 3 if it's technical |
| `place` | Optional. Country codes, if it only matters there: `[IN]` |
| `photo` | A photo to use instead of the drawing. The template lists what it needs |

Write it so that it makes sense without the article, and take the numbers from the article. Don't retell other people's news: AdSense doesn't allow ads on that. The build stops if something is missing or too long. When an article's numbers change, change its shorts too: `grep -rl "<slug>" content/shorts`.

**The picture sets the colours.** `npm run build:covers -- <article>` draws the article's cover again as a poster, into `static/images/shorts/`, and writes its colours to `data/shorts_art.json`. The colours and the crop are in the `posters` list in `scripts/build-blog-covers.mjs`. An article that isn't on that list gets its cover as it is.

**What comes next is worked out for each reader,** in their own browser. Every short is a score that the reader never typed in: skipped is near 0, read to the end about 0.57, opened or saved close to 1. `static/js/suggest.js` spreads those scores to the unread ones by how alike they are (Gaussian process regression) and picks the best, with some points off for being like the last few. "Why this one?" on each short shows the sums. The likeness comes from `scripts/build-shorts-model.mjs`, which compares the text and the fields above, and runs as part of `npm run build`.

| Command | What it does |
| --- | --- |
| `npm run build:model -- --explain` | Prints the nearest neighbours of every short. Look here first if a suggestion seems odd |
| `npm run simulate` | Tries the suggestions on made-up readers, next to a fixed order, chance and a perfect learner |
| `npm run simulate -- --tune` | The same, with other values for each number in `TUNING` |

What a reader does is forgotten when they close the tab, unless they switch on "Remember for next time". Saved shorts stay in their browser. Neither is sent anywhere, but readers who accept cookies are counted in Google Analytics: `short_view`, `short_save` and `share`.

Single shorts are kept out of search results and the sitemap, because a page with 50 words on it looks thin. `/shorts/` itself is in both.

## The Shorts label on the homepage

The red label with five posters leads to [shorts.codefrydev.in](https://shorts.codefrydev.in), a site of its own (repository `PrashantUnity/CFDPoster`). It isn't the `/shorts/` section of this site. To show other posters, change the list in `data/shorts_posters.yaml` and run `npm run build:posters`, which draws them with that site's own preview page. The words are `shorts` in the four `homepage.yaml` files, and the layout is `layouts/partials/home/shorts.html`. If a post in the list is deleted there, its link says "Gone", so replace it here too.

## The Cinema marquee on the homepage

The midnight-and-gold marquee between Creative & Assets and Tools & Utilities leads to [film.codefrydev.in](https://film.codefrydev.in/), a standalone site descended from the five stick-figure films in `static/js/film/` (the homepage `Beta` crew easter egg). To swap the five featured halls, edit `data/cinema_films.yaml` and update the matching 640 × 360 stills in `static/images/cinema-stills/`. The words are `cinema` in the four `homepage.yaml` files, and the layout is `layouts/partials/home/cinema.html`.

## Adding to the history page

Put the new entry at the top of `data/history.yaml`, and its translation at the top of the same file in `data/hi`, `data/ja` and `data/fr`. The timeline, the counts, the filters and the "busiest month" flag follow from it.

```yaml
  - date: "20 December 2026"
    title: "House"
    description: "One or two short sentences on what it does."
    link: "/House/"
```

The icon and the filter come from the tool lists (`home.yaml`, `games.yaml` and so on), matched by the link. For something that isn't in a list, add `type` (`tools`, `creative`, `games` or `site`), and `icon` (an image) or `glyph` (a name from the "fill" set in `scripts/build-icon-sprite.mjs`). With neither, it counts as a change to the site and gets a rocket.

The page ends with our first website, from before the first entry (`layouts/partials/home/history-before.html`). It isn't an entry, so it is in no count. Its clock ran out on 31 December 2023 and still runs, here as well as [there](https://codefrydev.bss.design/soon.html). The words are the `history_before` entries in `i18n/`.

A month with one launch, or none, shows the cartoon developer. The scenes are drawn in `layouts/partials/home/history-scene.html` and handed out in order, so nobody has to pick one. To add another, draw it there, add its name to the `$none` or `$single` list in `history-page.html`, and write its caption as `history_scene_<name>` in the four `i18n` files.

## Ads

Ads load only on blog pages, English and Hindi, and on shorts, and only in a production build. Paste the slot IDs from AdSense into `[params.ads.slots]` in `hugo.toml`. An empty slot shows nothing on the live site, and a dashed outline on `hugo server`.

Before ads go on a new section, or on a blog in another language, do these in order:

1. Name it in the privacy policy's lists of pages with ads (`general.md`, `cookies.md`, `_index.md` and `subprocessors.md` in the `tncprivacy` repository), and in the cookie banner (`cookie_message` in `i18n/`) if it isn't part of the blog.
2. In AdSense, add its address to the pages that Auto ads skip, as "All pages under this section". The script alone lets Auto ads in.
3. Only then let it load ads. Until a blog in another language is ready, switch them off there with `[languages.<code>.params.ads]` and `enabled = false` in `hugo.toml`.

Shorts have two positions of their own: `shorts-top`, above the first one, and `shorts`, above every fifth one after that and at the end. An ad belongs to its screen, never to a short, so nothing the suggestions do can load it again. Without either ID, the AdSense script stays off `/shorts/`.

## License

Content and branding © CodeFryDev.
