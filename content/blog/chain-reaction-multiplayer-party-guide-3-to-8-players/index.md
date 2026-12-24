---
title: "Chain Reaction with 3 to 8 players: why the match never gets longer"
linkTitle: "Playing with 3 to 8 people"
date: 2026-06-28T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Add six more players and a Chain Reaction match still lasts about 95 turns. Here is what that does to your chances, when people get knocked out, and how to host a good game."
postType: "engineering"
topic: chain-reaction
part: 6
coverAlt: "A crowded board with orbs in eight colours"
takeaways:
  - "A Classic match lasts about 95 turns with two players and about 95 with eight. More people means fewer turns each."
  - "Nobody is safe and nobody is out for long: over 80% of eliminations come in the last quarter."
  - "With eight players, nine matches in ten have a burst that knocks out two or more people at once."
categories:
  - Games
  - Tutorials
tags:
  - Chain Reaction
  - Multiplayer
  - Strategy
next:
  - chain-reaction-online-play-with-friends-no-ads
  - chain-reaction-endgame-comebacks-and-board-control
  - chain-reaction-board-sizes-small-grid-vs-large-grid-tactics
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

Most board games drag when you add people. Chain Reaction doesn't. We simulated 2,500 matches at every table size from two to eight on the Classic 9 × 6 board, and the length of the match did not move.

| Players | Total turns | Turns you get | First player out at turn | Matches with a double knockout |
| :--- | :--- | :--- | :--- | :--- |
| 2 | 95 | 48 | 95 | 0% |
| 3 | 95 | 32 | 90 | 23% |
| 4 | 95 | 24 | 80 | 47% |
| 5 | 95 | 19 | 71 | 60% |
| 6 | 95 | 16 | 64 | 74% |
| 7 | 95 | 14 | 59 | 85% |
| 8 | 95 | 12 | 58 | 91% |

The board decides when a match ends, [not the players](/blog/chain-reaction-board-sizes-small-grid-vs-large-grid-tactics/). It gains one orb per turn no matter whose turn it is, and once it holds about 93 it can't settle any more. With eight people sharing the same 95 turns, you get about twelve.

Twelve decisions. That changes how you should make them.

## You are competing for one moment

In a two-player match you spend half the turns. You can plan a chain, protect it, and set it off when you like.

With eight, the board goes from quiet to explosive while you are waiting. The big burst near the end is on offer to whoever happens to be up when the time comes. You can't choose to be that person. What you can do is still be there, with something primed, when it is your turn.

So the goal for the first ten of your twelve turns is simple: **stay on the board in more than one place.**

## How people actually get knocked out

It's rarely a duel. Someone sets off a chain aimed at one neighbour, it keeps running, and it takes out a player on the far side who was minding their own business. With four players, nearly half of all matches have a burst that removes two people at once. With eight, it is nine in ten.

That suggests three rules.

**Keep two bases.** If all of your orbs are in one group, one chain can end your match. Two groups on opposite sides of the board are much harder to clear.

**Look at who plays right before you.** Whatever they leave primed next to your cells is what you have to deal with. The person after you is dealing with yours.

**Don't pick a fight early.** If two people are trading blows over a corner, let them. Every turn they spend on each other is a turn neither spends on you, and the cells they burst go back to empty.

## Being knocked out isn't boring for long

The usual complaint about elimination games is sitting out. Here it barely comes up. Even with eight players, more than 80% of eliminations happen in the last quarter of the match. The first person out at a table of eight has typically seen 58 of the 95 turns, and the rest are over quickly, because that is when everything is exploding.

## What to do with your twelve turns

1. **Turns 1 to 3: claim space.** Put single orbs in quiet areas, away from other people's first moves. Don't stack them.
2. **Turns 4 to 8: get ready.** Prime a cell or two on the outside of your groups, where you can reach something. Avoid long lines of primed cells. They are the first thing a passing chain will find.
3. **Turns 9 onwards: look for the big one.** The board is close to the limit now. Before every turn, follow each primed cell you own to the end of its chain. One of them may clear half the table.

If you can't win this turn, ask who could win on theirs, and take away the cell they need. At a full table that is often the most useful thing you can do.

## Hosting tips

- **Three or four people:** the Classic 9 × 6 board gives everyone 24 to 32 turns, which is enough to recover from a bad start.
- **Five to eight:** pick Large, 12 × 8. It holds nearly twice as many orbs, so an eight-player match gives everyone about 22 turns instead of 12.
- **On one screen:** choose Custom Match, then Pass & Play, and set the number of players. Let everyone pick a colour first. It saves a lot of "wait, which one am I?"
- **On separate devices:** use [Chain Reaction Online](/blog/chain-reaction-online-play-with-friends-no-ads/). Turn on the 30-second timer for bigger groups.
- **Short of a player?** Fill the seat with a bot. In the browser version you can mix people and bots, and set each bot's level.
- **Turn order is shuffled** at the start of each match, so there is no need to argue about who goes first.

## Does the best player still win?

Usually, yes. We expected big tables to turn into a lottery, so we sat one Master bot down with a group of Rookies and counted.

{{< bars title="How often one strong player beats a table of beginners" sub="One Master bot against Rookies on 9 × 6, at least 7,000 matches each" unit="%" max="100" rowhead="Table" valuehead="Master wins" >}}
2 players | 97.3
3 players | 89.1
4 players | 79.1
6 players | 65.8
8 players | 54.3
{{< /bars >}}

At a table of eight, an even share would be 12.5%. The Master bot won more than four times that. Crowds make the result less certain, but they don't make it random.

There was one oddity. In matches with five or more equal bots, whoever moved second or fourth won more than their share. With eight players it was 17% to 19% each, against about 11% for everyone else. It may be a quirk of how our bots open. The game shuffles the order anyway, so it isn't worth arguing over.
