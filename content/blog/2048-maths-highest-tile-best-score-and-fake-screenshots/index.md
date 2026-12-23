---
title: "How to spot a fake 2048 screenshot, and other maths hiding on the board"
linkTitle: "The maths: fakes, limits and scores"
date: 2026-12-23T06:00:00Z
draft: false
description: "The picture on 2048's official page is a fake, and its own numbers prove it. What a score gives away, why no tile can pass 131,072, and how short a game can be."
postType: "engineering"
topic: "2048"
part: 3
interactive: "Screenshot checker"
coverAlt: "A magnifying glass held over the 2048 tile on a crowded board"
takeaways:
  - "A 2048 tile can't exist with a score below **18,432**. The picture on the game's official page shows 12,328."
  - "A finished board and its score tell you exactly how many moves were played, and how many 4s turned up."
  - "The highest tile that can exist is **131,072**. The highest possible score is **3,932,100**."
  - "The shortest game possible is 14 moves."
categories:
  - Games
  - Engineering
tags:
  - "2048"
  - Math
  - Puzzles
sources:
  - title: "gabrielecirulli/2048 on GitHub"
    url: "https://github.com/gabrielecirulli/2048"
    note: "The official page, with the picture and its maker's confession"
  - title: "Slizkov (2023), Computational bounds for the 2048 game"
    url: "https://arxiv.org/abs/2303.07266"
    note: "Perfect play wins at least 99.969% of games, and can always reach 256"
  - title: "Eppstein (2018), Making Change in 2048"
    url: "https://arxiv.org/abs/1804.07396"
    note: "The link between tidy boards, binary and small change"
  - title: "Langerman and Uno (2015), Threes!, Fives, 1024!, and 2048 are Hard"
    url: "https://arxiv.org/abs/1505.04274"
  - title: "Lees-Miller (2017), The Mathematics of 2048: Minimum Moves to Win"
    url: "https://jdlm.info/articles/2017/08/05/markov-chain-2048.html"
    note: "Why a win takes at least 938.8 moves on average"
next:
  - who-made-2048-history-threes-1024-and-a-weekend
  - 2048-strategy-corner-snake-and-the-forbidden-key
  - chain-reaction-facts-math-and-graph-theory-behind-the-game
params:
  relatedGames:
    - "2048"
---

The page where 2048's code lives has a picture of a winning board. There is a 2048 tile, the words "You win!" and a score of 12,328. Underneath, the game's maker owns up. The picture is fake, he says: "I never reached 2048."

He didn't need to tell us. The numbers in the picture give it away, and the same trick works on any screenshot a friend sends you.

## Every tile carries its own receipt

You score only when two tiles join, and you get the number on the new one. So a tile carries the points of every join that went into it.

Build an 8 out of four 2s and you score 4, then 4, then 8. That's 16. Build a 2048 out of nothing but 2s and you score 20,480. There's a pattern: count how many times a 2 has been doubled to reach the tile, and multiply. A 2048 is a 2 doubled ten times, so it's worth ten times 2,048.

Now the 4s. When you join two 2s you score 4 points. When the game *deals* you a 4, you get the same tile and no points. Everything after that is identical, so **every 4 the game deals leaves you exactly four points short.**

If every single tile had been dealt as a 4, a 2048 would be worth nine times itself instead of ten: 18,432. No lucky or unlucky run can take it lower. So a real 2048 tile always comes with a score of at least 18,432, and 12,328 isn't close.

| Biggest tile in the picture | The score can't be lower than | That tile, built from 2s alone |
| :--- | :--- | :--- |
| 512 | 3,584 | 4,096 |
| 1024 | 8,192 | 9,216 |
| **2048** | **18,432** | 20,480 |
| 4096 | 40,960 | 45,056 |
| 8192 | 90,112 | 98,304 |
| 16384 | 196,608 | 212,992 |
| 32768 | 425,984 | 458,752 |
| 65536 | 917,504 | 983,040 |

## Reading a whole game from its last frame

It goes further than catching cheats. Add up what every tile on the board would be worth if it had been built from 2s. Take away the score, divide by four, and you have the number of 4s the game dealt.

From there you can get the number of moves. Half the total of all the tiles, minus the 4s, is how many tiles were dealt. Two of those were there at the start, and every other one cost a move.

{{< demo kind="t48-check" title="Check a screenshot" >}}It opens with the picture from the official page. Load another, or paint in your own board and type the score.{{< /demo >}}

The second example is a game one of our bots played. We know what really happened in it, because we recorded it: 1,900 moves and 168 fours. The checker gets both from the final picture alone.

It can only prove that a picture is false. Someone who has read this article can make a fake that adds up.

## Why no tile can pass 131,072

To make a big tile you need two halves on the board at once. While you build the second half, the first one sits there taking up a square.

Building that second half needs two quarters, and one of those has to sit and wait as well. Then an eighth, then a sixteenth. Every step down costs another square. With sixteen squares, the longest queue you can hold is 65,536, 32,768, 16,384 and so on down to 8 and 4, which is fifteen tiles. The sixteenth square is where one last 4 has to land. It joins the other 4, and the whole queue folds up into a single **131,072**.

After that there's nowhere left to go. The rule works for any board: take the number of squares, add one, and double up that many times.

| Board | Squares | Highest tile possible |
| :--- | :--- | :--- |
| 2 × 2 | 4 | 32 |
| 3 × 3 | 9 | 1,024 |
| **4 × 4** | 16 | **131,072** |
| 5 × 5 | 25 | 67,108,864 |

To be sure, we had a program play every possible game on five tiny boards, up to 2 × 3. The rule held on all of them.

It also means that 2048 is impossible on a 3 × 3 grid. The highest tile that fits there is 1,024, and getting even a quarter of the way is hard.

{{< demo kind="t48-play" size="3x3" title="Try it on nine squares" >}}Same rules, less room. A simple bot of ours makes a 256 about once in eleven games. Can you?{{< /demo >}}

## The perfect game nobody will play

What if you made the 131,072 and kept going until the board was solid? The best you could finish with is 131,072, then 65,536, then 32,768, all the way down to a 4. That board scores **3,932,100**, and nothing can beat it.

It would take 131,052 moves. At one a second, that's a day and a half without sleep. And you would need fifteen or sixteen 4s, each arriving at the one moment it's needed, with a 2 every other time. In a game that long you would normally get about 13,000 of them.

So treat 3,932,100 as a useful fact for arguments. Any 4 × 4 score above it is invented.

## Your board is counting in binary

Slide the tiles any way you like, and the total of all the numbers on the board doesn't change. Joining doesn't change it either, since two 8s and a 16 come to the same thing. Only the new tile adds to it, 2 or 4 at a time. The total is a clock, and you can't stop it.

What you control is how many squares it takes to *hold* that total. The tidiest way is one tile for each power of two it contains, and that is exactly how a number is written in binary.

{{< demo kind="t48-binary" title="The tidiest board for any total" >}}Add a 2 and watch the tiles roll over like the numbers in an odometer.{{< /demo >}}

At 2,046 the tidiest board there could be needs ten tiles: 1024, 512, 256, and so on down to 2. Add one more 2 and they all fold into a single 2048. You have your board back.

That is why the game gets hard in waves. However well you play, the squares fill up just before each big join, and those are the peaks in [our chart of where games are lost](/blog/2048-strategy-corner-snake-and-the-forbidden-key/#where-games-are-lost). The computer scientist David Eppstein studied the same idea in 2018. Holding a total in as few tiles as possible turns out to be the same problem as giving change in as few coins as possible.

## The shortest game possible

A game ends when sixteen tiles fill the board and no two neighbours match. You start with two tiles and gain one per move, so no game can be over before move 14.

Can one really end there? Only if you never join a single pair, and the tiles land in a perfect chessboard of 2s and 4s. We went looking, and found one. All you do is press *down* eleven times and *right* three times.

{{< demo kind="t48-replay" title="Fourteen moves, no points" start=". . . . / 2 . . . / . . . . / 4 . . ." moves="down:0:2 down:9:1 down:5:2 down:1:1 down:10:2 down:6:1 down:2:2 down:11:1 down:7:2 down:3:1 down:2:2 right:1:1 right:0:2 right:0:1" after="Move 14. Sixteen tiles, no two neighbours alike, and a final score of zero." >}}The unluckiest game of 2048 that can be played.{{< /demo >}}

At the other end, getting to 2048 takes at least 938.8 moves on average, however well you play. John Lees-Miller worked that out in 2017. Our better bots took about 1,015.

## Is a 4 good luck?

It feels like it. A 4 is worth two 2s, and it saves you a move.

We changed how often the game deals them and let the same bot play 100,000 games each time.

{{< bars title="Games that reach 2048, by how often the game deals a 4" sub="Staircase bot, no looking ahead" unit="%" max="100" decimals="1" rowhead="Share of 4s" valuehead="Games won" >}}
No 4s at all | 22.8
One in ten: the real game | 20.6 | *
One in four | 18.0
Half and half | 12.6
Three in four | 8.5
Nothing but 4s | 71.8
{{< /bars >}}

A 4 is mildly bad news. It can't join any of the 2s around it, so the more the two are mixed, the more the board clogs up. A game with nothing but 4s is easy for a dull reason: it's the ordinary game with every number doubled, so 2048 is only as far away as 1024 used to be.

## Can anyone promise a win?

Not quite. The best promise anyone has proved is a 256. Alexey Slizkov showed in 2023 that you can *always* reach one, however nasty the tiles are, after a computer had worked on it for three months. For 2048 itself, perfect play wins at least 99.969% of the time.

If you allow boards of any size, it gets worse. Stefan Langerman and Yushi Uno showed that deciding whether a position can still reach a given tile is NP-hard. In plain terms, nobody knows a quick way to do it, and most experts think there isn't one.

So the next time a board beats you, you can say that it was a hard problem. The odds say that it was also winnable.
