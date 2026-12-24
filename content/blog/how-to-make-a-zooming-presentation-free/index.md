---
title: "How to make a free zooming presentation, with no account"
linkTitle: "Make a zooming presentation"
seo_title: "How to make a zooming presentation for free, no account"
date: 2026-12-24T15:10:00Z
draft: false
description: "Put slides inside other slides and fly between them. A worked example in six steps, how to set the flight, how to share it as one file, and when not to zoom."
postType: "tutorial"
topic: software
interactive: "Flight simulator"
coverAlt: "A slide with a yellow box, a smaller slide inside the box, and two more nested inside that, joined by a dotted path"
takeaways:
  - "Zoom when the next slide is **part of** the last one. For a plain list of points, use ordinary slides."
  - "Draw the big picture first, then put a slide inside the piece you want to explain."
  - "Set **Flight height** so both slides are on screen at the top of the flight. It adds almost no time."
  - "Your deck lives in one browser. Export the **deck file** as a backup before you close the laptop."
categories:
  - Tutorials
  - Software
tags:
  - Presentations
  - Slides
  - Teaching
  - PowerPoint
sources:
  - title: "Does a presentation’s medium affect its message? (Moulton, Türkay and Kosslyn, PLOS ONE, 2017)"
    url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0178774"
    note: "Paid for by a grant from Prezi, as its funding statement says"
  - title: "Smooth and efficient zooming and panning (van Wijk and Nuij, 2003, PDF)"
    url: "https://vanwijk.win.tue.nl/zoompan.pdf"
    note: "The flight path, and the test with 26 people in section 6"
  - title: "Microsoft Support, Use zoom for PowerPoint to bring your presentation to life"
    url: "https://support.microsoft.com/en-us/powerpoint/use-zoom-for-powerpoint-to-bring-your-presentation-to-life"
    note: "The table of versions that can make or play a zoom"
  - title: "W3C, Understanding animation from interactions"
    url: "https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html"
    note: "Who large movements make ill"
  - title: "WebKit, Full third-party cookie blocking and more"
    url: "https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/"
    note: "Safari’s seven-day limit on what a site can keep"
  - title: "ZUI Canvas guide"
    url: "https://codefrydev.in/Present/docs/"
    note: "Every shortcut, and the deck file format"
next:
  - how-far-can-you-zoom-before-numbers-run-out
  - getting-started-with-frypdf-desktop-studio
  - how-to-add-ads-to-your-website-with-google-adsense
params:
  relatedProjects:
    - zui-canvas
---

You put up a diagram of how your café works. On the next slide it's gone, and there's a chart about the kitchen. Somebody at the back is still wondering where the kitchen was.

A zooming presentation keeps the diagram. The kitchen chart is drawn *inside* the kitchen, very small, and the camera flies in. When you're finished it flies back out, and everyone can see where they've been.

This is how to make one, in [ZUI Canvas](https://codefrydev.in/Present/). It's our own tool. It's free, it runs in a browser tab, and it doesn't ask you to sign up.

## First, is it worth it?

Zooming helps when the next slide is a part of the last one: a room in a building, an organ in a body, one box in a system, one week in a plan.

It doesn't help with a list. If your slides are "five reasons to change supplier", flying between them is decoration, and people get tired of it by the third.

There is some evidence that audiences like it. In a 2017 study, people rated live talks made with Prezi, the best-known zooming tool, as better organised, more engaging and more persuasive than PowerPoint ones. A second test with 1,069 people online agreed. They didn't remember or understand any more, though. And you should know that Prezi paid for the study, which the authors say plainly.

So zoom because it shows how things fit together. Don't expect it to make people remember a weak talk.

## Make a deck in six steps

Our example follows one order through a café. It takes twelve minutes, and we want to show where they go. The numbers are invented.

1. **Start a blank deck.** Open [the studio](https://codefrydev.in/Present/studio/?template=blank). You get one slide on a canvas with no edges. Double-click the title and type your own.
2. **Draw the big picture.** Press `R` and drag to draw a box, `T` and click to add text, `A` and drag for an arrow. We drew three boxes: Counter, Kitchen and Table.
3. **Put a slide inside the part that matters.** Press `S` and drag a small slide inside the Kitchen box. It belongs to the first slide now, so it moves when that does.
4. **Fly in and fill it.** Click the new slide in the list on the left. The camera goes there, and anything you add comes out at a sensible size for that depth.
5. **Go down once more, if you need to.** We put a slide inside the Grill box, inside the Kitchen slide. That's three levels.
6. **Check the order.** The list on the left is the order you present in. Drag to change it. Nothing moves on the canvas.

{{< screens project="zui-canvas" caption="The finished example. In the list, the numbers under each name say how far in it is: the kitchen is at about 5×, the grill at 24×." >}}
4 | The ZUI Canvas studio. A slide titled One order, 12 minutes has three boxes, and a tiny slide sits inside the yellow Kitchen box
{{< /screens >}}

Give each slide a title in the panel on the right while you're there, and write your speaker notes under it.

If you'd rather take something apart than start from nothing, there are [four finished decks](https://codefrydev.in/Present/templates/) to copy: a plant cell for a biology lesson, a software system, a product tour, and the Earth down to an atom.

## Set the flight

Between two close-ups, the camera pulls back, moves across and drops in again. **Flight height** sets how far it pulls back. Click an empty part of the canvas and it's in the panel on the right, along with **Flight time**.

{{< demo kind="flight" title="How high should the camera fly?" fallback="This part is interactive and needs JavaScript. In short: raise Flight height until both slides fit on the screen at the top of the flight." >}}Top: what the audience sees. Below it: the camera’s path from the side. This is the same path and timing the app uses.{{< /demo >}}

Low flights skim across the canvas, and the audience sees a blur. High ones show the whole room on the way, so people know where they're going.

You might expect the higher flight to take longer. It doesn't. Between these two slides, every setting takes between 2.0 and 2.2 seconds, because crossing is quicker from further away. So choose the height for what it shows. When two slides are far apart, go past the middle until both fit on the screen at once.

The setting it starts at isn't ours. The two researchers who worked out this path in 2003 gave 26 people a slider and asked them to set it to what felt right. The average was 1.42, so that's what the app uses until you change it. But the answers varied a lot, more than the researchers expected.

## Give the talk

Press **Present**, or `Ctrl` `Enter` (`Cmd` `Enter` on a Mac).

| Key | What it does |
| :--- | :--- |
| `→` or a click | Next slide |
| `←` | Back |
| `S` | Opens your notes, the next slide and a timer in a second window |
| `O` | Pulls back to show everything |
| `F` | Full screen |

{{< screens project="zui-canvas" caption="The notes window stays on your own screen. The slides go on the projector, and either window can change them." >}}
5 | The Kitchen slide filling the screen while presenting, with three boxes for grill, plate and check
3 | The speaker window, with a note to read out, the slide on screen, the next slide and a timer
{{< /screens >}}

When somebody asks about a detail, you don't need a slide for it. Scroll to zoom into the drawing, drag to look around, and press `→` to go back to your order.

**Think of the people who get motion sick.** For some, a large movement on a screen brings on dizziness, nausea or a headache. Keep flights few, stop on each slide for a while, and don't race up and down to make a point. If your own computer is set to reduce motion, the app cuts straight from slide to slide instead.

## Share it

Everything is under **Export**.

- **Web page.** One HTML file with the slides, the pictures and the player in it. It opens in a browser with no internet, so it's a good thing to have on a USB stick when the venue's Wi-Fi fails. Your notes are left out unless you ask for them.
- **Deck file.** For carrying on with the work on another computer, and for backups.
- **Images.** A picture of one slide or of all of them, 2,560 pixels wide.

The files are small. We exported the ones that come with the app:

| Deck | Slides | Web page |
| :--- | ---: | ---: |
| Blank | 1 | 29 KB |
| Architecture review | 4 | 45 KB |
| Plant cell | 5 | 62 KB |
| The Earth to an atom | 8 | 170 KB |

Those are drawings. Photos go into the file too. A photo of 3 MB adds about 4 MB, because it has to be written out as text.

{{< note title="Back it up" >}}
Your deck is stored in the browser you made it in, and nowhere else. If you clear that browser's data, it's gone. Safari can also delete it after seven days of use in which you don't visit the site. Export a deck file whenever you'd be sorry to lose the work.
{{< /note >}}

## Would PowerPoint do?

If you already have it, possibly. PowerPoint has a feature called Zoom, under **Insert**. It turns slides into thumbnails that you can fly into and back out of.

| | PowerPoint Zoom | ZUI Canvas |
| :--- | :--- | :--- |
| Make one with | Microsoft 365, or 2019 and later on Windows, 2021 and later on a Mac | Any current browser |
| Play one with | The same, and the phone apps. Not PowerPoint for the web. 2016 shows plain links | Any current browser |
| Where a slide sits | A thumbnail on another slide | Anywhere, at any size, inside anything |
| Working together | Yes | No |
| Video and sound | Yes | No |

Use PowerPoint if the deck exists already and you want one map slide that leads to the rest. Use ours when the drawing is the talk.

## What it can't do yet

- It doesn't open PowerPoint or Google Slides files.
- There's no video or sound, and two people can't edit at once.
- A link to your own deck only works in your own browser. Send the web page file.
- It uses the fonts on the computer that's showing it, so the lettering can change a little on another machine. Try the exported file on the one you'll present from.

And there's one thing it does better than it needs to. You can zoom in until the numbers would normally run out, and then keep going. [Here's how that works](/blog/how-far-can-you-zoom-before-numbers-run-out/).
