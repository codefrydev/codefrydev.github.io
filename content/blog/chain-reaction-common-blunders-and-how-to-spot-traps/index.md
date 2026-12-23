---
title: "Chain Reaction mistakes, ranked by how much they cost you"
linkTitle: "Mistakes, ranked by cost"
date: 2026-07-06T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "We gave a strong bot one bad habit at a time and played it 4,000 matches against itself. Four habits lose games. Three that people warn you about don't."
postType: "tutorial"
topic: chain-reaction
part: 3
interactive: "Playable board"
coverAlt: "A row of blue rings with one orange disc sitting next to a primed blue corner"
takeaways:
  - "Watching only the corner of the board where the fight is costs the most: a **3%** win rate."
  - "Missing a win you already have, and parking next to a primed enemy, are nearly as bad."
  - "Playing in the middle and spreading single orbs around are **not** mistakes, whatever you have read."
categories:
  - Games
  - Strategy
tags:
  - Chain Reaction
  - Strategy
  - Board Game
next:
  - chain-reaction-puzzle-challenges-and-opening-drills
  - chain-reaction-endgame-comebacks-and-board-control
  - chain-reaction-winning-strategies-corners-edges-and-cascades
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

Lists of beginner mistakes usually treat every mistake as equal. They aren't. Some cost you a few orbs. Others cost you the match nearly every time.

To find out which is which, we took the Master bot from our browser game, gave it a single bad habit, and played it against an unchanged copy of itself. The two are identical in every other way, so any drop below 50% is the price of the habit.

{{< bars title="Win rate with one bad habit" sub="4,000 matches each on 9 × 6, against the same bot without the habit" unit="%" max="70" ref="50" reflabel="50%: the habit costs nothing" rowhead="Habit" valuehead="Matches won" >}}
Watches only the local fight | 3.4 | *
Doesn’t finish when it can win | 5.0 | *
Parks beside primed enemies | 7.7 | *
Bursts whenever possible | 26.9 | *
No preference for corners | 55.5
Prefers the middle | 57.6
Spreads orbs thinly | 58.1
{{< /bars >}}

The bars in blue are the mistakes. The grey ones are things guides often warn you about. The bot got *better* when it did them.

## 1. Watching only the local fight (3.4%)

This was the worst habit by a distance. The bot played perfectly well, but only considered cells within two squares of its opponent's last move. It lost 29 matches out of 30.

It is also the most human mistake on the list. Something explodes at the top of the board, your eyes go there, and your next orb follows them. Meanwhile three primed cells at the bottom have quietly joined up.

**The fix:** before every move, look at the part of the board where nothing just happened. One slow sweep, corner to corner. You are looking for primed enemy cells that touch each other.

## 2. Not noticing you have already won (5.0%)

The game doesn't tell you when a winning move is available. When we made the bot walk past them, it lost nineteen matches in twenty. A chance to finish comes once, and the other player rarely gives you a second.

There is one here. Five orange cells are ready to go off, and only one of them ends the match.

{{< board title="Orange can win this turn" caption="Five cells are ready to burst. Which one finishes it?" turn="o" answer="2,2" right="That’s the one." wrong="That bursts, but blue survives. Look for the cell that reaches the primed blue pair." static="The middle orange cell, second row and second column, is the only move that wins. The other bursts capture one orb at most." >}}
o1 o1 b2 b1 /
o1 o3 b3 .  /
o2 .  b3 b2 /
o1 o2 b1 .
{{< /board >}}

**The fix:** late in the match, run through all your primed cells and follow each chain to its end. It takes ten seconds. The win is often not where the action is.

## 3. Parking beside a primed enemy (7.7%)

A primed cell is one orb from bursting, and it bursts into everything next to it. If you build there, you are building for them.

{{< board title="Build here, lose it here" caption="Blue's corner is primed. Orange tops up the edge next to it." turn="o" tap="1,2" reply="1,1" after="Your cell was primed too, so blue set off both." static="Orange adds a second orb beside the primed blue corner. Blue bursts the corner, which sets off the orange cell in blue's colour." >}}
b1 o1 .  .  /
.  .  .  .  /
.  .  o1 .  /
.  .  .  b1
{{< /board >}}

Orange had just made a strong primed edge. One orb later it was a blue chain.

**The fix:** next to a primed enemy cell you have three good choices. Burst into it first, if you can. Leave it alone. Or make sure that when it goes off, a primed cell of yours nearby can take everything back.

## 4. Bursting because you can (26.9%)

It is satisfying, and it is usually wrong. Here orange has a primed corner and nothing to hit.

{{< board title="A burst that hits nothing" caption="The corner is ready. Should it go?" turn="o" tap="1,1" after="You spent a primed corner and got two loose orbs for it." static="Orange bursts the corner into two empty cells. Nothing is captured, and the corner is now empty." >}}
o1 .  .  .  /
.  .  .  .  /
.  .  b1 .  /
.  .  .  b1
{{< /board >}}

Before the burst, blue had to respect that corner. Now there is nothing there to respect, and blue has a free turn.

**The fix:** burst for a reason. Good reasons are capturing something, breaking up an enemy chain, or starting one of your own. "It was ready" isn't one of them.

## Three things that are not mistakes

**Playing in the middle.** Middle cells are slow, since they need four orbs. They also reach in four directions, and a bot that preferred them won 57.6% against the original. On the small 6 × 4 board the advantage disappears.

**Spreading orbs around.** You will read that scattered single orbs are weak. They are, and that is the point. A lone orb gives your opponent nothing to work with. The bot that opened new cells instead of stacking won 58.1%.

**Ignoring corners.** Having no preference for corners at all didn't hurt the bot on 9 × 6. Actively *avoiding* them did. Take a corner when it suits you and don't go out of your way for one. [Part 2](/blog/chain-reaction-winning-strategies-corners-edges-and-cascades/) looks at this in more detail.

## If you only change one thing

Look at the whole board before you touch it. Three of the four real mistakes are failures to notice something that was in plain sight: a far-off threat, a winning move, a primed neighbour. None of them needs clever play to fix.

The puzzles in [part 4](/blog/chain-reaction-puzzle-challenges-and-opening-drills/) are good practice for exactly that.
