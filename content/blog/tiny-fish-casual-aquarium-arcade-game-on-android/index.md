---
title: "What to leave out: designing a calm game with a fish, a hook and one colour"
linkTitle: "Designing a calm game"
date: 2025-03-10T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Tiny Fish has one fish, a lot of dark water and hooks to avoid. A look at how a small game stays calm while still being a game, with ideas you can use in your own."
postType: "devlog"
topic: devlogs
coverAlt: "A small white fish in dark water above layered waves"
takeaways:
  - "Calm doesn't mean nothing can go wrong. It means that when it does, it doesn't shout."
  - "Take things off the screen before you make anything prettier."
  - "One colour at a time does more for mood than a detailed background."
categories:
  - Games
  - Devlog
tags:
  - Android
  - Game Design
next:
  - building-office-circus-android-arcade-game
  - galactic-gunner-classic-arcade-space-shooter-android
  - why-chain-reaction-is-the-ultimate-2-minute-break-game
params:
  relatedProjects:
    - tiny-fish
---

Open most phone games and count what is asking for your attention. A score. A combo. Coins. A timer. A shop with a red dot on it. Now open [Tiny Fish](/projects/tiny-fish/). There is a fish, some bubbles, and a great deal of dark water.

{{< screens project="tiny-fish" caption="The title screen, and two moments from the game. The colour of the water changes and everything else stays quiet." >}}
1 | The Tiny Fish title screen, a white fish above grey layered waves
2 | A white fish in a teal frame drifting through dark water with soft bubbles
3 | The same scene in deep red
{{< /screens >}}

You steer the fish through an underwater maze, helping it stay clear of the fishing hooks. That is the whole game. What interested us, looking back at it, is how much work the *missing* things do.

## Calm still needs a hook

There is a common idea that a relaxing game should have no danger in it. Games like that tend to be pleasant for a minute and then you put them down, because nothing you do matters.

Tiny Fish has hooks. They are the reason you pay attention. A game stays calm through how the danger is *delivered*: in plain sight, moving in a way you can follow, with no alarm going off when you get close.

Compare that with our other games. [Office Circus](/blog/building-office-circus-android-arcade-game/) gives you half a second to react. A calm game can have exactly the same rule, *don't touch that*, and simply give you longer to obey it.

> Tension comes from how little time you have, not from how much danger there is.

If you are making something meant to soothe, adjust the time first.

## Take things away, then stop

Look at the middle screenshot again. The fish is the only white thing on it. Your eye can't go anywhere else.

That is worth more than any amount of detail. On a small screen, with a thumb covering part of it, the player has to find themselves instantly. Every extra object makes that harder, including the pretty ones. A coral reef would have looked lovely and made the game worse.

A test you can use: take a screenshot, shrink it to the size of a stamp, and look at it for half a second. If you can't point to the player, remove something.

## One colour at a time

The water isn't drawn in realistic blues and greens. It is almost black, with a single tint over it: grey, teal, or a deep red. The hills at the bottom are the same shape in four or five steps of the same colour.

It is a cheap trick, in the best sense. Those layers give depth without any detail, a small team can make them in an afternoon, and changing one colour changes the feel of the entire scene. The same fish in teal is peaceful. In red it is a little uneasy, and nothing else has been touched.

Dark backgrounds help on a phone too. Relaxing games get played in bed.

## Bubbles are not decoration

They drift upwards at different speeds, some sharp, some soft. They look like atmosphere, and they are doing a job. With an empty background you can't tell whether you are moving. The bubbles slide past, and suddenly you can feel the current.

If a scene feels dead, add something small that moves slowly and means nothing. Dust in a sunbeam. Snow. Falling leaves.

## If you want to try this yourself

A calm game is a good first project. It needs little art and no story, and you can finish it. In this order:

1. **Get one object moving nicely** with a finger. Spend longer on this than feels sensible. If it isn't pleasant to steer around an empty screen, nothing you add later will save it.
2. **Add one thing to avoid.** Make it slow.
3. **Choose two colours**: one for the player and one for everything else.
4. **Add something that drifts.**
5. **Decide what happens when you lose, and make it gentle.** A fade, a pause, back to the start. No buzzer.
6. **Stop.** Show it to someone who doesn't play games.

The temptation at step 6 is to add levels, coins and a shop. You might be right to. But write down what the game was *for* first, and check whether each addition helps.

## About Tiny Fish

It is an Android game you can play with touch or a keyboard, and its listing says it collects no data. Unlike most of what we make, it isn't free: it costs ₹500 on the Indian Play Store. It is a finished little game that was last updated in 2024.

You will find it on the [project page](/projects/tiny-fish/).
