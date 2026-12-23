---
title: "How to come back in Chain Reaction when you have almost nothing left"
linkTitle: "Comebacks and endgames"
date: 2026-12-20T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "In three out of four matches between strong bots, the winner had fallen below 20% of the orbs. Watch one do it from 7%, and learn why big leads in Chain Reaction burn so well."
postType: "tutorial"
topic: chain-reaction
part: 7
interactive: "Match replay"
coverAlt: "A line showing one player's share of the board collapsing to almost nothing and then shooting up to win"
takeaways:
  - "Holding 85% of the orbs at halfway wins only **64%** of matches between strong players."
  - "The lead changes hands about 11 times in a typical match."
  - "When you are behind: stay alive, keep something primed next to their biggest cluster, and wait."
  - "When you are ahead: empty your own primed cells before someone else does it for you."
categories:
  - Games
  - Strategy
tags:
  - Chain Reaction
  - Strategy
  - Board Game
next:
  - chain-reaction-puzzle-challenges-and-opening-drills
  - chain-reaction-facts-math-and-graph-theory-behind-the-game
  - chain-reaction-common-blunders-and-how-to-spot-traps
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

You have four orbs. They have fifty. In most games this is where you shake hands and set up again.

Don't. We recorded 3,000 matches between two Master bots and tracked how the orbs were shared after every turn. In **75%** of them, the bot that went on to win had been below 20% at some point after the opening. In 38% it had been below 10%.

Here is a match of that kind, played by two Tactical bots. Orange builds a lead, loses it in a single move at turn 40, and by turn 78 is down to 7% of the orbs. Press Play, or drag the slider to find the moment it goes wrong.

{{< demo kind="replay" size="9x6" title="From 7% to a win in nineteen turns" start="78" moves="5 0 48 53 48 48 5 48 5 48 5 48 48 36 48 36 49 0 42 53 36 53 48 52 0 53 0 53 5 53 5 5 48 5 48 11 48 5 48 51 0 5 0 5 0 2 0 3 0 3 1 4 1 5 3 5 0 3 0 3 0 9 13 8 12 1 12 14 6 18 9 0 22 0 23 25 17 15 11 13 17 12 20 0 15 48 30 48 18 53 44 41 29 47 45 41 26" >}}The line is orange's share of all the orbs. The dashed line is an even split.{{< /demo >}}

## A lead is worth less than it looks

This is how often the player who was ahead went on to win.

| Share of the orbs | At halfway | At 75% of the match | At 90% of the match |
| :--- | :--- | :--- | :--- |
| 55% to 65% | 53% | 57% | 57% |
| 65% to 75% | 55% | 60% | 62% |
| 75% to 85% | 58% | 65% | 71% |
| Over 85% | 64% | 73% | 85% |

At halfway, a small lead is a coin toss. Even with more than 85% of the orbs you lose one match in three. Rookie bots show the same pattern, so it isn't about skill. It is built into the rules.

A cell that is one orb from bursting is both the strongest and the weakest thing you can own. To get ahead you need a lot of them. Once you have a lot of them they touch each other, and then your whole position is one long fuse. The other player needs only one orb in the right place.

In a typical match the lead changes hands **eleven times**, and the biggest single turn moves more than half of all the orbs from one side to the other.

## When you are behind

### Survive first

With only a few orbs, being wiped out is the only thing that can hurt you. Everything else is recoverable. Keep two groups that can't be reached by the same chain, even if one of them is a single orb in a far corner.

### Stop feeding the fight you are losing

Each orb you add next to a stronger enemy is likely to end up theirs. Move away. A quiet orb on the other side of the board does more for you.

### Build the match, not the bonfire

They have already built the bonfire. You need one primed cell touching it. Look for the biggest connected group of primed enemy cells, then get a cell of your own primed right beside it, on a side they aren't watching.

A corner is good for this. It takes two orbs to prime and fire, and only two cells can attack it.

{{< board title="One spark is enough" caption="Orange has a single orb left. Blue has 25. Orange to move." turn="o" tap="1,1" after="All twenty-five blue orbs changed sides in one turn." static="Orange bursts its last corner into a line of primed blue cells. The chain runs across the whole board and blue is wiped out." >}}
o1 b2 b2 b1 /
b2 b3 b3 b2 /
b1 b3 b2 .  /
b1 .  b2 b1
{{< /board >}}

### Then wait

This is the hard part. If your spark is ready but the chain only takes a few cells, leave it. Every turn they add an orb, and the pile next to your match gets bigger. Fire when the chain wins, or when they are about to take the cell away from you.

## When you are ahead

Leading is uncomfortable once you know all this, and it should be. Three habits help.

**Let the pressure out.** If you own five primed cells in a row and there is nothing to capture, burst one end on purpose. You will lose a little ground. You will also turn a fuse into a scatter of ones and twos that nobody can light.

**Hunt the last orbs.** A nearly beaten opponent with one orb beside your cluster is more dangerous than one with ten orbs somewhere else. Before anything else, ask which of their orbs could reach you, and deal with that one first.

**Check their best reply every turn.** This is the habit that [won 77% of matches](/blog/chain-reaction-winning-strategies-corners-edges-and-cascades/) in our strategy tests. It matters most when you have the most to lose.

## The last ten turns

By now the board is close to full and most bursts run a long way. Forget the score. Two questions decide it:

1. **Do I have a move that wins right now?** Follow every primed cell to the end of its chain. All of them.
2. **If not, what do they win with next turn?** Take that cell, block it, or leave them nothing to burn.

If neither has an answer, play the quietest move you can find and make them go first. [Puzzle 5](/blog/chain-reaction-puzzle-challenges-and-opening-drills/) is a good example of how strong that can be.
