---
title: "How to keep a brick kiln's books: wages, stock and cash without the arguments"
linkTitle: "Keeping a brick kiln's books"
date: 2026-07-17T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "A brick changes hands five times before it is sold, and somebody is paid each time. Work out piece-rate pay with a live calculator, and see the eight registers that keep a kiln honest."
postType: "tutorial"
topic: business
interactive: "Wage calculator"
coverAlt: "Rows of bricks stacked in different shades with one row picked out"
takeaways:
  - "Follow the brick. Record it at each of the five stages and losses show up where they happen."
  - "On a piece-rate day, pay for the bricks *instead of* the day, not on top of it. Agree this before the season."
  - "Write down advances on the day you give them. They cause more disputes than anything else."
  - "Money owed to you isn't money you have. Keep the order book and the cash book apart."
categories:
  - Applications
  - Tutorials
tags:
  - Small Business
  - Offline-First
  - Ledger
next:
  - how-many-bricks-do-i-need-for-a-wall
  - nirmaan-construction-ledger-site-and-workforce-management
  - tracking-vehicle-maintenance-and-expenses-with-v-manager
params:
  relatedProjects:
    - brickworks
    - abintudyog
---

A brick is moulded, dried, loaded into the kiln, fired and taken out again. Different people do each job, most of them paid by the thousand. Some took an advance last week. A truck is waiting at the gate, and the owner is doing the sums in his head.

That is how a good season ends with nobody sure where the money went.

This is a way of keeping the books that fits how a kiln really runs. You can do it in a notebook. We also built an app around it, [Brickworks](/projects/brickworks/), which works without a signal, and we will point out where it helps.

## Follow the brick through five stages

| Stage | What happens | What to write down |
| :--- | :--- | :--- |
| **Pathai** | Clay is moulded by the *pathera* | Bricks moulded, by whom |
| **Drying** | Raw bricks dry in the open | How many survived the weather |
| **Bharai** | Dry bricks are carried and stacked in the kiln | Bricks loaded, which chamber |
| **Jalai** | The kiln is fired | Coal used, start and finish |
| **Nikasi** | Fired bricks are taken out and sorted | Bricks out, by grade |

The useful numbers are the gaps. If 50,000 raw bricks were moulded and 46,000 went into the kiln, you lost 4,000 between the yard and the fire. If you only count at the start and the end, you know that bricks went missing and you never find out where.

**Count by grade when they come out.** First, Second and Third sell for very different prices, and so do Picket, Jhanwa (over-burnt) and Tukda (broken). One total for "bricks in stock" hides that. Twenty thousand bricks could be a good week or a bad one.

## Work out piece-rate wages

Moulding and carrying are usually paid per 1,000 bricks. The sum is simple. The trouble is doing it for thirty people on a Saturday evening.

> Bricks × rate ÷ 1,000

These boxes start with the default rates in Brickworks. Put in your own.

{{< demo kind="wages" mode="kiln" title="One day's pay for a moulder" >}}Change any number.{{< /demo >}}

With 1,500 bricks moulded and 500 carried, that comes to ₹1,110. Take off a ₹100 advance and ₹1,010 is due.

### The question to settle before the season

Suppose the same person normally earns ₹500 a day. On a day they mould 1,500 bricks, do they get ₹1,110, or ₹1,610?

People mean different things by "piece rate", and it only comes up when the first wages are paid. Brickworks treats piece work as *replacing* the day's wage, so the answer is ₹1,110. Whatever you decide, say it out loud on the first day, and write it at the top of the register.

## Advances: write them down at once

Most quarrels about wages are really about advances. He remembers ₹2,000 and you remember ₹2,500, and neither of you wrote it down.

Three habits prevent nearly all of them:

1. **Record it when the money changes hands**, not in the evening.
2. **Take it off the very next payment.** Advances that roll over for weeks are the ones that get forgotten.
3. **Show the sum, not just the answer.** "Seven days, ₹3,500, less ₹800 on Tuesday, leaves ₹2,700" can be checked by anyone. "₹2,700" can only be argued with.

Here is a full week for someone on a daily wage of ₹500: five full days, one half day, one day off, and a ₹250 advance. Five days is ₹2,500, the half day adds ₹250, and the advance takes ₹250 off. You pay **₹2,500**.

## Keep three books, not one

**The order book** says who asked for what, how much was sent and how much is left to send. Part deliveries are normal, so write each load against its order.

**The cash book** says what came in and went out today. If you started with ₹50,000, took ₹45,000 and spent ₹20,000, you should have ₹75,000 in the box. Count it. If it doesn't match, look for the mistake tonight, while everyone still remembers the day.

**The khata** says who owes you and whom you owe.

The usual mistake is to treat the order book as if it were the cash book. A day with ₹1,00,000 of orders and ₹10,000 collected is a day with ₹10,000. Coal has to be paid for with the second number.

## What to look at each week

- **Coal per lakh of bricks.** If it climbs and the output doesn't, something is wrong with the firing or with the coal.
- **The share of First grade.** A small fall here costs more than most savings can bring back.
- **Diesel by vehicle.** One bad injector shows up clearly when each vehicle has its own line.
- **The oldest unpaid bill.** Not the biggest. The oldest is the one you are least likely to see.

## Where the app helps

Kilns are often a long way from a mobile tower, so [Brickworks](/projects/brickworks/) keeps everything on the phone. It covers production by stage and grade, coal, diesel, soil trips, orders and part deliveries, attendance, wages and the cash book. There are eight registers you can save as PDF by day, month or season. The screens are in English, Hindi and Hinglish.

A few things it is strict about, because paper isn't:

- **You can't sell bricks you don't have.** If an entry would push the stock below zero on any date, it won't save.
- **It won't approve wages with gaps.** Days left blank have to be marked first.
- **Balances are worked out fresh from the entries every time.** Correct last week's entry and today's balance corrects itself.

And some things to know before you rely on it:

- It is made for **one kiln and one owner**. There are no separate logins for staff.
- You type in tax yourself. It doesn't work out GST.
- **The backup file saved to your phone isn't locked.** Anyone who gets the file can read it. The optional OneDrive backup is encrypted with a password you choose, so use that one, and don't lose the password.

Take a backup every Saturday, after wages. A phone in a brick yard doesn't live for ever.
