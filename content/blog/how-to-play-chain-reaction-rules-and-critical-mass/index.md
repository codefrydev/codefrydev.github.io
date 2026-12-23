---
title: "How to play Chain Reaction: the rules, with a board you can try"
linkTitle: "How to play: the rules"
date: 2026-06-01T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Chain Reaction takes a minute to learn. Set off your first explosions on a live board, see why corners burst at 2 orbs and the middle at 4, then play a full game against the bot."
postType: "tutorial"
topic: chain-reaction
part: 1
interactive: "Playable board"
coverAlt: "A grid of orange discs and blue rings with one corner cell bursting into its neighbours"
takeaways:
  - "Take turns adding one orb to an empty cell or a cell you already own."
  - "A cell bursts when it holds as many orbs as it has neighbours: **2** in a corner, **3** on an edge, **4** in the middle."
  - "A burst sends one orb to each neighbour and turns those cells your colour. That can set them off too."
  - "The last player with orbs on the board wins."
categories:
  - Games
  - Tutorials
tags:
  - Chain Reaction
  - Board Game
  - Browser Games
next:
  - chain-reaction-winning-strategies-corners-edges-and-cascades
  - chain-reaction-common-blunders-and-how-to-spot-traps
  - chain-reaction-online-play-with-friends-no-ads
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

Chain Reaction is a board game about knowing when to stop building and start a fire. You place orbs one at a time. Cells fill up. Then somebody adds one orb too many, and half the board changes colour.

There are no dice and no hidden cards. Everything that happens follows from one rule, and the quickest way to learn it is to break something.

{{< board title="Set off a corner" caption="You are orange. Orange orbs are solid discs, blue orbs are rings." turn="o" tap="1,1" after="Both blue cells next to the corner now belong to you." static="Adding an orb to the marked corner makes it burst. One orb goes to each neighbour, and both become orange." >}}
o1 b1 .  .  /
b1 .  .  .  /
.  .  .  b1 /
.  .  b1 .
{{< /board >}}

The corner held one orb and could not hold two. So it burst, threw one orb at each of its two neighbours, and took them both.

## The one rule: critical mass

Every cell can hold a certain number of orbs. That number depends only on how many cells touch it, counting up, down, left and right. Diagonals never count.

| Where the cell is | Neighbours | Holds safely | Bursts on |
| :--- | :--- | :--- | :--- |
| Corner | 2 | 1 orb | the 2nd orb |
| Edge | 3 | 2 orbs | the 3rd orb |
| Middle | 4 | 3 orbs | the 4th orb |

The number of orbs that sets a cell off is called its **critical mass**, and it always equals the number of neighbours. That is why a burst works out neatly: a cell with four neighbours needs four orbs to go off, and has exactly one to give to each.

A cell that is one orb short is **primed**. On the boards here, primed cells have an outline and pulse slightly. They are the only cells that matter this turn, so get into the habit of spotting them.

## How one orb becomes a chain

When an orb lands in a neighbouring cell it counts like any other orb. If that cell was primed, it bursts as well. Here all three orange cells are primed. Drop one orb in the corner and watch the order they go in.

{{< board title="Three primed cells in a row" caption="One orb, several explosions." turn="o" tap="1,1" after="Each burst pushed the next cell over its limit." static="The corner sets off the edge, the edge sets off the middle, and the middle scatters four orbs into blue." >}}
o1 o2 .  .  /
.  o3 b2 .  /
.  b2 b1 .  /
.  .  .  b1
{{< /board >}}

The explosions happen in waves. Everything that is ready to burst goes off at the same moment, all the orbs land, and only then does the game check what is ready next. You will see chains described as "×3" or "×8": that is the number of waves.

## What you can and can't do on your turn

You add exactly one orb. It can go in:

- any empty cell, or
- any cell that already has your orbs in it.

You can never place an orb in an opponent's cell. The only way to take one is to burst something next to it. When that happens every orb in the cell changes sides, not just the new one, so a cell your opponent has carefully filled to three becomes *your* cell holding four. It then bursts for you.

That reversal is the heart of the game. A strong-looking cell is only strong while it is out of reach.

## How a match is won

Once every player has had a turn, anyone left with no orbs is out. The last one standing wins, and the match ends the moment a single colour is left, even halfway through a cascade.

Two details catch people out:

1. **You are safe on your first turn.** The person who moves first can't wipe out the second player before they have placed anything.
2. **A bursting cell empties completely.** If several neighbours explode into it at once, a cell can end up holding more than its critical mass. In our browser version the extra orbs are lost when it goes off. It rarely changes the result, but it does mean orbs can disappear. ([Part 8](/blog/chain-reaction-facts-math-and-graph-theory-behind-the-game/) has the maths.)

## What a match feels like

On the classic 9 × 6 board a match lasts about 95 turns, and very little seems to happen for most of them. Players fill the edges, prime a few cells and trade small bursts. Then the board runs out of room. In our tests the longest chain in a typical two-player match ran for around 20 waves, and it usually came near the end.

So don't worry if you are behind at the halfway point. In thousands of simulated matches, the eventual winner had usually been [losing badly at some stage](/blog/chain-reaction-endgame-comebacks-and-board-control/).

## Play one now

This is a full match on the small board against the same bot as the real game. It takes about two minutes.

{{< demo kind="versus" size="6x4" title="You against the bot" >}}Start on Rookie if it's your first time.{{< /demo >}}

## Three things to try first

You don't need a strategy guide for your first few matches. These are enough:

1. **Don't sit beside a primed enemy cell.** It can burst into yours next turn and take it.
2. **Before you place, find their best move.** Most lost games come from not looking.
3. **When nothing is worth bursting, open a new cell** instead of topping up one you have. Tall stacks make good targets.

When you want more, [part 2](/blog/chain-reaction-winning-strategies-corners-edges-and-cascades/) tests the usual advice against tens of thousands of games. Some of it didn't survive.

## Questions people ask

### Is there any luck in Chain Reaction?

None. The same moves always give the same result. The only random part is who goes first, which our version shuffles at the start of each match.

### How many people can play?

Two to eight, sharing one screen or each on their own device in [Chain Reaction Online](/blog/chain-reaction-online-play-with-friends-no-ads/). You can also play alone against one to seven bots.

### Does it matter who starts?

Less than you would expect, and it depends on the board. On 9 × 6 the first player won between 46% and 54% of our test matches. On the small 6 × 4 board, going second is better. [Part 5](/blog/chain-reaction-board-sizes-small-grid-vs-large-grid-tactics/) explains why.

### Why does the game stop in the middle of an explosion?

Because it would never finish. Once one player owns everything on a crowded board, the orbs can keep knocking each other loose for ever, so the match ends as soon as there is a winner.
