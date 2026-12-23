---
title: "The hidden rule that ends every game of Chain Reaction"
linkTitle: "The maths: why matches end"
date: 2026-06-25T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Somewhere on the board there is always a cell that has never burst. When the last one goes, the match is over. A short proof, 167,000 test games, and the physics of sandpiles."
postType: "engineering"
topic: chain-reaction
part: 8
interactive: "Overload a board"
coverAlt: "A symmetrical fractal pattern made by letting a large pile of sand topple on a grid"
takeaways:
  - "While a match is still going, at least one cell on the board has **never** burst."
  - "When the last untouched cell bursts, the chain can't stop. It happened that way in 100% of the matches where every cell had gone off."
  - "That is why a match lasts about as many turns as there are borders between cells."
  - "It is the same behaviour physicists study in sandpiles, forest fires and earthquakes."
categories:
  - Engineering
  - Games
tags:
  - Chain Reaction
  - Math
  - Algorithms
sources:
  - title: "Bak, Tang and Wiesenfeld (1987), Self-organized criticality: an explanation of 1/f noise"
    url: "https://doi.org/10.1103/PhysRevLett.59.381"
    note: "The paper that introduced the sandpile model"
  - title: "Björner, Lovász and Shor (1991), Chip-firing games on graphs"
    url: "https://doi.org/10.1016/S0195-6698(13)80111-4"
    note: "The mathematicians' version of the same game"
  - title: "Fey, Levine and Wilson (2010), Driving sandpiles to criticality and beyond"
    url: "https://arxiv.org/abs/0912.3206"
  - title: "Levine (2014), Threshold state and a conjecture of Poghosyan, Poghosyan, Priezzhev and Ruelle"
    url: "https://arxiv.org/abs/1402.3283"
    note: "Credits the two 2011 papers that proved the 17/8 value"
  - title: "Chip-firing game, Wikipedia"
    url: "https://en.wikipedia.org/wiki/Chip-firing_game"
    note: "A readable summary of when these games must stop"
  - title: "Chain Reaction source code"
    url: "https://github.com/codefrydev/ChainReaction"
    note: "The rules we tested, in `Model/BoardRules.cs`"
next:
  - building-chain-reaction-online-multiplayer-architecture
  - chain-reaction-board-sizes-small-grid-vs-large-grid-tactics
  - converting-step-iges-cad-files-to-stl-3mf-in-browser
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

Play enough Chain Reaction and you notice that matches end suddenly. The board simmers for ninety turns, then one orb sets everything off and it is over. It feels like luck, or like someone finally made a mistake.

It is neither. There is a rule underneath, and as far as we can tell nobody has written it down for this game:

> A match can't go on once every cell on the board has burst at least once.

Turn it around and it is stranger still. At any quiet moment in any match, somewhere on that board, there is a cell that has never gone off.

## A proof you can do in your head

Suppose the opposite. Suppose every cell has burst at least once, and the board is sitting still, waiting for the next player.

Pick the cell that burst **longest ago**. Call it Grandpa.

When Grandpa burst, he emptied completely. Since then every one of his neighbours has burst, because he was the longest ago. Each time a neighbour bursts it throws an orb into every cell around it, Grandpa included. So he has received at least one orb from each neighbour.

But a cell bursts when it holds as many orbs as it has neighbours. So Grandpa is full. He should be going off right now, and the board isn't sitting still after all.

That is a contradiction, so our supposition was wrong. A quiet board always has a cell that has never burst. And when the last one finally does, the board can never be quiet again. The chain runs for ever, or it would, if the game didn't stop as soon as one colour owns everything.

## Testing it

Proofs are easy to get wrong, so we checked. We played 167,000 matches on boards from 5 × 4 up to 12 × 8, with bots of every strength and up to eight players, and kept track of which cells had burst.

{{< stats >}}
0 | matches that carried on after every cell had burst
100% | of those that got that far, the last untouched cell went off on the very last turn
66% | of two-player Classic matches between strong bots ended this way. The rest were knockouts that came first
{{< /stats >}}

With eight players the figure is 98%. More players means it is harder to wipe everyone out early, so the match nearly always runs to the limit.

## Why a match lasts as long as it does

The same idea tells you *when* it will end.

Take two neighbouring cells. Whichever burst less recently has an orb from the other one still sitting in it. So once every cell has gone off, there is at least one orb on the board for every **border** between neighbours. A 9 × 6 board has 93 borders. It gains one orb per turn, so it can't get there in fewer than 93 turns.

And that is where matches finish. The typical number of orbs left at the end was exactly the number of borders: 31 on 5 × 4, 38 on 6 × 4, 93 on 9 × 6, 172 on 12 × 8. It held for weak bots, strong bots and full tables. Only bots playing at random missed it, by one. [Part 5](/blog/chain-reaction-board-sizes-small-grid-vs-large-grid-tactics/) has the table.

Mathematicians had half of this in 1991. They call it chip-firing, and they proved that if there are fewer chips than borders, any cascade has to stop. If there are more than twice the borders minus the number of cells, it never can. For the Classic board those limits are 93 and 132. In between it depends on how the orbs are arranged.

## The sandpile

Chain Reaction is a two-player version of a model that physicists have studied since 1987. Per Bak, Chao Tang and Kurt Wiesenfeld imagined dropping grains of sand on a grid, one at a time. A square with four grains topples and gives one to each neighbour. That is our critical mass rule, without the colours.

What they noticed was that nobody has to tune it. Keep adding sand and the pile drives itself to a point where the next grain might do nothing, or might bring down the whole slope. Bak and others went on to suggest that earthquakes and forest fires behave in a similar way.

Drop some orbs yourself. Orange cells burst on the last drop.

{{< demo kind="sandpile" title="Overload the board" >}}Orbs land at random. Watch the biggest cascade grow, then see how full the board is when one finally never stops.{{< /demo >}}

You will nearly always get a runaway chain when this board is about 73% full. We ran the same experiment on a range of sizes, and the figure drifts down as the board grows.

{{< bars title="How full a board is when a chain first runs for ever" sub="Orbs dropped at random, share of the most the board can safely hold" unit="%" max="100" ref="70.8" reflabel="70.8%: the exact value for an endless grid" rowhead="Board" valuehead="Share of capacity" >}}
6 × 4 | 78.8
9 × 6 | 75.8
12 × 8 | 74.2
25 × 25 | 72.2
60 × 60 | 71.3
{{< /bars >}}

It is heading for a number that is known exactly. On an endless grid, a sandpile settles at an average of **17/8** grains per square, or 2.125. A square can safely hold three, so that is 70.8%. The value was a guess for years. Two teams proved it in 2011.

There is a twist. People assumed that slowly filling a pile until it tips would give the same number. In 2010, three mathematicians showed that it doesn't, quite. On a square grid the two answers agree to three decimal places and then part company.

## Does the order matter?

In a sandpile, no. If several squares are ready to topple you can take them in any order and always finish with the same pile. Deepak Dhar worked this out in 1990, and it is why the model is called *abelian*, the same word mathematicians use for sums like 3 + 5 where the order makes no difference.

Our game breaks that, in one small way. In a sandpile a square gives away four grains and keeps the rest. In the browser version of Chain Reaction, a cell that bursts is **emptied**, even if it was holding extra. Watch the middle cell here. It gets two orbs at once, so it holds five when it goes off, and only four come out.

{{< board title="The vanishing orb" caption="Eight orbs on the board. Add one, and count them afterwards." turn="o" tap="1,1" after="Nine went in and eight are left. The middle cell was holding five and threw four." static="The corner sets off both edges at once. Each sends an orb to the middle cell, which reaches five, bursts, and sends out only four. One orb is lost." >}}
o1 o2 .  .  /
o2 o3 .  .  /
.  .  .  .  /
.  .  .  .
{{< /board >}}

It doesn't happen often. In a match between two strong bots on the Classic board, about three orbs disappear this way. On 12 × 8 it is about ten. Each lost orb adds a turn, which is why matches on big boards run slightly over the border count.

It also means the order of explosions *does* matter here. If two full neighbours went off one after the other instead of together, the orb one threw into the other would be lost. So the game sets off everything that is ready in the same instant. There is a test in the source code to make sure it stays that way.

## So can you use it to win?

We hoped so. If the match ends when the last untouched cell goes off, then surely you should never leave just one of them for your opponent.

We taught that rule to the Master bot and played 37,850 matches against the plain version. It won 50.2%. That is no advantage at all.

It makes sense afterwards. Knowing when the storm will arrive isn't the same as standing in the right place. What the rule gives you is a clock. Late in a match, look for the cells that have never burst. If there are only two or three left, the next few moves decide everything, and it is time to [check every chain to the end](/blog/chain-reaction-endgame-comebacks-and-board-control/).
