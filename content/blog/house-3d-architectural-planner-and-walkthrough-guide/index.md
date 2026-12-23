---
title: "Walk around a house before it is built: a tour of House 3D"
linkTitle: "A tour of House 3D"
date: 2026-12-20T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Open a two-floor house in your browser, walk through it, take it apart in 16 building stages, cut the power to see what goes dark, and find out what a cost estimate leaves out."
postType: "tutorial"
topic: 3d
part: 4
interactive: "Opens in your browser"
coverAlt: "The floor plan of a house drawn in white lines on blue"
takeaways:
  - "It is one complete house you can explore, not a design program. You can't move the walls."
  - "The construction view builds it in 16 stages, from survey pegs to handover."
  - "The estimate comes to about ₹48.7 lakh for both floors, and the list of what it *doesn't* include is the most useful part."
categories:
  - Applications
  - Tutorials
tags:
  - Architecture
  - 3D Modeling
  - Three.js
sources:
  - title: "House source code and review notes"
    url: "https://github.com/PrashantUnity/House"
next:
  - inside-house-38-threejs-coordination-audit-and-stl-pipeline
  - how-many-bricks-do-i-need-for-a-wall
  - nirmaan-construction-ledger-site-and-workforce-management
params:
  relatedProjects:
    - house
---

A floor plan tells you a bedroom is 13 by 11 feet. It doesn't tell you that the door hits the wardrobe, or that you can see straight into the kitchen from the front step. You learn those things when it is too late to change them.

[House](https://codefrydev.in/House/) is a complete two-floor home that opens in a browser tab. You can walk through it, peel it apart, and switch things off to see what depends on what. If you are planning to build, it is a cheap way to find out which questions to ask.

{{< screens project="house" caption="The cutaway view, the ground-floor drawing with its door and window schedule, and the outside." >}}
1 | The house with its roof and upper floor hidden, showing every ground-floor room from above
2 | A ground-floor plan with dimensions, a column grid and a table of doors and windows
3 | The finished house from the street side
{{< /screens >}}

## What you are looking at

The plot is 38 feet wide and just under 60 deep. There is a parking yard at the front, and behind it the house covers about 1,818 square feet on each floor.

The ground floor has four bedrooms, two of them with their own bathroom, a shared toilet, a living and dining hall, a study nook, a puja room and two kitchens. There is no staircase inside. It is meant to go on the outside, which keeps the two floors separate.

It is one fixed house. You can't drag a wall or change the plot. Think of it as a show home that you are allowed to dismantle.

## Five things to do first

**1. Walk in through the front door.** Click the round house button, then **Walk inside**. Use `W` `A` `S` `D` to move and drag to look around. On a phone, the left half of the screen walks and the right half looks.

**2. Take the lid off.** Choose **Cutaway**. This is the best view for understanding how the rooms fit together.

**3. Build it.** Switch to **Construction** and drag the slider. The house goes up in 16 stages: survey, digging, footings, frame, brickwork, pipes and wiring, then finishes. Stop at the service stage. This is what is behind the plaster, and it is the stage people forget to photograph in their own homes.

**4. Break something.** In **Simulation** there are 12 situations to try, including a power cut, a failed pump, a leaking pipe and heavy rain. The house shows which rooms and fixtures are affected.

**5. Turn on the lights.** Press `L` for the room, or aim at a single lamp and press `E`. Press `[` and `]` to dim it. Then look at the same room at night. It is a different room.

### Controls

| To do this | Keyboard and mouse | PlayStation 5 controller |
| :--- | :--- | :--- |
| Walk | `W` `A` `S` `D` | Left stick |
| Look | Drag, or double-click to lock | Right stick |
| Run | `Shift` | `R2` |
| Use something | `E` | Cross |
| Room lights, torch | `L`, `F` | `L1`, Square |
| Crouch, change camera | `C`, `V` | Circle, Triangle |
| Map, show pipes and wires | `M`, `X` | D-pad up, `R1` |

## Questions to take into your own project

Walking round somebody else's plan is a good way to notice what yours doesn't mention.

- **Which way does each door open?** Stand in the doorway with it open. Can you still reach the light switch?
- **Where do the pipes run?** Press `X` to see them. Every bathroom on the upper floor has a drain going down through something.
- **What is on the other side of the wall?** A bedroom that backs onto a kitchen is easy to miss on paper.
- **What is on the boundary?** This model has 21 windows and vents facing the plot line. Whether you would be allowed that depends on local rules, and it is much better to ask before the wall goes up.
- **Where will the staircase go?** Outside stairs take space from the yard.

## What the cost estimate tells you

Open **Estimate** for a materials and labour total. The rates are filled in and you can change every one.

| | Rupees | Dollars |
| :--- | :--- | :--- |
| Ground floor only | ₹24.22 lakh | $85,373 |
| Both floors and roof | ₹48.72 lakh | $171,451 |

The two columns use separate sets of local rates. Neither is the other converted.

Bricks, cement, sand and gravel are worked out from the actual volume of the walls and concrete in the model. Steel, labour, flooring, doors and paint are worked out from the floor area.

Now the important part. **The estimate leaves out:**

- digging and filling
- formwork for the concrete
- waterproofing
- plumbing and electrical work, which are listed at zero until you type in a rate
- the outside staircase
- furniture
- taxes, fees, and the contractor's margin

Every quote you get will be missing something. Take this list to your contractor and ask which of these are in their number. It is the best use of the page.

## Taking it away with you

- **Drawings.** Save the floor plans as SVG or print them. They say *not to scale* and they mean it. Use the written dimensions.
- **Schedules.** Doors, windows, rooms and circuits export as spreadsheets.
- **A model for your desk.** Export an STL at 1:50, 1:75, 1:100 or 1:150. At 1:100 the plot is about 116 by 182 mm, which fits most printers. The roof comes off as a separate piece.

## What it isn't

It is a concept. Nobody has tested the soil, an engineer hasn't signed the structure, and no planning office has seen it. The drawings say so in red.

We did run a set of automatic checks on it, and they turned up 92 problems in a house that looked finished. [That story is worth reading](/blog/inside-house-38-threejs-coordination-audit-and-stl-pipeline/) before you trust any drawing, including ours.

[Open the house](https://codefrydev.in/House/)
