---
title: "Chain Reaction on 6 × 4: a game break that really ends in two minutes"
linkTitle: "The two-minute break"
date: 2026-07-04T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Most quick games aren't. A 6 × 4 Chain Reaction match ends in about 38 turns whether you play well or badly. What the research says about short breaks, and how to keep one short."
postType: "announcement"
topic: chain-reaction
part: 10
interactive: "Play here"
coverAlt: "Thirty-eight orbs arranged in a ring like the marks on a clock face"
takeaways:
  - "A match on the Quick board lasts **38 turns**, give or take two. At three seconds a turn that is just under two minutes."
  - "Research on breaks of ten minutes or less found small gains in energy and less tiredness, but no overall gain in performance."
  - "There are some ads in the browser version now. Here is exactly when they appear and how to switch them off."
categories:
  - Games
  - Announcements
tags:
  - Chain Reaction
  - Browser Games
  - Productivity
sources:
  - title: "Albulescu et al. (2022), “Give me a break!” A systematic review and meta-analysis on the efficacy of micro-breaks"
    url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0272460"
    note: "PLOS ONE. 22 samples, 2,335 people"
  - title: "Chain Reaction source code: the ad rules"
    url: "https://github.com/codefrydev/ChainReaction/blob/master/Services/AdPolicy.cs"
next:
  - chain-reaction-board-sizes-small-grid-vs-large-grid-tactics
  - how-to-play-chain-reaction-rules-and-critical-mass
  - building-daily-hydration-habits-with-water-reminder
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

The trouble with a quick game is that it never is one. You open it for two minutes. There is a daily reward, then an event, then one more level, and your tea has gone cold.

Chain Reaction has an odd property that makes it good for the opposite job. **You can't make it last longer.** Each turn adds one orb, and once a board holds a certain number it boils over and the match ends. On the Quick 6 × 4 board that takes about 38 turns. We played 10,000 matches to check, and eight out of ten finished between turn 36 and turn 40.

You take half of those turns. At three seconds each, a match is over in a little under two minutes.

{{< demo kind="versus" size="6x4" title="Here is one now" >}}The same bot as in the full game. No download, nothing to sign up for.{{< /demo >}}

## Do short breaks do anything?

A bit. In 2022 a team of researchers pulled together 22 sets of results on breaks lasting ten minutes or less, covering 2,335 people. They found:

- people felt slightly **more energetic** afterwards
- they felt slightly **less tired**
- there was **no clear effect on how well they worked** overall

The gains were small. When performance did improve, it was on simpler tasks, and longer breaks helped more than shorter ones. For really draining work, the authors suggest that ten minutes may not be enough.

So a two-minute game won't make you better at your job. It might make the next hour feel less heavy, and that is a fair thing to want from it.

## Keeping it to two minutes

- **Pick the size first.** Quick is 6 × 4. The Classic board takes about 95 turns, which is nearer five minutes, and Large takes about 180.
- **Choose a bot you can beat about half the time.** If it is too easy you will play again to feel challenged. If it is too hard you will play again out of spite.
- **Set explosions to Fast** under Options. Long chains are fun to watch and they add up.
- **Try the Daily Challenge.** Everybody gets the same 7 × 7 board, and only your first go counts. It is one match a day with a natural end. Miss a day and the streak forgives you, once a week.

## Playing with someone next to you

Pass and Play needs one screen and no setup. Choose Custom Match, then Pass & Play, then Quick. On a board that small the person who goes *second* has the edge, so swap who starts.

It also fills odd gaps well: a kettle, a queue, the five minutes before a meeting that three people have joined and four haven't.

## What about ads?

This page used to promise that the game had none. That has changed, so here is how it works now.

In the browser version, a full-screen ad can appear **between** matches. Never during one. The game follows these limits:

- No ads until you have finished two matches.
- At least three minutes between one ad and the next.
- None after a match shorter than a minute, or after you have lost two in a row.
- None just before your counted Daily Challenge.

Once you have cleared five levels, a **Turn off ads** switch appears in the Rules & Guide panel. It is free. You can still choose to watch one if you want an extra undo or hint.

There is still no account, no download and nothing to buy. [Chain Reaction Online](/blog/chain-reaction-online-play-with-friends-no-ads/), for playing across devices, has no ads at all today.

[Play the full version](https://codefrydev.in/ChainReaction/), or go back to [the rules](/blog/how-to-play-chain-reaction-rules-and-critical-mass/).
