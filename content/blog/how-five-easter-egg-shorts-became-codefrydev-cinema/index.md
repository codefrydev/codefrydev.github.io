---
title: "How five easter-egg shorts became CodeFryDev Cinema"
linkTitle: "From easter egg to Cinema"
seo_title: "How five easter-egg shorts became CodeFryDev Cinema"
date: 2026-12-25T16:00:00Z
draft: false
description: "On 25 December 2026 we hid five stick-figure films behind the Beta button on our homepage. They grew into CodeFryDev Cinema — now eleven films, comic stories and 44 stars."
postType: "devlog"
topic: devlogs
interactive: "Homepage easter egg"
coverAlt: "Five film cards inside a mini browser tab on the left leading by a dashed red arrow to eleven cinema film tickets and a smiling striped popcorn bucket on the right"
takeaways:
  - "CodeFryDev Cinema started as the **five stick-figure films** hidden behind the **Beta** button on our homepage."
  - "The standalone site at **film.codefrydev.in** expands that cast from 5 performers to **44**, across **11 live films**, comic stories and 3 coming soon."
  - "Nothing in the screening room is a pre-rendered video file: every figure and timing cue plays live from a **show number**."
  - "You can still watch the original five tear apart the real DOM cards right on the CodeFryDev homepage."
categories:
  - Stories
  - Projects
tags:
  - Cinema
  - Easter Egg
  - Animation
  - Web Audio
  - CodeFryDev
relatedProjects:
  - cinema
sources:
  - title: "CodeFryDev Cinema"
    url: "https://film.codefrydev.in/"
    note: "All 11 live films, plus /stories/, /live/, /kernel/ and /stars/"
  - title: "Stories on CodeFryDev Cinema"
    url: "https://film.codefrydev.in/stories/"
    note: "Short comic stories featuring Baron Blackout and six new faces"
  - title: "CodeFryDev Cinema Live"
    url: "https://film.codefrydev.in/live/"
    note: "A rotating show every three minutes, synced for everyone watching"
  - title: "Kernel, where the stars talk"
    url: "https://film.codefrydev.in/kernel/"
    note: "In-universe cast social feed, with a new scandal every two days"
  - title: "The stars, in a line"
    url: "https://film.codefrydev.in/stars/"
    note: "All 44 cast members lined up at their relative heights"
next:
  - drawing-a-different-film-every-show-with-seed-numbers
---

If you click the tiny **Beta** button beside the CodeFryDev logo on our homepage, seven characters climb out of the hero picture, take seats along the edges of your screen, and watch a stick-figure film shatter the real tool cards on the page. When the film finishes, everything is put back as if nothing happened.

That was supposed to be a holiday easter egg. Before the day was out, it had outgrown the homepage and become [**CodeFryDev Cinema**](https://film.codefrydev.in/) — eleven films, comic stories, a live TV channel, a cast social network and 44 regulars.

## How it grew

{{< timeline >}}
25 Apr 2026 | A ladybug moves onto the homepage and starts nibbling the title when hungry.
25 Dec 2026, morning | Seven characters climb out of the hero banner (`134cdc8`), followed by the first five stick-figure films (`88133d7`).
25 Dec 2026, mid-morning | Cinema mode darkens the page, procedural Web Audio voices and music go live (`05fd3ed`), and seat belts keep the audience in place (`b145d81`).
25 Dec 2026, afternoon | The same five films open on [film.codefrydev.in](https://film.codefrydev.in/), joined by five new films and 32 more characters.
28 Dec 2026 | *Hi, Hungry* opens as film 11 alongside `/stories/`, six new comics, Baron Blackout, a warm paper-and-ink redesign and a smiling popcorn bucket icon, bringing the cast to 44.
{{< /timeline >}}

## The five originals

The first five halls on `film.codefrydev.in` are the exact stories that still live in `static/js/film/films/` in this repository:

| Hall | Title | What happens | Approximate length |
| --- | --- | --- | --- |
| 1 | **One Line** | A pencil line grows legs, discovers `"Behind every great website: more divs."`, and brings in heroes who cannot stop colliding with the wall. | ~1 min 30 s |
| 2 | **Copy, Paste** | A lonely figure hits Ctrl+C and Ctrl+V until copies spill into the audience seats. | ~1 min 30 s |
| 3 | **Which Way Is Down** | A living-room lever flips gravity, sending the sofa, fish, cat and popcorn to the ceiling. | ~1 min |
| 4 | **Two Holes** | A rooftop chase where jumping into one hole drops you out of the other — including straight into the hall. | ~1 min |
| 5 | **The Title Fight** | Dice pick two fighters, their tricks and the winner, while seven viewers in the front rows hold up scorecards. | ~1 min 15 s |

In the homepage version, the cast stays deliberately small (`static/js/film/cast.js`): **Doodle**, **Cape Guy**, **Night Guy**, **Web Guy** and **Bald Guy**. On `film.codefrydev.in` they are joined by a crocodile (**Mister Snap**), a cat and mouse (**Tabby** and **Click**), a rapping dog (**MC Fetch**), **Chef Al Dente**, **Gran**, **Rex**, and **Pebble**, an angry museum stone.

## What grew around the films

Moving the cinema onto its own address solved a problem the easter egg could never solve nicely: a homepage has to stay fast and uncluttered, so we could not keep piling halls, soundtracks and lore onto the landing page. Once `film.codefrydev.in` existed, three companion rooms grew naturally around the screen:

- **Six new films (Films 6–11):** *Click and Tabby*, *Fetch* (the only film with a generated song whose lyrics change each show), *Five Stars*, *Table Nine*, *Do Not Touch*, and the newest release, *Hi, Hungry* (where Baron Blackout crashes Gran's free-lunch comedy show) — plus three listed as coming soon (*The Bug*, *99%* and *Twelve Eggs*).
- **[Stories](https://film.codefrydev.in/stories/):** short comic stories from the cast, introducing Baron Blackout, six new faces and some very bad dad jokes.
- **[Live](https://film.codefrydev.in/live/):** a continuous channel with a new three-minute programme so everyone who tunes in sees the same broadcast at once.
- **[Kernel](https://film.codefrydev.in/kernel/):** a social feed where the characters comment on each other's films, post questionable apologies and run *The Daily Honk*.
- **[Stars](https://film.codefrydev.in/stars/):** a height chart of all 44 performers, from Click the mouse up to Rex, who cannot clap.

## Why keep both?

Because they do different jobs. The homepage easter egg uses **real DOM elements** — the actual tool cards crack, drop and get punched with SVG holes before snapping back cleanly. That only works when the film happens *on* an ordinary webpage.

`film.codefrydev.in` goes the other way: velvet curtains, marquee lights, seat-row audience silhouettes, live chat comments from in-universe fans, replayable show numbers, and recorded MP4 screenings (`/recordings/<slug>/`) for anyone who wants a fixed copy to share.

If you want to see how the figures speak without recorded audio — and why typing the same show number replays the exact same chaos — try the interactive lab in [Drawing a different film every show with seed numbers](/blog/drawing-a-different-film-every-show-with-seed-numbers/).
