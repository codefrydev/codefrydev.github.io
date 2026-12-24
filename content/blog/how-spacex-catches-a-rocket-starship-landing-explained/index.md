---
title: "How to catch a rocket: try it yourself, then see how SpaceX did it twice within a day"
linkTitle: "How to catch a rocket"
seo_title: "How SpaceX catches a rocket: try the landing yourself"
date: 2026-12-24T06:00:00Z
draft: false
description: "On 21 and 22 December 2026 a launch tower caught both halves of Starship. Try the landing yourself, and see why the engines light at almost the last moment."
postType: "explained"
topic: science
interactive: "Land a booster"
coverAlt: "A rocket booster with its engines lit, coming down between the two arms of a launch tower"
takeaways:
  - "Both halves of an orbital rocket came back from the same flight for the first time: the booster after about **6½ minutes**, the upper stage after **22½ hours**."
  - "The hard part is waiting. In our simplified rocket, lighting the engines **two seconds early** empties the tank."
  - "Light them **half a second late** and it reaches the arms at 175 km/h."
  - "Neither half has flown again yet. That's the test that decides whether it was worth it."
categories:
  - Science
  - Explained
tags:
  - Space
  - SpaceX
  - Physics
  - Rockets
sources:
  - title: "SpaceX catches the entire Starship on Flight 16 (Scientific American)"
    url: "https://www.scientificamerican.com/article/spacex-catches-the-entire-starship-on-flight-16-sparking-a-new-era-for-spaceflight/"
    note: "The two catches, the engine that didn't light, and the cost estimates"
  - title: "Starship demonstrates full reusability on Flight 16 (SpacePolicyOnline)"
    url: "https://spacepolicyonline.com/news/starship-demonstrates-full-reusability-on-flight-16/"
    note: "Times from liftoff to each catch"
  - title: "Starship Flight 16 live updates (Space.com)"
    url: "https://www.space.com/news/live/spacex-starship-flight-16-live-updates-december-22-2026-starship-launch-double-landing-attempt"
    note: "The heat shield tiles"
  - title: "How do SpaceX's chopstick arms catch a falling rocket booster? (ScienceABC)"
    url: "https://www.scienceabc.com/innovation/how-spacex-mechazilla-chopstick-arms-catch-falling-rocket-booster"
    note: "The landing burn step by step, and why there are no legs"
  - title: "SpaceX Super Heavy (Wikipedia)"
    url: "https://en.wikipedia.org/wiki/SpaceX_Super_Heavy"
    note: "Height, and the order in which the engines shut down"
  - title: "SpaceX's first upper-stage catch (Interesting Engineering)"
    url: "https://interestingengineering.com/space/spacex-starship-first-upper-stage-catch"
    note: "14 November 2026"
next:
  - top-10-robots-in-the-world
  - galactic-gunner-classic-arcade-space-shooter-android
  - 2027-leave-planner-long-weekends
---

On Monday 21 December 2026, a steel tube 72 metres tall fell out of the sky over Texas. It stopped in mid-air beside the tower it had left six and a half minutes earlier, and two metal arms closed around it. The next afternoon, the other half of the rocket came back from orbit and did the same.

It looks like a feat of steering. A lot of it is a feat of waiting. You can try that part here.

{{< demo kind="catch" title="Catch the booster" >}}One button, one rocket, one chance. The arms can take a bump of about 29 km/h.{{< /demo >}}

Ours falls straight down and has a single engine setting, so it's far easier than the real thing. The temptation is the same, though: light the engines early, to be safe.

## Why early isn't safe

An engine that stops a falling rocket has two jobs. It has to take away the speed, and it has to hold the rocket's weight up while it does so. The second job never ends until something else is holding it.

Stop too high, and you still have to get down. Now the engines are burning just to stop you falling, and the fuel is being spent on going nowhere.

We flew the landing with the engines lighting at different heights. Each time the rocket braked hard, then came down the rest of the way at a steady 15 metres a second.

{{< curve title="What it costs to light the engines early" sub="Seconds of burning needed for a safe catch" x="Height when the engines light, in metres" y="Fuel needed" xmin="575" ymax="20" unit=" s" xticks="600 700 800 900 1000" yticks="0 5 10 15 20" marks="872:the tank is empty" read="Lit at {x} m: {y} seconds of fuel" rest="Move along the line to read it" alt="A rising straight line. Fuel needed climbs from 8 seconds at 575 metres to 19 seconds at 1,000 metres, and passes the 16 second tank at 872 metres." note="Our simplified rocket. Its tank holds 16 seconds." >}}
575|8.3 600|9.0 625|9.6 650|10.3 675|10.9 700|11.5 725|12.2 750|12.8 775|13.5 800|14.1 825|14.8 850|15.4 875|16.1 900|16.7 925|17.4 950|18.0 975|18.7 1000|19.3
{{< /curve >}}

The best landing lights at 571 metres and burns for 8.2 seconds. Each extra 100 metres of caution costs another 2.6. From anywhere above about 870 metres, the tank runs dry before the rocket gets down.

At that speed, 870 metres is only **two seconds** before the perfect moment.

Late is worse, because there's no way to make up the distance:

| Engines lit | Speed at the arms |
| :--- | :--- |
| On time | About 8 km/h |
| A quarter of a second late | 123 km/h |
| Half a second late | 175 km/h |
| One second late | 251 km/h |

## How the real one gives itself more room

SpaceX's booster has 33 engines, and it doesn't use one setting. For the landing it lights the **13 in the middle**. They take off most of the speed in a few seconds. Then it cuts back to **three**, which can carry it down gently and swivel to slide it sideways into place. The newest version steps down through five on the way.

It's how you'd stop a car at a line: hard first, then light. The whole burn lasts about 25 seconds.

More engines also means a spare. On 21 December one of the three central engines didn't light, and the others made up for it.

Before any of that, the booster has fallen for about three minutes with everything switched off, steered only by fins shaped like waffle irons near its top.

## Why arms instead of legs?

Legs work. SpaceX's older rocket, Falcon 9, lands on four of them, and one of its boosters has now flown 36 times.

But legs have to be carried up before they can be used on the way down, and every kilogram of leg is a kilogram that could have been cargo. So for Starship the landing gear stays on the ground, where it can be as heavy as it likes. The same arms can then lift the booster straight back onto its launch mount.

The price is that there's no second place to land. If the rocket or the tower fails a check on the way down, the booster goes into the sea instead.

## The top half is harder

The booster never reaches orbit. The upper stage does. This one circled the Earth more than 14 times and let go of 24 satellites. Then it came back through the atmosphere belly first, behind a shield of nearly 19,000 tiles, and flipped upright just before the tower. An early look suggested it had lost two of them.

{{< timeline >}}
13 October 2024 | The tower catches a booster for the first time, on the fifth test flight.
January and March 2025 | Two more boosters caught.
14 November 2026 | The first upper stage is caught. Its booster had run short of fuel the day before and gone into the sea.
21 December 2026 | Flight 16's booster is caught, about six and a half minutes after launch.
22 December 2026 | Its upper stage is caught, 22 hours and 32 minutes after launch. Both halves are home.
{{< /timeline >}}

## What it doesn't prove yet

Catching a rocket isn't the same as using it again. No Starship upper stage has flown twice, and SpaceX hasn't said whether either half of this one will.

The space shuttle is the warning. It was meant to make spaceflight routine, and then its heat shield took so much work between flights that it never was.

If it does work, the change is in the price. Sending a kilogram up on a Falcon 9 costs roughly $3,000. One study this year put a fully reusable Starship at around $1,000, and Elon Musk has talked about $100 to $200. The first is a price. The other two are still hopes.

## What we left out

- **Sideways.** The real booster has to arrive in the right place as well as at the right speed.
- **Getting lighter.** Ours always weighs the same. A real one loses weight as it burns, so the same engines push harder and harder.
- **Starting up.** Ours light instantly. Real ones take a moment, and sometimes don't light at all.
- **The numbers.** They're round ones, picked so that a drop lasts about as long as you'd want to watch. The speeds in the table belong to our rocket, not to SpaceX's.
