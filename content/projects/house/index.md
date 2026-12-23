---
title: "House"
seo_title: "House: walk through a 3D house in your browser"
date: 2026-12-20T00:00:00Z
lastmod: 2026-12-23
draft: false
description: "Walk through a two-floor house in your browser, take it apart in 16 building stages, and download the plans, the costs and a 3D-print model."
productType: "Browser tool"
projectType: "web-app"
icon: "cfd-house"
storeUrl: "https://codefrydev.in/House/"
storeLabel: "Walk in"
links:
  - text: "Source code"
    url: "https://github.com/PrashantUnity/House"
# The blog post that covers this product best. Its cover is used on /projects/ and when the page is shared.
article: "house-3d-architectural-planner-and-walkthrough-guide"
facts:
  - name: "Price"
    value: "Free"
  - name: "Runs in"
    value: "A browser, on computers and phones"
  - name: "Controls"
    value: "Keyboard and mouse, touch, or a PlayStation 5 controller"
  - name: "The plot"
    value: "38 ft × 59 ft 10 in, two floors"
  - name: "Downloads"
    value: "Plans (SVG), schedules (CSV), models (STL, OBJ, GLB)"
  - name: "Made with"
    value: "Three.js"
# What each of static/images/projects/<slug>/screenshot-1..3.webp shows.
screenshots:
  - "The house with its roof and upper floor removed, showing every ground-floor room"
  - "A ground-floor plan with dimensions and a table of doors and windows"
  - "The finished house from the street side"
categories:
  - Applications
  - Developer Tools
tags:
  - 3D Modeling
  - Architecture
  - Floor Plan
  - Three.js
  - 3D Printing
  - Construction
---

A floor plan tells you a bedroom is 13 by 11 feet. It doesn't tell you the door hits the wardrobe. This is a complete house you can walk around and take to pieces, to find out what drawings leave out.

It is one particular house. You can't drag a wall or change the plot. Think of it as a show home you are allowed to dismantle.

## Things to try

- **Walk in** through the front door. `W` `A` `S` `D` to move, drag to look.
- **Take the roof off** with *Cutaway*, and see how the rooms fit together.
- **Build it**, from a bare plot to painted walls, in 16 stages.
- **Look behind the plaster.** Press `X` for the pipes, drains and wiring.
- **Break something.** There are 12 situations, including a power cut, a leaking pipe and heavy rain.
- **Turn off the lights** and walk round at night.

## What you can take away

**Drawings and lists.** Floor plans as SVG, and schedules of doors, windows, rooms and circuits as spreadsheets.

**A cost estimate** in rupees or dollars. With the rates filled in, the ground floor comes to ₹24.22 lakh and the whole house to ₹48.72 lakh. That leaves out digging, waterproofing, plumbing and electrical work, taxes and the contractor's margin. The list of what is missing is the useful part.

**A model for your desk.** At 1:100 the plot prints at about 116 by 182 mm, with a roof that lifts off.

## What we got wrong

We ran automatic checks on the finished design and they found **92 problems**. Footings crossed the boundary. Fourteen cables tried to share one lintel. We fixed 84. The other eight are questions only an engineer can answer, and they are listed in the app. [Read how the checks work](/blog/inside-house-38-threejs-coordination-audit-and-stl-pipeline/).

## Please don't build it

No engineer has signed the structure, nobody has tested the soil, and no planning office has seen it. Use it to learn what to ask, then ask someone qualified.
