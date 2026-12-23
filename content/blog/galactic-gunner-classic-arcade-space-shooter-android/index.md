---
title: "Building a space shooter for a thumb: lessons from Galactic Gunner"
linkTitle: "A space shooter for a thumb"
date: 2025-04-12T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Arcade shooters were made for joysticks and big screens. What changes when the player's thumb covers the ship, with a checklist for making your own first shooter in Godot."
postType: "devlog"
topic: devlogs
coverAlt: "A small spaceship firing a curved stream of bullets up a dark screen"
takeaways:
  - "On a phone the player's own thumb hides the most important part of the screen. Design around it."
  - "Make the ship's hit area smaller than its picture. Players call it generous, and they stay."
  - "Keep the time from losing to playing again as short as you can."
categories:
  - Games
  - Devlog
tags:
  - Android
  - Game Design
next:
  - building-office-circus-android-arcade-game
  - tiny-fish-casual-aquarium-arcade-game-on-android
  - chain-reaction-winning-strategies-corners-edges-and-cascades
params:
  relatedProjects:
    - galactic-gunner
---

You are the last hope of humanity. There are aliens above you and a gun in front of you. Nobody has ever needed a tutorial for this.

That is why the space shooter makes such a good first game to build. Everyone already knows the rules, so you can spend your time on how it *feels*. [Galactic Gunner](/projects/galactic-gunner/) is one of those: a small 2D shooter for Android, made by one developer in the Godot engine and last updated in 2023.

{{< screens project="galactic-gunner" caption="The title screen, a fight in progress, and the end of a run." >}}
1 | The Galactic Gunner title screen with a large cannon above a glowing city
2 | A spaceship at the bottom of the screen firing a curving line of shots at enemies above
3 | The game over screen showing the score with Exit and Retry buttons
{{< /screens >}}

This is about what happens when you take a kind of game built for a joystick and a television and put it under someone's thumb.

## Your thumb is in the way

In an arcade the stick is down here and the screen is up there. On a phone they are the same thing. The hand steering the ship is covering it, along with everything just below.

Look at the middle screenshot. The ship is near the bottom, the action is above it, and there is a control in the lower left corner for the thumb. The part of the screen you *look at* and the part you *touch* are kept apart.

If you are making one, there are three ways to do it:

- **A control in the corner.** Clear, and familiar from other games. It costs some screen.
- **Drag anywhere.** The ship moves the same distance as your finger, wherever your finger is. Nothing gets covered, and many people find it the most natural.
- **The ship sits under your finger, with a gap.** Simple to understand. Leave room for the thumb, or people will die to things they couldn't see.

Whichever you choose, **test it on a real phone with your own hand.** With a mouse on a big monitor, all three feel fine.

## Everything has to read in a glance

A screen full of bullets is only fair if you can tell instantly which ones are yours.

The usual rule is one colour for things that hurt you and another for things that don't, with nothing in the background in either colour. In the screenshot the scenery is dark and muddy on purpose. The shots are pale. The explosions are orange, and they are gone in a moment.

Try your game in black and white. If you can still play it, your shapes are doing their job. It is also the quickest way to find out whether someone who is colour-blind can enjoy it.

## Cheat in the player's favour

Every game with collisions has an invisible outline that decides what counts as a hit. The obvious choice is to match it to the picture.

Don't. If the outline matches exactly, a shot that brushes the tip of a wing kills you, and it feels like the game made a mistake. Shrink the ship's outline to its middle. Now a near miss looks like skill.

Do the opposite for the enemies and for things you collect. Make those a little bigger than they look, so shots that nearly hit do hit. Players never notice. They just say the controls feel good.

## The ten seconds after you lose

The third screenshot has a score and two words: *Exit* and *Retry*. That screen decides whether someone plays once or fifteen times.

People want another go for a few seconds after they lose. Then it fades. Each thing you put in the way, whether that is a slow animation, a menu or a question, uses some of it up. Put Retry where the thumb already is, and make it work the instant it appears.

## If you want to build one

Godot is free, it exports to Android, and it suits 2D. This is a sensible order to do things in, and you can stop after any step and still have something that runs.

1. **A ship that moves.** Get the steering right before you draw anything. Use a rectangle.
2. **Shots.** Fire automatically. On a phone, a fire button is one more thing for a busy thumb.
3. **One enemy that falls straight down.**
4. **Being hit, and starting again.** Now it is a game.
5. **A second enemy that moves differently.** One that weaves is enough to change how you play.
6. **A reason to move.** Something worth collecting, on the far side of the screen.
7. **Getting harder.** Speed the spawning up slowly and see when your friends start to lose. If it is before thirty seconds, slow it down.
8. **Sound.** People will tell you the game is twice as good, and you will have changed nothing else.

Ours has a score, a health bar and plenty of aliens. For a first shooter that is plenty.

You can get it from the [project page](/projects/galactic-gunner/). It is an old one now, and still a decent way to spend a bus ride.
