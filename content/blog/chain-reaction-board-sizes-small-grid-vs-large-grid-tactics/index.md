---
title: "Every Chain Reaction match has a timer. The board size sets it"
linkTitle: "Board size and match length"
date: 2026-07-01T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Count the borders between cells and you know how many turns a Chain Reaction match will last. Here is why, who each board size favours, and which one to pick."
postType: "engineering"
topic: chain-reaction
part: 5
coverAlt: "Three boards of increasing size, each filled to the same proportion with orange and blue orbs"
takeaways:
  - "Count the borders between neighbouring cells. That is roughly how many turns the match will last."
  - "A 6 × 4 match takes about 38 turns, 9 × 6 about 95, and 12 × 8 about 180, whoever is playing."
  - "On 6 × 4 it is better to go second. On 9 × 6 it makes little difference."
categories:
  - Games
  - Strategy
tags:
  - Chain Reaction
  - Strategy
  - Board Game
next:
  - chain-reaction-multiplayer-party-guide-3-to-8-players
  - chain-reaction-facts-math-and-graph-theory-behind-the-game
  - why-chain-reaction-is-the-ultimate-2-minute-break-game
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

Choosing a board in Chain Reaction feels like a small decision. It fixes more than anything else you do. The size of the grid tells you how long the match will last, almost to the turn, before anyone has placed an orb.

We noticed it while timing simulated matches on different boards. The numbers came out strangely tidy.

## Count the borders

Look at two cells side by side. There is one border between them. A 9 × 6 board has 93 of these borders, counting across and down.

We played strong bots against each other on six sizes of board, at least 4,000 matches on each, and noted how long the matches ran.

| Board | Borders between cells | Typical match |
| :--- | :--- | :--- |
| 5 × 4 | 31 | 31 turns |
| 6 × 4 (Quick) | 38 | 38 turns |
| 6 × 5 | 49 | 49 turns |
| 7 × 7 (Daily Challenge) | 84 | 86 turns |
| 9 × 6 (Classic) | 93 | 96 turns |
| 12 × 8 (Large) | 172 | 181 turns |

That isn't a rough trend. On the small boards the two numbers are identical. On the big ones the match runs a few turns over, and even that has an explanation: a few orbs get destroyed along the way when a cell overfills, and each one lost buys an extra turn. Count the orbs still on the board when the match ends and you get the number of borders again, on every size.

Skill hardly changes it. On the Classic board, Rookie bots took 97 turns and Master bots took 96. Bots placing orbs at random took 103. The number of players doesn't change it either, as [part 6](/blog/chain-reaction-multiplayer-party-guide-3-to-8-players/) shows.

## Why borders?

Every time a cell bursts, it throws one orb across each of its borders. Once every cell on the board has burst at least once, there is an orb for every border, and the board can no longer sit still. The next chain simply doesn't stop, and whoever started it takes everything.

There is a short proof, and it is a lovely one. We have put it in [part 8](/blog/chain-reaction-facts-math-and-graph-theory-behind-the-game/), with a board you can overload yourself.

You can feel it coming as you play. Early bursts fizzle after a wave or two. Later ones run and run.

{{< bars title="Bursts that run for five waves or more" sub="Two Master bots on 9 × 6, by stage of the match" unit="%" max="70" rowhead="Stage" valuehead="Share of bursts" >}}
Turns 1 to 20 | 0
Turns 31 to 40 | 14
Turns 51 to 60 | 34
Turns 71 to 80 | 42
Turns 81 to 90 | 51
Turns 91 to 100 | 67
{{< /bars >}}

## Work out any board yourself

The custom board in the browser version goes from 4 × 4 up to 25 × 25. To estimate a match:

> Rows × (columns − 1), plus columns × (rows − 1).

For 9 × 6 that is 9 × 5 plus 6 × 8, which makes 93. For 25 × 25 it is 1,200, before counting lost orbs. Bring lunch.

Some matches finish sooner, when one player is wiped out early. About a third of two-player Classic matches do. They almost never run much longer.

## Small boards: every turn is a countdown

A Quick match on 6 × 4 is over in 38 turns, so each player gets about nineteen. Four things follow from that:

- **Corners count.** They are one cell in six here, compared with one in fourteen on the Classic board. A bot that avoided them won only 39% of its matches.
- **Going second is an advantage.** The player who moved first won 39% of matches between Master bots and just 25% between Tactical ones.
- **There is no quiet phase.** You will be in contact within a few turns.
- **Waiting moves are precious.** With so few empty cells, the player who runs out of safe places first usually has to start the fatal chain.

That last point is behind the first-move penalty. If both sides play carefully, a small board fills up in a nearly fixed order, and the turn count decides who has to move when nothing is safe. It swings either way as the size changes. On 6 × 5, a single extra column, the *first* player wins 57% of the time.

So on a small board, count the safe squares that are left. As a rough guide, if an even number remain when it is your turn, you are on course to run out first. Look for a move that uses one up or opens a new one.

## Large boards: build in more than one place

On 12 × 8 a match runs for around 180 turns, and a typical longest chain is 34 waves.

- **Corners stop mattering.** Four cells out of ninety-six don't decide anything.
- **You can lose a whole region and recover.** There is room to start again somewhere else.
- **Lines of primed middle cells are the real weapon**, for whoever sets them off. A long one beside your opponent is a gift to them.
- **Scan in sections.** It is easy to miss a primed cell on a board this big. Look at one quarter at a time.

Going first makes almost no difference at this size. It was 46% to 52% depending on the bots, which is close to a coin toss.

## Which size should you pick?

- **Two people, a few minutes:** 6 × 4. Swap who starts, because it matters.
- **Two people who want a proper game:** 9 × 6. Nobody has a real advantage, and there is time for a comeback.
- **Four or more:** 12 × 8. On anything smaller you will spend more time watching than playing.

{{< demo kind="versus" size="6x4" title="Try the countdown on a small board" >}}You move first here, which is the harder side. Aim to run out of safe moves after the bot does.{{< /demo >}}
