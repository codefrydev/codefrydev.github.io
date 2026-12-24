---
title: "2048 strategy: we tested the three rules everyone repeats"
linkTitle: "Strategy: three rules, tested"
date: 2026-12-23T08:00:00Z
draft: false
description: "Corner, snake, never press up. We gave each rule to a bot and played hundreds of thousands of games. One does nothing by itself, one has a better rival, and one costs you wins."
postType: "engineering"
topic: "2048"
part: 2
lead: true
pick: 4
interactive: "Three puzzles"
coverAlt: "A 2048 board whose numbers shrink with every step away from the 2048 tile in the bottom left corner"
takeaways:
  - "Keeping your biggest tile in a corner does nothing by itself. Keeping **every row and column in order** from that corner took a bot from 0% to 21%."
  - "Looking one tile ahead took it to **75%**."
  - "Never pressing the forbidden key threw away nearly four wins in every ten."
  - "The most dangerous stretch comes just as the 2048 is due. Slow down there."
categories:
  - Games
  - Strategy
tags:
  - "2048"
  - Strategy
  - Puzzles
sources:
  - title: "CNBC (26 March 2014), 19-year-old makes viral game hit in a weekend"
    url: "https://www.cnbc.com/2014/03/26/19-year-old-makes-viral-game-hit-in-a-weekend.html"
    note: "More than 100 million games, about 1% won"
  - title: "Slizkov (2023), Computational bounds for the 2048 game"
    url: "https://arxiv.org/abs/2303.07266"
    note: "Perfect play wins at least 99.969% of games"
  - title: "What is the optimal algorithm for the game 2048? Stack Overflow"
    url: "https://stackoverflow.com/questions/22342854/what-is-the-optimal-algorithm-for-the-game-2048"
    note: "Robert Xiao's answer describes the design behind the stronger program that checked our puzzles"
  - title: "2048 by CodeFryDev, source code"
    url: "https://github.com/codefrydev/2048"
    note: "The rules we tested, and the Auto Play button"
next:
  - 2048-maths-highest-tile-best-score-and-fake-screenshots
  - how-to-play-2048-rules-merging-and-new-tiles
  - chain-reaction-winning-strategies-corners-edges-and-cascades
params:
  relatedGames:
    - "2048"
---

In March 2014, seventeen days after 2048 came out, its maker said people had played it more than 100 million times. They had won about 1% of those games.

Nine years later, Alexey Slizkov proved that perfect play wins at least 99.969% of them.

So nearly every game of 2048 that anyone has ever lost could have been won. The tiles weren't to blame. What were the other 1% doing?

Ask around and you'll hear three rules. Keep your biggest tile in a corner. Line the others up behind it in a snake. Never press the key that would pull it out. We gave each rule to a bot and counted.

## How we tested

Our test program plays by the same rules as [our 2048](/2048/). We compared the two on 240,000 pushes and found no differences. We tuned each bot for the habit it was given, so every rule had a fair chance to shine. Then it played fresh games: 100,000 for the quick bots, 20,000 for the ones that look one tile ahead, and 1,200 for the slow one that looks two ahead.

Every board on this page builds from the **bottom left** corner. That makes *up* the awkward key.

## Rule 1: keep your biggest tile in a corner

Here is a bot learning one habit at a time.

{{< bars title="Games that reach 2048" sub="Each habit is added to the ones above it" unit="%" max="100" rowhead="Habit" valuehead="Games won" >}}
Join tiles whenever you can | 0
… and line up equal tiles | 0
… and keep the biggest in the corner | 0
… and keep every row and column in order | 21 | *
… and look one tile ahead | 75 | *
… and look two tiles ahead | 95 | *
{{< /bars >}}

The corner did next to nothing. That bot won about one game in ten thousand. When we told a bot to guard the corner *at all costs* it got worse, and its typical score fell from 6,064 to 4,880.

The fourth habit is the one that changes everything. We call it the staircase. Start at your corner and read along any row, or up any column. **The numbers should never get bigger.**

{{< tileboards caption="The same ten tiles, with the 512 in the corner both times. The left board is easy to play. On the right, small tiles are trapped behind large ones." >}}
In order | stairs | 2 . . . / 8 4 . . / 64 32 8 . / 512 256 64 4
Out of order | none | . . . 4 / 64 8 . 32 / 4 256 2 8 / 512 64 . .
{{< /tileboards >}}

A tile can only join its own equal. When the board is in order, a small tile sits near other small tiles and soon finds a partner. Behind a big tile, it waits, and while it waits it takes up one of your sixteen squares.

So the corner isn't the point. It's just where the staircase starts.

## Rule 2: line them up in a snake

Most guides draw a snake. The biggest tiles run along the bottom row, and the next row runs back the other way, so the whole board becomes one long queue.

{{< tileboards caption="Nine tiles, arranged both ways. Only the third row is different." >}}
Staircase | stairs | . . . . / 2 . . . / 32 16 8 4 / 512 256 128 64
Snake | snake | . . . . / 2 . . . / 4 8 16 32 / 512 256 128 64
{{< /tileboards >}}

It's a good plan. In our tests it wasn't the best one.

| Games won | No looking ahead | Looking one tile ahead |
| :--- | :--- | :--- |
| **Staircase** | **21%** | **75%** |
| Snake | 9% | 67% |

We think the snake is too strict. It has one right place for every tile, and new tiles land at random. In a staircase most tiles can fit in two ways, along the row or up the column, so it copes better when something turns up in the wrong place. The gap shrinks as a player looks further ahead, so if the snake suits you and you play carefully, it isn't costing you much.

## Rule 3: never press up

This one gets repeated like a law. With your biggest tile in the bottom left, *up* might lift it out, and a new tile might drop into its place.

So we took the bot that looks one tile ahead, gave it three attitudes to that key, and tuned each version separately.

{{< bars title="One bot, three attitudes to the up key" sub="20,000 games each" unit="%" max="100" rowhead="Attitude" valuehead="Games won" >}}
Press it whenever it's the best move | 75 | *
Press it only if the corner tile stays put | 64
Never press it unless nothing else moves | 47
{{< /bars >}}

Obeying the rule threw away nearly four in every ten of its wins. Left to itself, the bot pressed *up* about once every nine moves.

What the rule misses is that *up* is often harmless. If your left-hand column is full and nothing in it can join, the corner tile has nowhere to go.

{{< tiles title="A safe up" caption="The left column is full: 8, 16, 64, 256, and no two alike." press="up" prompt="Press up and watch the 256." after="It never moved. The new tile can only land somewhere on the right." static="Pressing up slides the tiles on the right. The full left column stays exactly where it is." >}}
8   4   .  . /
16  8   2  . /
64  16  4  . /
256 128 32 4
{{< /tiles >}}

When the column has a gap, the corner opens up and the new tile might land in it. How likely is that? Count the empty squares after the push. With ten of them it's a 1 in 10 chance. With two it's 1 in 2. So if you're going to need *up*, use it while the board is roomy. Don't save it for an emergency.

Even then, it isn't the end. We took 1,040 positions with a 512 or a 1024 in the corner and forced one press of *up*. When it lifted the corner tile, the bot's chance of winning fell from 78% to 67%. That's a bad press, but nowhere near a lost game.

## The habit worth more than all three

Go back to the first chart. Keeping order took the bot from nothing to 21%. Looking one tile ahead took it from there to 75%.

You can do it by hand. Before you press, ask two things:

1. **Where could the new tile land?**
2. **Wherever it lands, will I still have a key I'm happy to press?**

On an open board you can skip it. With three or four empty squares left it's the whole game, and there are only three or four places to check.

The next three positions come from games that our own Auto Play button lost while we were testing it. In each of them, one key press decided it.

{{< tiles title="1. Two keys, one survivor" caption="One empty square. Only *right* and *up* do anything." answer="up" odds="up:100 right:0" prompt="Which one keeps you alive?" right="Yes. The 128 climbs up beside the other 128 and the whole board unzips. Keep going: you are about five presses from 2048." wrong="Auto Play chose that too. It leaves a beautiful board." static="Up wins. It lifts the 128 on the right to sit beside another 128, which starts a chain all the way to 2048. Right fills the last square with nothing to match, and the game is over at once." >}}
8    4   2   . /
16   32  16  4 /
32   64  128 64 /
1024 512 256 128
{{< /tiles >}}

The tidy key is the fatal one, and the forbidden key wins the game.

{{< tiles title="2. The same join, two ways" caption="*Up* and *down* both join the 4s on the left, for the same 8 points." answer="up" odds="up:89 down:0" prompt="Same join, same points. Does it matter?" right="It does. Now the two 32s sit side by side, so there is something to press next." wrong="Same join, same points. But look at where the only gap was, and what surrounds it." static="Up survives 89% of the time, because it brings two 32s side by side. Down loses at once: the new tile lands in the only gap and nothing matches." >}}
4   16  4   2 /
4   32  8   4 /
32  64  128 16 /
512 256 32  64
{{< /tiles >}}

Two keys can make the same join and leave different boards behind. When the board is nearly full, look past the join to what will be sitting next to what.

{{< tiles title="3. A thousand points on a plate" caption="*Left* or *right* joins the 512s for 1,024 points. Would you?" answer="down" odds="down:95 up:56 left:24 right:22" prompt="Four keys work. Which one would you press?" right="Right. Look at the third row now: 32, 32, 64, 128. Press left and keep pressing it." wrong="There is a better key. Joining the 512s leaves the small tiles in a tangle. Look at what the third row could become." static="Down is best, even though it scores nothing. It lines up 32, 32, 64, 128 in the third row, ready to fold into a 256. Joining the 512s first wins only about one game in four." >}}
2   16  2   32 /
4   32  8   128 /
32  128 64  . /
512 .   512 2
{{< /tiles >}}

The greedy key is worth 1,024 points and loses three games in four. The quiet one scores nothing and wins nineteen in twenty.

The percentages come from a stronger program, one that wins 95% of its games, playing on 800 times from each choice.

## What our Auto Play button got wrong

When we started writing this, our Auto Play button won 47.5% of its games. We watched it play 52,784 of them, and in half of those games the last key it pressed was fatal, when another key was certain to keep the game going.

The reason was in its code. It judges a board by how neatly the big tiles are stacked. When it looked ahead and saw a board with no moves left, it judged that one in exactly the same way. Nobody had told it that dead is worse than untidy.

So we told it, and that alone took it to 58%. It had also been checking only six of the empty squares, picked at random. Once it looked at all of them, it won 68%. [The button in the game](/2048/) works that way now, and you can still run the old one [below](#run-the-tests-yourself) to compare.

It's an easy mistake to recognise. You protect the corner, you keep the bottom row beautiful, and you lose with a lovely board.

## Where games are lost

{{< curve title="How dangerous each stage of the game is" sub="Staircase bot, no looking ahead, 400,000 games. Each point is the share of games still going that are lost in the next 30 moves or so" x="All the tiles added up" y="Games lost" unit="%" ymax="20" xmax="2560" xticks="0 512 1024 1536 2048 2560" yticks="0 5 10 15 20" marks="1024:1024 due|2048:2048 due" rest="Move along the line to read it." read="Around a total of {x}, {y}% of games are lost within the next 30 moves." alt="A line that rises in waves. It stays near zero until a total of 512, has small peaks just after 1,024 and 1,600, and its highest peak, 17 percent, just after 2,048." note="A game that makes a 2048 carries on, so the line continues past the win." >}}
32|0.0 96|0.0 160|0.0 224|0.0 288|0.0 352|0.0 416|0.1 480|0.1 544|0.2 608|0.7 672|0.8 736|0.7 800|0.7 864|1.3 928|1.3 992|1.4 1056|2.3 1120|4.9 1184|4.4 1248|4.2 1312|2.5 1376|2.7 1440|2.1 1504|2.0 1568|2.8 1632|5.5 1696|4.9 1760|4.7 1824|4.0 1888|6.0 1952|5.6 2016|8.2 2080|12.4 2144|17.2 2208|12.4 2272|8.5 2336|8.6 2400|7.9 2464|4.5 2528|3.4
{{< /curve >}}

The danger comes in waves. It builds until a big join is due, then drops once the join is made. Just before a 2048 you may be holding a 1024, a 512, a 256, a 128 and a pocketful of smaller change, and none of it can join until the last little pair turns up. ([Part 3](/blog/2048-maths-highest-tile-best-score-and-fake-screenshots/#your-board-is-counting-in-binary) shows why no amount of skill avoids that.)

Three in ten of the bot's losses came with a total between 1,984 and 2,304. That's a stretch of about 145 moves in a game of a thousand.

So when you see 1024, 512 and 256 on the board together, stop playing fast.

## A checklist for each press

1. **Does this keep my rows and columns in order?** Numbers shrink as you move away from the corner.
2. **Wherever the new tile lands, will I have a good key?** Check when there are four empty squares or fewer.
3. **Is a small tile about to be trapped behind a big one?** Dig it out first.
4. **Do I need *up*?** Press it when the left column is full, or while the board is still roomy.
5. **Can the big join wait?** It usually can. Line up the small tiles first.

## Run the tests yourself

These are the same bots, playing in your browser. *Random keys* and *Corner at all costs* will keep you waiting a long time for a win.

{{< demo kind="t48-lab" title="Pick a player and let it run" >}}The bars show how many of its games got that far.{{< /demo >}}

## What bots can't tell you

A bot doesn't get bored at move 600. Ours press the right key every time the rule says so, and you won't. A rule that's slightly weaker but easy to follow can serve you better than a clever one you keep forgetting.

So if *never press up* stops you pressing it by accident, use it for your first week. Then let it go.
