---
title: "We asked a browser to inspect a finished house. It found 92 problems"
linkTitle: "92 problems in a finished house"
date: 2026-12-19T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Footings over the boundary, 14 cables through one lintel, drains through the foundations. What simple geometry checks found in a 3D house that looked done, and the 8 things they can't answer."
postType: "engineering"
topic: 3d
part: 5
coverAlt: "A wireframe house with small orange markers where pipes cross beams"
takeaways:
  - "The model looked finished. The first automatic check listed **92** problems, and 84 are now fixed."
  - "Fourteen of the 47 pipe and cable clashes had the same cause: one shared route."
  - "Hand-typed totals go stale. Anything that can be counted from the model should be."
  - "Eight items stay open on purpose, because no amount of geometry can answer them."
categories:
  - Engineering
  - Developer Tools
tags:
  - Architecture
  - Three.js
  - 3D Modeling
sources:
  - title: "House source code"
    url: "https://github.com/PrashantUnity/House"
    note: "The checks are in `js/review.js`, and the open questions in `review/Owner-inputs.md`"
next:
  - house-3d-architectural-planner-and-walkthrough-guide
  - building-chain-reaction-online-multiplayer-architecture
  - converting-step-iges-cad-files-to-stl-3mf-in-browser
params:
  relatedProjects:
    - house
---

By the second week of December our [3D house](/blog/house-3d-architectural-planner-and-walkthrough-guide/) looked done. You could walk through it, turn on the taps and watch it being built. Every wall, pipe and light switch was in place, and there are a lot of them. At the last count it had 1,836 separate pieces and 267 runs of pipe and cable.

Then we wrote a few hundred lines of code to check whether any of it made sense.

It found 92 problems.

None of them were visible. Walk through the model all day and you would never notice a drain passing through a foundation, because the foundation is underground and the drain is inside the wall. On a real site you'd notice when somebody turned up with a hammer drill.

## What the checks do

There is nothing clever here. Each piece of the house knows its position and its size. The checks compare boxes with other boxes:

- Is every footing underneath its column, and inside the plot?
- Does each door opening miss the columns, the frame and the furniture?
- Is there space around every piece of equipment?
- Does any pipe or cable pass through concrete?
- Does any wet pipe run too close to a cable?
- Does every drain slope downhill?

They run each time the page loads and take a moment. The value isn't in the maths. It is that a computer will compare 267 pipe runs with every beam in the building without getting bored.

## What they found

### Twelve footings were outside the plot

The columns along the sides stand right at the edge of the land. Each one sits on a square concrete pad four feet across, and the pads were drawn centred under the columns. So they stuck out past the boundary, by as much as 1.625 feet.

{{< diagram name="footing" caption="Seen from above. The column stays where it is and the pad moves in. An off-centre pad carries load differently, which is now one of the open questions for an engineer." >}}

Each pad also has a bed underneath it, so twelve mistakes counted as 24. The fix was to slide the pads inwards.

### Fourteen cables went through one lintel

Of the 92 findings, 47 were pipes and cables crossing the structure.

{{< bars title="What the pipes and cables ran into" sub="47 clashes, by the thing they hit" rowhead="Obstacle" valuehead="Clashes" >}}
Lintels over doors and windows | 20
Beams | 14
Columns | 7
Footings | 5
Footing bed | 1
{{< /bars >}}

It looks like 20 separate mistakes with lintels. It wasn't. **Fourteen of them were the same lintel**, over the bathroom door upstairs on the east side. Fourteen cable feeds shared a stretch of route on their way to different rooms, and that stretch passed straight through it.

One change cleared fourteen findings. When a list of errors is long, sort it by *place* before you start working through it from the top.

### The drains ran through the foundations

The drain stacks came down 48 feet from the back of the house. So did the front row of footings. We moved the collecting pipe to 44 feet and the two stopped meeting.

### The rest

- **Seven doors** overlapped a column, by up to an inch and a half. They moved by up to 2.4 inches.
- **Six air conditioners** were within six inches of a wardrobe, with no room for air to move.
- **Two bathroom ducts** upstairs each cut through two beams.

## What was harder than it looked

**Counting columns.** The number went from 16 to 20, then 22, back to 16, and settled at 18. More columns make the spans shorter and safer. They also put a post in the middle of your living room.

**Counting pipes.** Where several drains join, they share a pipe. We were adding up the full route from every fixture, so shared stretches were counted several times. When we split them properly the total drain length fell from **981 feet to 601**. If that number had gone into an order, we would have bought 380 feet of pipe for nothing.

**Typing numbers by hand.** The amount of concrete used to be a figure someone had worked out and typed in. Every time the columns changed, it was wrong until somebody remembered to update it. Now it is added up from the pieces in the model, so it can't fall behind.

**Having two houses.** For a while the 3D-printable version came from a separate program, 549 lines long, that described the whole house again. Each change had to be made twice. That program is now six lines, and all it does is ask the main model for its shapes.

**Keeping track of what was fixed.** Each piece gets a number when the house is built. Add one wall and every number after it shifts, so "problem on piece 412" means something different tomorrow. We match findings by where they are and what they are called instead.

Those last four are the same lesson. If a fact lives in two places, one of them is wrong. You just don't know which yet.

## Eight things geometry can't answer

We fixed 84 of the 92. The other eight are written into the program so that they always show up. They aren't mistakes. They are questions the model has no way to answer:

1. **Foundations.** Twelve of the 18 pads are now off centre, and nobody has tested the soil.
2. **Windows on the boundary.** There are 21 windows and vents facing the plot line. What is allowed depends on local rules.
3. **Electrical load.** The lamps add up to 511 watts. Nobody has listed the appliances.
4. **Drainage.** Every pipe runs downhill, but one 31-foot run drops only a quarter of an inch over its whole length.
5. **Ventilation.** The duct outlets are placeholders.
6. **Water.** The source and the pressure are unknown.
7. **The terrace wall.** It is just over two and a half feet high. Is that enough where you live?
8. **The fireplace.** What it burns decides what kind of flue it needs.

It would have been easy to hide these and show a tidy row of green ticks. A checker that says "all clear" when it means "I didn't look" is worse than having no checker.

## If you want to do this yourself

You don't need special software. If your project has a list of things with positions and sizes, whether that is a building, a circuit board, a warehouse or a game level, you can check it.

1. **Write down the rules as questions** with a yes or no answer.
2. **Give every finding a name and a place**, so you can group them.
3. **Fix causes, not findings.** Look for the one lintel.
4. **Keep a list of what the checks can't see**, and put it somewhere people will read it.

You can run ours. [Open the house](https://codefrydev.in/House/), go to **Engineering**, and see what is still on the list.
