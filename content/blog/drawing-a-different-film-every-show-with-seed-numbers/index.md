---
title: "Drawing a different film every show with seed numbers"
linkTitle: "A different film every show"
seo_title: "How CodeFryDev Cinema generates live films and voices"
date: 2026-12-25T16:30:00Z
draft: false
description: "Inside CodeFryDev Cinema's live animation and Web Audio engine: 60 fps generators, deterministic show numbers and voices built from letters instead of recordings."
postType: "engineering"
topic: software
interactive: "Show-number lab"
coverAlt: "A dark chart titled Seed #44 plotting the three formant frequencies (F1, F2, F3) for vowels a, e, i, o, u and y on a horizontal hertz scale"
takeaways:
  - "Every character speaks through **synthesised formants**: a 40-harmonic buzz routed through three vowel filters, plus filtered noise for air and stops."
  - "The entire audio engine caps active sounds at **110 voices** (music yields at 75% so foley and dialogue always fit)."
  - "Each film is a **60 fps JavaScript generator**, so scenes can run in parallel (`together`) and pause cleanly until everyone reaches their seat."
  - "Replacing `Math.random()` with a **seeded PRNG** turns a chaotic improv show into a replayable **show number**."
categories:
  - Engineering
  - Software
tags:
  - Web Audio
  - Animation
  - JavaScript
  - Procedural
  - Generators
relatedProjects:
  - cinema
sources:
  - title: "CodeFryDev Cinema"
    url: "https://film.codefrydev.in/"
    note: "Try any show number across all eleven live films"
  - title: "MDN, PeriodicWave"
    url: "https://developer.mozilla.org/en-US/docs/Web/API/PeriodicWave"
    note: "Custom harmonic spectra used for the throat buzz in Web Audio"
  - title: "MDN, BiquadFilterNode"
    url: "https://developer.mozilla.org/en-US/docs/Web/API/BiquadFilterNode"
    note: "Bandpass filters used to shape vowels, sibilants and stops"
  - title: "MDN, Generator"
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator"
    note: "How each film script yields one 60 fps frame at a time"
next:
  - how-five-easter-egg-shorts-became-codefrydev-cinema
---

Pre-rendered video is easy to share and impossible to surprise you twice. When we built the stick-figure films behind our homepage **Beta** button — and expanded them into [CodeFryDev Cinema](https://film.codefrydev.in/) — we skipped video files completely during playback. Every frame, joke, camera shake, drum beat and voice syllable is invented while you watch.

Try rolling a **show number** below, then press **Hear this line** to hear how the letters of the dialogue turn straight into Web Audio sound.

{{< demo kind="cinema-seed" title="Show-number lab" fallback="This interactive demo needs JavaScript. The voice and mixing specs are in the tables below." >}}Same show number, same cast, prop, pose and voice stretch. Press **Hear this line** to synthesise the line live in your browser.{{< /demo >}}

## 1. Scripts written as 60 fps generators

In `static/js/film/films/one-line.js`, a film is not a big timeline object or a list of keyframes. It is a JavaScript generator function (`function* play(film, go)`), where every `yield` advances one tick at **60 ticks per second**. *One Line* declares `length = 4900` ticks — about **81.7 seconds**.

Writing choreography as generators gives us three big wins in very little code:

- **Waiting reads like stage directions:** `yield* wait(62)` holds the beat without nested `setTimeout` chains, and skipping or rewinding never leaks dangling timers.
- **Overlapping action stays readable:** `yield* together(leap(...), shatter(...))` steps two generators side by side so a card cracks at the exact frame Doodle's foot lands.
- **The audience gets a say:** before the opening line, the film pauses until every seated viewer reports `strapped` — no hero enters before the crew sits down.

## 2. Why a seed turns chaos into a show number

The homepage easter egg uses `Math.random()` directly because each visit is a throwaway surprise. On [CodeFryDev Cinema](https://film.codefrydev.in/), you can share a funny run by passing around its **show number**.

Replace `Math.random()` with a tiny 32-bit seeded generator (like the Mulberry32 function powering the demo above), and every choice — which hero arrives first, which errand Bald Guy is on, how high the voice is pitched, and what the judges hold up — becomes reproducible from a single integer:

```js
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
```

The payload for sharing a completely different 90-second show shrinks from megabytes of MP4 down to one short number.

## 3. Voices built from letters, not recordings

Because dialogue changes from show to show, you cannot record it in advance. Instead, `static/js/film/sound/voice.js` treats each string of text as a sequence of mouth shapes (capped at 44 symbols per line):

- **The throat** is a `PeriodicWave` with **40 harmonics**, each rolling off as `1 / n ** tilt`. A duller `tilt` (`1.35` for Bald Guy) sounds rounder; a brighter one (`0.8` for Night Guy) sounds harsher.
- **The mouth** is three parallel `bandpass` filters tuned to vowel formants (scaled by `tract`, so smaller characters sound smaller and giants drop down):

| Vowel | F1 (Hz) | F2 (Hz) | F3 (Hz) |
| --- | --- | --- | --- |
| **a** | 760 | 1180 | 2500 |
| **e** | 520 | 1850 | 2550 |
| **i** | 300 | 2250 | 3000 |
| **o** | 540 | 880 | 2450 |
| **u** | 330 | 900 | 2300 |
| **y** | 310 | 2100 | 2900 |

- **Consonants** swap in filtered white noise — long high hiss for `s`, `z`, `f`, `v` and `sh`, and short bursts after stops for `p`, `b`, `t`, `d`, `k` and `g`.
- **Character presets** vary pitch, mouth size, speaking rate and lilt across **12 voices** in the homepage engine (5 actors, 5 seated viewers, a dog and a robot):

| Character | Base pitch | Tract scale | Rate | Lilt |
| --- | --- | --- | --- | --- |
| **Doodle** | 345 Hz | 1.50 | 1.20 | 0.34 |
| **Cape Guy** | 122 Hz | 0.94 | 0.84 | 0.26 |
| **Night Guy** | 66 Hz | 0.82 | 0.78 | 0.05 |
| **Web Guy** | 196 Hz | 1.13 | 1.36 | 0.30 |
| **Bald Guy** | 106 Hz | 1.02 | 0.80 | 0.00 |

## 4. Mixing chaos without clipping

When furniture shatters, a hero slams into a wall and the audience applauds all at once, Web Audio will happily clip. `static/js/film/sound/index.js` keeps everything intelligible with five deliberate guardrails:

- **Voice budget:** at most **110 simultaneous sounds** (`MOST = 110`). Music stops spawning new notes at **75%** so dialogue and impacts always win.
- **Phone-speaker EQ:** a `-4 dB` low shelf at `170 Hz` clears mud, and a `+4 dB` high shelf at `1900 Hz` keeps consonant ticks readable on tiny speakers.
- **One limiter:** `DynamicsCompressorNode` at `-15 dB` threshold, `9:1` ratio and `3 ms` attack catches sudden impacts.
- **Procedural hall and crowd:** a `1.3 s` decaying noise buffer fakes the room echo, and **420 randomised claps** packed into a `3 s` stereo buffer create the applause.
- **Screen-tied stereo pan:** every voice and crash pans gently up to **±0.65** based on where the character is standing on screen.

The result weighs a few kilobytes of JavaScript, works identically on a laptop or phone, and never plays the exact same show twice — unless you ask for the number.
