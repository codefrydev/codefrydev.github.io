---
title: "Why endless runners feel fair until they don't: the numbers inside Office Circus"
linkTitle: "The numbers inside Office Circus"
date: 2026-11-06T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "At full speed our runner covers 29 metres a second and one jump carries you past the next obstacle. Slide the distance and see how a game gets hard without adding anything new."
postType: "devlog"
topic: devlogs
interactive: "Speed slider"
coverAlt: "Three lanes running to a vanishing point with blocks standing in two of them"
takeaways:
  - "Obstacles in Office Circus are always 14 to 22 metres apart. The game gets harder because you cross that gap faster."
  - "By the end of level 3 there is about half a second between rows, and a jump covers more ground than the widest gap."
  - "It stays playable because of one rule: a normal row never blocks all three lanes."
categories:
  - Games
  - Devlog
tags:
  - Office Circus
  - Android
  - Game Design
next:
  - tiny-fish-casual-aquarium-arcade-game-on-android
  - galactic-gunner-classic-arcade-space-shooter-android
  - chain-reaction-facts-math-and-graph-theory-behind-the-game
params:
  relatedProjects:
    - office-circus
---

You are an intern. It is Monday. Your manager would like to circle back, and you would like to leave. That is the plot of [Office Circus](/projects/office-circus/), our endless runner for Android, in which you sprint down an office corridor dodging SYNERGY banners and powering a jetpack with lunch.

Underneath the jokes it is a small pile of numbers, and they decide whether a death feels like your fault. Here are the real ones.

## Nothing gets added. You just arrive sooner

There are three levels: the Cubicle Farm, the Meeting Room Maze and the Boss's Corner Office. They start at 15, 18 and 21 metres a second. As you run you speed up, by six millimetres a second for each metre, until you are going 8 faster than you started.

Rows of obstacles appear every 14 to 22 metres. That distance **never changes**, on any level. What changes is how long it takes you to cover it.

{{< demo kind="runner" title="How long have you got?" >}}Pick a level and drag the distance. The bars are drawn to scale.{{< /demo >}}

At the start of level 1 you have around a second to a second and a half between rows. At the end of level 3 it is between half and three quarters of a second.

A person needs about a quarter of a second to react to something they see. So at the start you have time to look, decide and move, with some left over. At the end you have time to react and very little else. You have stopped choosing and started playing on reflex, and that shift is the whole feeling of the genre.

## The jump that is too long

Set the slider to level 3 at 1,500 metres and look at the orange bar.

A jump lasts about 0.8 of a second whatever speed you are going, because gravity doesn't care how fast you run. At 15 metres a second it carries you 12 metres, so you land before the next row arrives. At 29 it carries you nearly **24 metres**, which is further than the widest gap in the game.

In other words, when you jump late in the game you are still in the air when the next problem turns up. You have to know what is behind the thing you are jumping over before you leave the ground.

Players feel this as "it suddenly got hard". Nothing was added at that moment. Two numbers crossed.

There is a way out, and it is easy to miss. **Swipe down while you are in the air** and you drop straight to the floor and into a slide. You can change lane in mid-air as well. Late in a run, those two moves matter more than the jump that got you up there.

## The promise that keeps it fair

If the obstacles were placed at random, sooner or later a row would block all three lanes and you would lose through no fault of your own. People forgive a hard game. They don't forgive that.

So a normal row blocks one lane or two, never three. The difficulty comes from how often it is two:

{{< bars title="How often a row blocks two lanes" unit="%" max="100" rowhead="Level" valuehead="Rows with two lanes blocked" >}}
Cubicle Farm | 25
Meeting Room Maze | 50
Boss’s Corner Office | 70
{{< /bars >}}

And whatever is blocked, there is always something to collect in an open lane. It is a reward, and it is also a signpost. When you have a third of a second to choose, your eye goes to the coin, and the coin is where it is safe.

What stands in the way changes too. Desks can be jumped and banners can be slid under. Filing cabinets and managers can only be avoided. On level 1, managers and cabinets make up 30% of obstacles. On level 3 it is 55%, so you have fewer ways out of each row.

## Cheating time

Two obstacles are unfair on purpose. In one, a TEAM BUILDING rope swings across the corridor, and whether you jump or slide depends on where it is. In the other, someone picks your lane and throws an URGENT folder down it.

At full speed nobody could read either of them. So when a rope is within 16 metres, or a folder within 13, the game slows down to about a quarter speed for a moment. You get more than three times as long to look at it. It feels like a film, and it is really a reading aid.

## Lunch as a reward schedule

Food fills a gas meter. A slice of pizza or a doughnut gives 35, a taco gives 40, and a full meter is 100. So it always takes **exactly three** snacks, whichever ones you find.

That does more work than it seems to. If two could sometimes do it, or it sometimes took four, the meter would be something you glance at. When it is always three, you count. After the second one you go looking for the third.

Then you press FLY, and for five seconds you are above all of it, moving 35% faster and unable to be hit. It gives you a rest exactly when you have earned one.

## One we got wrong

While you are flying, extra items appear for you to grab. The code rolls the dice for them on **every frame**, with a 22% chance each time.

It looks reasonable. But a phone with a 60 Hz screen rolls 60 times a second, and one with a 120 Hz screen rolls 120. So people with newer phones get about twice as much loot from the same jetpack.

It is a classic mistake, and easy to make if you only test on one phone. The fix is to decide how many items you want *per second* and work back from there. If you are building a game, search your code for random chances inside the drawing loop. There is probably one.

## Try it

[Office Circus](/projects/office-circus/) is free on Google Play, for Android 7 and up. You need to be online the first time you open it.

Next time you lose near the end of level 3, notice whether you were in the air. Then try swiping down.
