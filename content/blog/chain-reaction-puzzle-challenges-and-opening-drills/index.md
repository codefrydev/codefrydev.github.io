---
title: "Five Chain Reaction puzzles that get harder than they look"
linkTitle: "Five puzzles to solve"
date: 2026-07-08T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Five playable Chain Reaction puzzles taken from real simulated matches, each with an answer proved by checking every legal move. The last one looks completely lost."
postType: "devlog"
topic: chain-reaction
part: 4
interactive: "Five puzzles"
coverAlt: "Five small game boards in a row, each with one cell outlined"
takeaways:
  - "Every position came out of a simulated match, and we checked every legal move to be sure of the answers."
  - "Two patterns do most of the work: the winning cell is often far from the fight, and the biggest capture is often a trap."
categories:
  - Games
  - Strategy
tags:
  - Chain Reaction
  - Puzzles
  - Strategy
next:
  - chain-reaction-endgame-comebacks-and-board-control
  - chain-reaction-winning-strategies-corners-edges-and-cascades
  - chain-reaction-facts-math-and-graph-theory-behind-the-game
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

We ran thousands of matches between bots and stopped the ones where a single move decided everything. These five are our favourites. In each one you are orange, it is your turn, and there is a clear best answer.

Tap a cell to try it. The board plays your move out in full, so if you are wrong you will see why. Press Reset and go again.

If you are new to the game, [read the rules first](/blog/how-to-play-chain-reaction-rules-and-critical-mass/). They take a minute.

## Puzzle 1: a gentle start

Three of your cells are ready to burst. One of them clears the board.

{{< board title="Win in one move" caption="Orange has 8 orbs. Blue has 15." turn="o" answer="4,3" right="Solved." wrong="Blue is still there, and now it can finish you. Think about which cell touches a primed blue edge." static="The answer is the bottom edge cell, row 4, column 3. It bursts into the primed blue cell beside it, and the chain runs up the left side." >}}
b1 b2 .  b1 /
b2 .  b2 o2 /
b2 b3 o2 o2 /
.  b2 o2 .
{{< /board >}}

**Why it works.** Your other two primed cells are on the right-hand edge, and their chains die out after two or three waves. The bottom one touches a primed blue edge cell. That one touches a primed blue middle cell, which touches two more. Six waves later there is no blue left.

A chain follows primed cells, so look for the end of a line of them. That is where to light it.

## Puzzle 2: six ways to be greedy

Seven of your cells can burst. Six of them capture exactly the same number of orbs: eleven, more than half of what blue has.

{{< board title="Seven bursts, one winner" caption="Orange 12, blue 18. Six of these moves lose the match next turn." turn="o" answer="5,4" right="That’s the one that finishes it." wrong="A big capture, but blue keeps a line of primed cells on the right and wins with it next turn." static="Only the bottom right corner wins. The other six bursts capture eleven orbs and leave blue a winning reply." >}}
o1 o2 b2 .  /
o2 b2 b2 b1 /
b2 .  b1 b2 /
o2 b1 b3 b2 /
o1 o2 o1 o1
{{< /board >}}

**Why it works.** Bursting anywhere on the left runs up the left side and stops. It never reaches the primed blue cells on the right, and they are what blue will use to win. The corner at the bottom right touches that group directly. It takes them first and then works its way round everything else, in twelve waves.

When several moves look equally good, ask which one removes the threat.

## Puzzle 3: the orb behind enemy lines

Blue has twice as many orbs as you do. Your cells on the left can take nineteen orbs in one go. Don't.

{{< board title="A small orb in the right place" caption="Orange 12, blue 25. Look at the whole board before you choose." turn="o" answer="1,4" right="Solved. One forgotten orb, seventeen waves." wrong="Blue still has a primed pair near the top right, and that is all it needs. Which of your cells is next to it?" static="The answer is the lone orange orb in the top right corner. It sets off the primed blue pair beside it and the chain runs for seventeen waves." >}}
o1 o2 b1 o1 /
o2 o1 b3 b2 /
.  b3 .  b1 /
o2 b3 b2 b1 /
o2 b1 b2 b2 /
o1 b2 b2 .
{{< /board >}}

**Why it works.** The orb in the top right looks stranded. It sits next to a primed blue edge, which sits next to a primed blue middle cell, and blue's whole position hangs off those two. Light them from the corner and the chain goes all the way round the board and back.

This is why it pays to leave single orbs lying around. You never know which one will turn out to be the match.

## Puzzle 4: eighteen free orbs

You have six orbs left against twenty-three. One move captures eighteen of them. There are three good answers here, and that isn't one of them.

{{< board title="Too good to be true" caption="Orange 6, blue 23. Two bursts are on offer." turn="o" answer="1,1 3,4 4,1" right="Good. You are still small, and still alive." wrong="That was the trap. You now own a board full of primed cells, and blue has a primed corner next to them." static="Both bursts lose at once. Any of the three quiet moves, in the empty cells, keeps orange in the match." >}}
.  b1 b1 b1 /
b1 b2 o3 b2 /
b2 o3 b2 .  /
.  b3 b1 b1 /
b1 b2 b2 b1
{{< /board >}}

**Why it works.** Take the eighteen orbs and you own most of the board, nearly all of it primed. Blue needs one orb in the right place to take it all back, and it has two cells that do the job. Put a quiet orb in an empty cell instead and the most blue can take from you is four.

Being behind has an advantage. A small position gives the other player very little to burn.

## Puzzle 5: this one looks lost

Five orbs against seventeen. You can burst any of your three bottom cells, and each of them captures five. Every one of those moves loses on the spot. Something else saves you.

{{< board title="Find the only move" caption="Orange 5, blue 17. One legal move out of five keeps you in the match." turn="o" answer="1,2" right="That’s it. Now look at what happens if blue takes the bait." wrong="Blue wipes you out next turn. The answer isn’t near your own cells." static="The answer is the empty cell in the top row, far from orange’s own orbs. If blue captures it, orange can win on the next turn." >}}
b1 .  b1 b1 /
b2 b2 b2 b1 /
b2 b2 b2 b1 /
.  o2 o2 o1
{{< /board >}}

**Why it works.** Blue isn't threatening anything yet. If you could skip your turn, you would be fine. You can't, and four of your five moves hand blue the match. The orb in the top row is the closest thing you have to a pass.

It is also bait. If blue bursts any of the three cells that could take it, the board shifts just enough that *all three* of your bottom cells become winning moves. So blue has to leave it alone and find a waiting move of its own.

Chess players call this zugzwang: the only problem with your position is that you have to move. Chain Reaction is full of it near the end.

## What the puzzles have in common

- **Follow the primed cells, not the big numbers.** In puzzles 2, 3 and 4 the largest capture was the losing move.
- **The answer is often on the other side of the board.** That is true of puzzles 3 and 5, and it is why [tunnel vision](/blog/chain-reaction-common-blunders-and-how-to-spot-traps/) is the most expensive habit we measured.
- **A quiet move can be the strongest one.** If every burst loses, stop bursting.

Want a new position every day? The [browser version](/projects/chain-reaction/) has a Daily Challenge that gives everyone the same starting board. It is the same for both sides, so nobody starts ahead.
