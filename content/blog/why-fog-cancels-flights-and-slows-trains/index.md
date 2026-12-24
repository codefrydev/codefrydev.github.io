---
title: "Why fog cancels some flights and not others, and how trains cope"
linkTitle: "Why fog cancels some flights"
seo_title: "Why fog cancels flights in Delhi, and slows the trains"
date: 2026-12-24T07:00:00Z
draft: false
description: "Fog closes an airport to one kind of flight at a time, at limits set to the metre. Move the slider to see what may still land, take off or run in Delhi."
postType: "explained"
topic: science
interactive: "Fog slider"
coverAlt: "Runway lights running into thick fog, with the three landing lights of an aircraft just showing through it"
takeaways:
  - "What counts is how far a pilot can see **along the runway**. Lamps beside it measure that, at least once a minute."
  - "An ordinary landing needs **550 m**. The best equipped aircraft and crews can land with **50 m**."
  - "Taking off needs more than landing: usually **125 m**. In between, planes can arrive but not leave."
  - "Trains don't stop for fog. They slow to **75 km/h** at most, and fewer of them run."
categories:
  - Science
  - Explained
tags:
  - Fog
  - India
  - Flights
  - Trains
sources:
  - title: "All Weather Operations, Civil Aviation Requirements, Section 8, Series C, Part I (DGCA, PDF)"
    url: "https://www.dgca.gov.in/digigov-portal/Upload?flag=iframeAttachView&attachId=yVWsx9ebBVca8BHzIzFmvg%3D%3D"
    note: "Revision 2, 23 March 2026. The landing and take-off limits, and what crews need"
  - title: "Delhi airport's entry in AIP India (Airports Authority of India)"
    url: "https://aim-india.aai.aero.in/"
    note: "Open the current edition, then AD 2 and VIDP. We used the one in force from 26 November 2026, for the runways, the lights, the steps of the display and the low visibility procedures"
  - title: "Runway visual range: observing and reporting (Civil Aviation Authority of Malaysia, PDF)"
    url: "https://www.caam.gov.my/wp-content/uploads/2023/12/CAGM-3001-RVR-Observing-and-Reporting-Issue-01-Revision-00.pdf"
    note: "Where the instruments stand and how often they update, from the international standard"
  - title: "Performance study of Drishti transmissometer (India Meteorological Department, MAUSAM, 2015, PDF)"
    url: "https://mausamjournal.imd.gov.in/index.php/MAUSAM/article/download/578/502/1964"
    note: "How the lamp and detector at Delhi airport work"
  - title: "Fog at IGI airport, day by day and hour by hour (R. K. Jenamani, MAUSAM, 2012)"
    url: "https://mausamjournal.imd.gov.in/index.php/MAUSAM/article/view/1459"
    note: "Weather office records for the winters of 1981 to 2005"
  - title: "Fog over Agartala airport (MAUSAM, July 2026)"
    url: "https://doi.org/10.54302/mausam.v77i3.6525"
  - title: "Safety circular 08/2024 on trains in fog (Northern Railway, Delhi division, PDF)"
    url: "https://etcgzb.in/Content/Materials/RSO_Safety%20Circular_Train%20Operations%20during%20Foggy%20Weather%20Conditions%20(29.10.24).pdf"
    note: "Speeds, detonators and the 20% cut"
  - title: "Fog Pass devices (Ministry of Railways, PIB, 3 January 2024)"
    url: "https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1992743"
  - title: "What fog devices tell the driver (ETV Bharat, 20 November 2025)"
    url: "https://www.etvbharat.com/en/bharat/railways-to-reduce-30-per-cent-delays-of-train-operations-in-fog-condition-enn25112003997"
    note: "And that they can't show a signal's colour"
  - title: "Basics of Signal Engineering, S-1 (IRISET, Indian Railways, PDF)"
    url: "https://cse.iitkgp.ac.in/~chitta/CRR/sigDocs/S1-basics.pdf"
    note: "Braking distances, on page 54"
  - title: "Kavach, India's train protection system (PIB, February 2026, PDF)"
    url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc202626781101.pdf"
  - title: "Delhi fog: airlines cancel 70 flights (The Federal, 24 December 2026)"
    url: "https://thefederal.com/category/business/delhi-fog-airlines-cancel-70-flights-267280"
    note: "The ministry's count that morning"
  - title: "42 flights cancelled, 728 delayed (Republic, 23 December 2026)"
    url: "https://www.republicworld.com/india/flying-from-delhi-42-flights-cancelled-728-delayed-as-dense-fog-hits-igi-airport-2026-12-23-144004"
  - title: "Dense fog delays 67 trains (The News Mill, 24 December 2026)"
    url: "https://thenewsmill.com/2026/12/dense-fog-cancels-70-flights-delays-67-trains-in-delhi-ncr/"
  - title: "Northern Railway cancels 25 Delhi division trains (Udaipur Kiran, 28 November 2026)"
    url: "https://udaipurkiran.com/northern-railway-cancels-25-delhi-division-trains-from-december-1-due-to-fog/"
next:
  - how-spacex-catches-a-rocket-starship-landing-explained
  - 2027-leave-planner-long-weekends
  - top-10-robots-in-the-world
---

On the morning of 24 December 2026, the government counted 70 domestic flights cancelled at Delhi airport because of fog. It also counted 83 that had taken off between midnight and eight.

Fog doesn't close an airport all at once. It closes it to one kind of flight after another, at limits written down to the metre. Drag the slider to the left and watch them go.

{{< demo kind="fog" title="What can still move?" fallback="This part is interactive and needs JavaScript. The limits are in the table further down." >}}The slider moves in the same steps as the display at Delhi airport.{{< /demo >}}

There's a strange patch near the left end. When a pilot can see 100 metres, a plane may land in Delhi, but without extra guidance it can't take off again. We'll come back to that.

## What the number means

It's called **runway visual range**. It's how far along the runway a pilot on the centre line can see the markings or the lights.

At a big airport, nobody stands there and looks. Beside the runway, a lamp shines at a detector. The fog scatters some of the light on the way across. A computer takes what arrives, allows for how bright the sky is and how strong the runway lights are, and works out how far a pilot would see.

In 2015 Delhi became the first airport in India to use Indian-made ones on all its runways. They're called Drishti, which means sight, and the lamp and detector stand 30 metres apart.

{{< bars title="How much of the lamp’s light gets across" sub="After 30 metres of fog" unit="%" rowhead="Visibility" valuehead="Light that arrives" note="Our sum, from the standard definition: visibility is the distance at which 5% of the light is left." >}}
Visibility 1,000 m | 91
550 m | 85
200 m | 64
100 m | 41
50 m | 17
{{< /bars >}}

Fog comes in patches, so one reading isn't enough. A runway has three, and for the hardest landings all three have to be good enough. They're updated at least every 60 seconds.

{{< diagram name="runway-sensors" caption="The three measuring points, not to scale. Each one is a lamp and a detector, set back from the runway." >}}

This isn't the visibility in the weather report. That's about how far away you could make out a dark object, and lights carry further. As a rule of thumb, India's regulations count bright runway lights as visible one and a half times as far by day, and twice as far by night.

## How low each landing can go

| Landing | How far they must see | When they must see it |
| :--- | :--- | :--- |
| Ordinary, or **Category I** | 550 m | By 60 m up |
| **Category II** | 300 m | By 30 m up |
| **Category III** | 175 m | Lower than 30 m, or not at all |
| **Category III with automatic steering** | 50 m | Lower than 15 m, or not at all |

If the crew can't see the lights by the height in the last column, they climb away. They can try again or go somewhere else.

The bottom row is as strange as it sounds. At 50 metres, a pilot has three lights in view. At landing speed they're gone in **seven tenths of a second**. Nobody could land on that, so the aircraft does it, and then keeps itself straight along the runway. With the best systems, the rules don't ask the pilots to see anything at all before the wheels touch.

{{< bars title="How far ahead a pilot can see, in seconds" sub="At 250 km/h, about as fast as an airliner lands" unit=" s" rowhead="What they’re doing" valuehead="Seconds" decimals="1" >}}
Ordinary landing, 550 m | 7.9
Category II, 300 m | 4.3
Category III, 175 m | 2.5
Take-off, 125 m | 1.8
Lowest landing, 50 m | 0.7 | *
{{< /bars >}}

## Why the same fog stops one flight and not the next

Delhi's three main runways are all ready for Category III, from both ends. But the runway is only a third of it. The aircraft has to be approved too, and so does the crew.

For Category II or III, an Indian captain needs at least 2,500 hours of flying. Both pilots must have flown six of these approaches in the past six months, with at least three landings in a simulator.

Even with all that, a flight can be stopped by something else:

- **The airport at the other end.** At Agartala, a plane needs 800 metres to land or take off. There, even thin fog is enough.
- **The queue.** When the reading in Delhi drops below 800 metres, a plane can't be cleared to land until the one ahead is off the runway and clear of the radio beams that guide the next. If that hasn't happened by the time it's 3.7 km away, it has to go around. So planes are kept further apart, and fewer get in.
- **Fog that's too thick for anyone.** Weather office records for 1981 to 2005 show visibility at the airport under 50 metres for about 8% of the time between 31 December and 9 January. That's nearly two hours in every 24. Runway lights carry further than that, so not all of it was lost, but no landing is allowed once the lights fade at 50 metres too.

## Why it's harder to leave than to arrive

A landing in fog this thick is usually flown by the aircraft. A take-off is steered by a person looking out of the window. If an engine fails on the way, they must still be able to keep it straight, and either stop or carry on.

So the rules ask for more: **125 metres**, with bright lights down the middle every 15 metres, which Delhi has. An approved guidance system brings that down to **75**. Neither goes as low as the 50 allowed for landing.

In between, an airport can be open and stuck at the same time. By a quarter to nine on the evening of 23 December, 728 flights at Delhi had been delayed. Of those, 504 were departures.

## What trains do instead

A train can do something a plane can't: slow down. A plane that slows too much stops flying.

So there's no reading at which trains have to stop. The rule for drivers is to go slowly enough to stop short of anything in the way, and never above **75 km/h**. That's with a fog device in the cab. Without one, it's 60.

The device uses satellites to work out where the train is, and it knows where every signal stands. It speaks up about 500 metres before each one. It can't tell what colour the signal is showing, so the driver still has to see it.

Where there's no device, staff may still fix **detonators** to the rail, 270 metres before the signal. They go off with a bang under the engine, and the driver knows to look out.

Slowing down helps more than you might expect. An express with 24 coaches needs about 480 metres to stop from 75 km/h in an emergency. If the driver can only see 100 metres, then to be sure of stopping in time it would have to do no more than about **34 km/h**.

The price is paid by everyone behind. On the morning of 24 December, 67 trains were running late into Delhi, by anything up to nearly 11 hours. The railway makes room by planning fewer. Its instructions for the Delhi division ask for a 20% cut in movements during the fog, mainly by cancelling trains, and this winter 25 are off from 1 December to the end of February. That's why a train can be cancelled weeks ahead, on a day that turns out clear.

## When to travel

If you have a choice, go after lunch. In the same 1981 to 2005 records, the thickest fog came between about 3:30 and 8:30 in the morning. From 12:30 to 5:30 in the afternoon, visibility under 500 metres was too rare to show up in the tables at all.

The fog lifts before its queue does, though. Give it a few hours.

## What we left out

- **Patches.** Any one of the three readings can stop a landing. Our slider pretends they're all the same.
- **Stricter limits.** An airline or an aircraft can have higher limits than these. Some are approved down to 75 metres, not 50.
- **Better brakes, and people.** Our train sum uses the railway's own figure for older coaches, and newer ones with disc brakes should stop sooner. It also starts when the brakes go on, so it leaves out the time the driver takes to react.
- **Automatic brakes.** Some lines now have Kavach, which can stop a train by itself before a red signal. We've left it out of the speeds above.
