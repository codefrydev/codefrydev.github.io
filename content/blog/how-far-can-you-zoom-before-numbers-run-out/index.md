---
title: "How far can you zoom before a computer runs out of numbers?"
linkTitle: "How far can you zoom?"
seo_title: "How far can you zoom before numbers run out? A test"
date: 2026-12-24T15:00:00Z
draft: false
description: "Zoom from the Earth to a hydrogen atom and an ordinary program loses the last slide between two numbers. Watch it break, then see the simple fix."
postType: "engineering"
topic: software
interactive: "Zoom test"
coverAlt: "A strand of DNA drawn twice: smooth on the right, and on the left collapsed into a few straight lines"
takeaways:
  - "Programs usually store a position with about **16 digits**. Going from the Earth to an atom takes 17."
  - "Measured from the Earth, our DNA drawing's 364 points collapse onto **27** places. The atom's 942 points land on **one**."
  - "The fix is to measure each thing from whatever is around it, like a street address."
  - "Then you can zoom by 120 powers of ten either way, and the camera's own numbers stay below 6,000."
categories:
  - Engineering
  - Software
tags:
  - Precision
  - Graphics
  - JavaScript
  - Presentations
sources:
  - title: "ZUI Canvas source code"
    url: "https://github.com/codefrydev/Present"
    note: "The camera is in `src/engine/camera.ts`, the flights in `src/engine/flight.ts`, and the deck in `src/templates/scale.ts`"
  - title: "MDN, Number"
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number"
    note: "How a 64-bit number is stored, its 15 to 17 digits, and the largest one"
  - title: "MDN, Math.fround()"
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/fround"
    note: "Rounds to the 32-bit kind. The demo uses it"
  - title: "What Every Computer Scientist Should Know About Floating-Point Arithmetic (David Goldberg, 1991)"
    url: "https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html"
    note: "The long version"
  - title: "Large World Coordinates rendering (Unreal Engine documentation)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/large-world-coordinates-rendering-in-unreal-engine-5"
    note: "Shaking objects, and measuring from the camera"
  - title: "Smooth and efficient zooming and panning (van Wijk and Nuij, 2003, PDF)"
    url: "https://vanwijk.win.tue.nl/zoompan.pdf"
    note: "The path our camera flies"
next:
  - how-to-make-a-zooming-presentation-free
  - inside-house-38-threejs-coordination-audit-and-stl-pipeline
  - 2048-maths-highest-tile-best-score-and-fake-screenshots
params:
  relatedProjects:
    - zui-canvas
---

We made a slide deck that starts at the Earth and ends at a hydrogen atom. Each slide sits inside the one before it, at its true size. Mount Everest is a speck on the planet, a blue whale is a speck beside Everest, and so on down.

The last slide is 75 million billion times smaller than the first. Store it the way most programs store positions, and it can't be drawn at all. It falls between two numbers.

{{< demo kind="zoom" title="The same slide, stored two ways" fallback="This part is interactive and needs JavaScript. The results are in the table further down." >}}Drag the slider. Both pictures come from the same drawing. Only the starting point for measuring is different.{{< /demo >}}

Nothing in the left picture is faked. Your browser is doing the arithmetic now, and that is the answer it gets.

## Where the digits go

Our atom is a long way from the middle of the Earth slide. Write the distance out in metres, going across, and you get this:

**8,391,588.123679502**

That's 16 digits, and it's about all an ordinary number in a computer has room for. Seven of them went on getting to the right part of the planet. The nine that are left run out at a billionth of a metre.

A hydrogen atom is a tenth of that.

So the computer can say "here", or it can say "1.9 billionths of a metre further along". It can't say anything in between. Our whole atom slide is 0.4 billionths wide, and it falls down the gap.

You can check this without our deck. Press F12 in a desktop browser, open the console, and type:

```js
8391588 + 0.0000000001 === 8391588
```

You have moved along by the width of an atom, and asked whether you're still in the same place. It says `true`.

## Slide by slide

There are two common sizes of number. The large one holds about 16 digits. The small one holds about 7, takes half the memory, and is widely used for graphics. We counted how many different places each one offers across the width of every slide.

| Slide | Width | 16 digits | 7 digits |
| :--- | :--- | ---: | ---: |
| Earth | 30,000 km | 16 million billion | 30 million |
| Mount Everest | 24 km | 13 trillion | 24,000 |
| Blue whale | 48 m | 26 billion | **48** |
| Diver | 6 m | 3 billion | **6** |
| Fingertip | 28 mm | 15 million | **none** |
| White blood cell | 24 µm | 13,000 | **none** |
| DNA | 10 nm | **5** | **none** |
| Hydrogen atom | 0.4 nm | **none** | **none** |

A slide on your screen is a thousand or so dots wide. With more places than dots, nobody can tell. With fewer, straight edges turn into steps, then the drawing folds up, then it's gone.

The slide before the break gives no warning. The white blood cell looks perfect. One slide later there are five places left.

## The fix is an address

Nobody gives directions as a distance from the centre of the Earth. You say the third drawer of the desk in the back room. Each part is a small number, measured from something nearby.

{{< diagram name="nested-address" caption="Top: one long number that has to do everything. Bottom: the real positions in our deck. Every slide is 1,600 units wide inside, whatever its true size." >}}

ZUI Canvas, [our presentation editor](/projects/zui-canvas/), stores everything like that. A slide knows where it sits inside the slide around it, and how much smaller it is. The atom's position is 372 across and 76 up, measured from the middle of the DNA slide. Neither is a hard number to hold.

The camera has to play by the same rule. It keeps its position inside whichever slide is around it, and when you zoom in far enough it moves house, and starts counting from the smaller slide. The picture doesn't change. Only the thing it measures from does.

In empty space there is no slide to move into. So the app makes an invisible frame, a hundred times smaller than the last, and carries on.

## How deep it goes

We ran the app's own camera on a blank canvas until it refused to go further.

{{< stats >}}
10¹²⁰ | the most it will magnify. It shrinks by the same amount
59 | invisible frames it made on the way in
6,000 | the camera's own numbers never went above this, in either direction
{{< /stats >}}

Our deck uses 17 of those 120 powers of ten.

There is a stop because sizes still get multiplied together now and then. The largest number a computer can hold in the usual way has 309 digits, and going from the very top to the very bottom takes 240 powers of ten. It fits, with some room to spare.

## Flying has the same trap

Moving between slides is a camera flight, and a flight is a list of positions. If you work them out from one fixed point, the last few frames shake, because the camera is aiming at a place it can't quite name.

So the app measures each frame from the nearer end. The first half counts from where you left, the second half from where you'll land. Its tests fly between slides that shrink by a factor of 10³⁰ at each level, and check that no frame jumps. They pass.

## Where else this turns up

Big game worlds hit the wall early, because graphics so often use the small numbers. The notes for Unreal Engine describe objects that shook as they moved through large worlds in older versions. Part of the advice is to measure from the camera, which is the same idea as ours.

You can work out in advance whether you'll have the problem. Take the longest distance you'll measure, divide it by the smallest thing you need to place, and count the digits.

| Job | Digits needed | 7 digits | 16 digits |
| :--- | ---: | :--- | :--- |
| A 100 km game world, to the millimetre | 9 | No | Yes |
| Anywhere on Earth from its centre, to the centimetre | 9 | No | Yes |
| The Earth to an atom | 17 | No | No |

If the count is too high, more digits only move the wall further away. Changing where you measure from takes it down.

## What it costs

Nested positions make one simple question slow. "How far is this from that?" used to be a subtraction. Now the app has to climb from each object to the smallest slide that holds both, and add up the steps on the way.

Moving something is more work too. Drag a box out of one slide and into another, and its position and size have to be written again for the new surroundings, or it would jump.

We think that's a fair price. You can [fly from the Earth to the atom](https://codefrydev.in/Present/present/?template=scale) yourself, then open the same deck and put something smaller inside.
