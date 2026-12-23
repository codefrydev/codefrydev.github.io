---
title: "Chain Reaction strategy: what 100,000 test games say about corners"
linkTitle: "Strategy: what the tests say"
date: 2026-06-08T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "“Always take the corners” is the advice every guide repeats. We played over 100,000 matches on the game's own rules to check it, and found four habits that win more often."
postType: "engineering"
topic: chain-reaction
part: 2
lead: true
interactive: "Playable board"
coverAlt: "Bars of different lengths built from orange discs, with one far longer than the rest"
takeaways:
  - "Taking the biggest capture on offer beats random play **97%** of the time. Taking corners first beats it 55% of the time."
  - "Checking your opponent's best reply before you move wins **77%** of matches against a bot that doesn't."
  - "When nothing is worth bursting, open a new cell instead of stacking on an old one."
  - "Corners matter on small boards and hardly at all on the classic 9 × 6."
categories:
  - Games
  - Strategy
tags:
  - Chain Reaction
  - Strategy
  - Browser Games
next:
  - chain-reaction-common-blunders-and-how-to-spot-traps
  - chain-reaction-puzzle-challenges-and-opening-drills
  - chain-reaction-endgame-comebacks-and-board-control
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

Look up how to win at Chain Reaction and you will be told to grab the corners. A corner needs only two orbs to burst, and only two cells can attack it. It sounds right. Our own in-game help says it.

We wanted to know if it was true. The game has no luck in it, so it is easy to test: give two bots different habits, let them play thousands of matches, and count who wins.

## How we tested

We used the rules code from [our browser version](/projects/chain-reaction/) and checked it move by move against the live game before running anything. Each simple bot below follows **one rule and nothing else**. If its rule doesn't apply, it plays at random. Every pairing played 3,000 matches on the classic 9 × 6 board, and each side went first half the time.

## One rule against no plan at all

Start with the easiest opponent there is, a bot that places orbs anywhere legal.

{{< bars title="How often one simple rule beats random play" sub="3,000 matches each on 9 × 6" unit="%" max="100" ref="50" reflabel="50%: no better than guessing" rowhead="Rule" valuehead="Matches won" >}}
Always take the biggest capture | 97.1 | *
Never sit beside a primed enemy | 56.4
Corners first, then edges | 55.2
{{< /bars >}}

Corners first is barely better than having no plan. Playing safe is about the same. The rule that matters is the blunt one: **if you can capture something, capture as much as you can.**

Put the rules against each other and the gap is just as wide. The capturing bot beat the corner bot in 97.5% of matches.

So do corners help at all? A little, and it depends on the board. We took the game's hardest bot and changed only how much it likes corners.

| Change to the Master bot | Wins on 6 × 4 | Wins on 9 × 6 |
| :--- | :--- | :--- |
| Avoids corners | 39% | 45% |
| Likes corners twice as much | 48% | 46% |
| Likes corners four times as much | 38% | 42% |
| Prefers the middle instead | 47% | 57% |

Fifty per cent would mean the change made no difference. Avoiding corners hurts on the small board, where four corners are a sixth of all the cells. On 9 × 6 it costs much less, and a bot that prefers the *middle* did better than the original. Chasing corners too hard is as bad as ignoring them.

The opening square matters even less. When Master bots started in a corner, the first player won 47% of matches. From the middle it was 55%. For the Tactical bots it was the other way round.

## Habit 1: check their best reply

This is the one to learn. Capturing is powerful, but the biggest capture isn't always safe. Try it here:

{{< board title="The best capture on the board" caption="Orange to move. The marked cell takes eight orbs, more than any other move." turn="o" tap="2,2" reply="1,1" after="Eight orbs up, and it lost on the spot." static="Orange captures eight orbs. Blue then sets off the top left corner, and six waves later orange has nothing left." >}}
b1 b1 o1 o1 /
b1 o3 b3 b1 /
o2 b1 b1 .  /
o1 o2 b2 b1
{{< /board >}}

The capture spread orange across the board in primed and nearly primed cells, right beside a blue corner that was ready to go. Blue needed one orb.

We built a bot that does one extra thing. Before it moves, it works out the most its opponent could capture in reply, and subtracts that. Against the Master bot, which only counts its own gains, it won **76.8%** of 7,000 matches. Nothing else we tried came close.

You can do this by hand:

1. Pick the move you want to make.
2. Imagine the board afterwards. Which enemy cells are primed, and which of them touch your cells?
3. If one of them would run through a line of your primed cells, choose something else.

It feels slow for a few games. Then you start seeing the danger without looking for it.

## Habit 2: open new cells

Every turn you either add to a cell you own or start a new one. Most people like building up. A fuller cell looks stronger.

We gave the Master bot one change: when it isn't going to burst anything, it prefers an empty cell. That version beat the original 58% of the time on 9 × 6 and **71%** on 6 × 4.

The reason is what your opponent sees. A cell with one orb is a poor target, because taking it gives them little and starts nothing. A row of cells you have filled to the brim is a fuse with your name on it, and anybody can light it.

## Habit 3: don't fire early

A primed cell is a threat whether or not you use it. Your opponent has to play around it. Set it off into empty space and the threat is gone, and all you have to show for it is a few single orbs.

The bot that bursts a cell the moment it can won only 27% of its matches. Hold on until the burst takes something, breaks up a threat, or starts a longer chain.

## Habit 4: count what is left

A match on 9 × 6 lasts about 95 turns, and that number [hardly changes](/blog/chain-reaction-board-sizes-small-grid-vs-large-grid-tactics/) however well people play. What changes along the way is how far a burst travels. In the first 30 turns, almost none run for five waves. By turn 90 half of them do.

From then on, stop thinking about territory. Ask one thing before every move: *does this give them the chain?* If the answer is no, any quiet move will do. You are waiting for them to run out of safe squares before you do.

## A checklist for each turn

1. **Can I win now?** Check every primed cell you own, including ones far from the action.
2. **What could they do to me?** Find their primed cells and follow each chain in your head.
3. **What is my biggest capture that survives their reply?** Play that.
4. **Nothing worth taking?** Open a new cell that isn't beside a primed enemy.

## What these tests can't tell you

Bots are not people. Ours look one move ahead and never get bored, and a friend across the table will do things no bot would. A small edge in the tables above, say 53%, is something you would never notice in a real match. A big one, like 97% or 77%, you will feel in your first game.

Now try the checklist. This is the Master bot from the real game.

{{< demo kind="versus" size="9x6" title="Beat the bot on the classic board" >}}Switch to Master once you are winning.{{< /demo >}}
