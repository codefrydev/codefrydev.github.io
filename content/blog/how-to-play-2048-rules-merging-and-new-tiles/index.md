---
title: "How to play 2048: the rules, and three the game never explains"
linkTitle: "How to play: the rules"
date: 2026-12-23T07:00:00Z
draft: false
description: "2048 takes ten seconds to start, and most people never learn its real rules. Guess what each push does, see why a full board isn't always the end, then practise with hints."
postType: "tutorial"
topic: "2048"
part: 1
interactive: "Playable board"
coverAlt: "Two orange 2048 tiles sliding together on an empty grid"
takeaways:
  - "Every push slides all the tiles as far as they will go. Equal tiles that meet become one."
  - "A tile joins **once** per push, and the pair nearest the wall you push towards goes first."
  - "A push that moves nothing isn't a turn, so you can't pass."
  - "The game ends when the board is full **and** no two neighbours match."
categories:
  - Games
  - Tutorials
tags:
  - "2048"
  - Puzzles
  - Browser Games
sources:
  - title: "2048 by CodeFryDev, source code"
    url: "https://github.com/codefrydev/2048"
    note: "The rules described here, in one file"
  - title: "Slizkov (2023), Computational bounds for the 2048 game"
    url: "https://arxiv.org/abs/2303.07266"
    note: "The proof that perfect play nearly always wins"
  - title: "CNBC (26 March 2014), 19-year-old makes viral game hit in a weekend"
    url: "https://www.cnbc.com/2014/03/26/19-year-old-makes-viral-game-hit-in-a-weekend.html"
    note: "How often real people won"
next:
  - 2048-strategy-corner-snake-and-the-forbidden-key
  - who-made-2048-history-threes-1024-and-a-weekend
  - how-to-play-chain-reaction-rules-and-critical-mass
params:
  relatedGames:
    - "2048"
---

You can start 2048 without reading a word. Press an arrow key, watch everything slide, and carry on until the board jams.

We let a bot play exactly like that, pressing keys at random for 200,000 games. It lasted 118 moves on average, and in nearly half of those games it never even made a 128. So the rules are worth a minute of your time, and three of them are easy to get wrong.

## The game in four sentences

1. The board has 16 squares and starts with two tiles.
2. An arrow key, or a swipe, slides **every** tile as far as it will go.
3. When two equal tiles meet, they become one tile worth both.
4. After each move a new tile appears. When nothing can move, it's over.

The aim is to double a 2 ten times and build a tile that says 2048.

## Which tiles join?

This is where most people's picture of the game is slightly off. Decide what each row will look like before you push it.

{{< slides title="Guess, then push" caption="Six rows. What will be left in each?" >}}
2 . . 2 | left | A 4. Gaps make no difference, as long as nothing sits in between.
2 2 2 2 | left | Two 4s, not one 8. A tile can join once per push, and those 4s have only just been made.
4 2 2 . | left | Two 4s again. They end up side by side, but they have to wait for your next push.
2 2 2 . | left | A 4, then a 2. The pair nearest the left wall joined first.
2 2 2 . | right | Same tiles, other direction: a 2, then a 4. Now the right-hand pair goes first.
2 4 2 . | right | Nothing joins. Sliding never changes the order of a row, so the 4 goes on keeping those 2s apart.
{{< /slides >}}

Those six rows hold the first two rules nobody tells you.

**One join each.** A tile that has just been made can't join again in the same push. Long chains take several pushes, one link at a time.

**The wall decides.** The tiles nearest the wall you push towards go first. With three in a row, that changes where the big one ends up.

The last row is the one to remember when you start caring about strategy. Pushing left or right can't change the order of the tiles in a row. A small tile stuck between two big ones stays stuck until you move it up or down, or build it into something bigger.

## The push that doesn't count

Here is the third. If a push can't move anything, the game ignores it. No tile slides, no new tile appears, and nothing is lost.

That sounds harmless, but it means you can't pass. When the three keys you like are all blocked, the fourth one is your move, whether you want it or not. A lot of the skill in 2048 is seeing that moment coming, and [part 2](/blog/2048-strategy-corner-snake-and-the-forbidden-key/) spends most of its time on it.

## The new tile

After every push that moves something, the game adds one tile to an empty square. Any empty square is as likely as any other. Nine times in ten the tile is a 2, and one time in ten it's a 4. Your two starting tiles are picked the same way.

That is the only luck in the game.

## When it's over

A full board isn't the end. The game stops when all 16 squares are full **and** no two neighbours match.

{{< tiles title="Is this game over?" caption="All 16 squares are full, and two keys still work. Can you see why?" prompt="Find the pair, then press either key." after="The two 8s on the right joined. That freed a square, and the game goes on." static="The two 8s in the right-hand column can still join, so this game isn't over." >}}
2   4   8   2 /
16  32  4   8 /
4   64  16  8 /
256 128 32  4
{{< /tiles >}}

People give up on boards like that all the time. Before you do, check every pair of neighbours, up and down as well as across.

## What the points mean

You score only when tiles join, and you get the number on the new tile. Two 8s make a 16, and that's 16 points.

So a score tells you roughly how far somebody got. These are averages from our test games, at the moment each tile was first made.

| Best tile | Score | Moves played |
| :--- | :--- | :--- |
| 128 | about 800 | 75 |
| 256 | 1,900 | 140 |
| 512 | 4,300 | 275 |
| 1024 | 9,700 | 530 |
| **2048** | **21,000** | 1,015 |
| 4096 | 45,000 | 1,950 |

Each step takes about as long as everything before it. When you make a 1024 you are halfway there, not nearly finished. And if a friend's score looks too good to be true, [part 3](/blog/2048-maths-highest-tile-best-score-and-fake-screenshots/) shows you how to check it.

## How our version behaves

[Our 2048](/2048/) keeps the rules of the original, down to the one-in-ten 4s. It has a few habits of its own:

- **It doesn't stop at 2048.** There is no message and no fanfare. You just keep going, and the next tile, 4096, turns up in blue-green.
- **There's no undo.** A push is final.
- **Your best score stays, but the board doesn't.** The best score is kept in your browser, on that device. Reload the page and you get a fresh board.
- **Auto Play plays for you**, more than six moves a second. Press an arrow key or swipe the board to take over. Its points count towards your best score, so if your record matters to you, leave that button alone.

## Practise here

This board follows the same rules. Press **Hint** when you're stuck and it will suggest a key. The bot behind the hints wins three games in four.

{{< demo kind="t48-play" size="4x4" title="A practice board with hints" >}}Nothing here is saved, so try anything.{{< /demo >}}

For your first few games, work on one thing. Pick a corner, and keep the numbers getting smaller as you move away from it. It's the habit that turned a bot that never won into one that won a game in five.

## Questions people ask

### Can you win every time?

Almost. In 2023 Alexey Slizkov proved that perfect play reaches 2048 in at least 99.969% of games, which is about one loss in 3,300. People are a long way from that. Seventeen days after the original came out, its maker said about 1% of games had been won.

### What comes after 2048?

4096, then 8192, and so on for as long as you last. The highest tile that can exist is [131,072](/blog/2048-maths-highest-tile-best-score-and-fake-screenshots/).

### How long does a game take?

Getting to 2048 takes about 1,000 moves. At one a second, that's 17 minutes.

### Is a 4 better than a 2?

It saves you a move, but it's slightly bad news, because it doesn't match the 2s around it. A bot that won 21% of normal games won 23% when we took the 4s away.

### Who made it?

An Italian teenager called Gabriele Cirulli, over a few days in March 2014, as a copy of a copy of somebody else's game. [The whole story](/blog/who-made-2048-history-threes-1024-and-a-weekend/) is better than the short version.
