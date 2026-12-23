---
title: "Brickworks"
seo_title: "Brickworks: brick kiln accounts on your phone"
date: 2026-07-15T00:00:00Z
lastmod: 2026-12-23
draft: false
description: "The books of a brick kiln on one phone: stock by grade, piece wages, sales, coal and cash. Works without a signal, in English, Hindi and Hinglish."
productType: "Android app"
projectType: "mobile-app"
storeUrl: "https://play.google.com/store/apps/details?id=in.codefrydev.brickworks"
storeLabel: "Get it on Google Play"
# The blog post that covers this product best. Its cover is used on /projects/ and when the page is shared.
article: "offline-first-brick-kiln-and-factory-ledger-brickworks"
facts:
  - name: "Price"
    value: "Free"
  - name: "Runs on"
    value: "Android 8.0 or later"
  - name: "Internet"
    value: "Not needed"
  - name: "Languages"
    value: "English, Hindi, Hinglish"
  - name: "Reports"
    value: "Eight registers as PDF"
  - name: "Last updated"
    value: "17 December 2026 (1.0.1)"
# What each of static/images/projects/<slug>/screenshot-1..3.webp shows.
screenshots:
  - "The home screen: 26,900 bricks in stock, today's sales and what is still to collect"
  - "The People screen, with customers, suppliers, workers, attendance and payroll"
  - "The Records screen, listing the cashbook, staff khata, chambers and other registers"
categories:
  - Applications
tags:
  - Brickworks
  - Small Business
  - Accounting
  - Offline-First
  - Android
  - Google Play
---

A kiln runs on registers. Who moulded how many, what went into which chamber, what was sold, and who still owes. Brickworks puts them in one app, for one kiln and one owner, and it doesn't need a signal.

## What it keeps

| Register | What goes in it |
| :--- | :--- |
| **Stock** | Every grade from First to Jhanwa, counted from moulding (pathai) to unloading (nikasi) |
| **Wages** | Daily, monthly, hourly or by the piece, with advances taken off |
| **Sales** | Orders, payments by cash, bank, UPI or cheque, and what each customer owes |
| **Costs** | Coal, diesel, vehicles and the rest |
| **Cash** | One cashbook that everything above feeds into |

Any of the eight reports can be saved as a PDF for a day, a month or a season.

## An example of the arithmetic

A moulder makes 1,500 bricks and carries 500 in a day, having taken ₹100 in advance. At the starting rates that is ₹1,050 for moulding and ₹60 for carrying, less ₹100, so **₹1,010** to pay. The rates are filled in for you and you can change every one. [Try your own numbers here](/blog/offline-first-brick-kiln-and-factory-ledger-brickworks/).

## How it stops mistakes

- **Stock can't fall below zero** on any date. If an entry would cause that, it isn't saved.
- **A batch can be finished only once.**
- **Balances are worked out from the entries** every time you look, so a total can't drift away from the facts.

## Know before you start

- It is made for a single kiln. There are no staff logins and no second site.
- *Sales today* means the value of orders, not the cash that came in.
- The backup file on your phone isn't encrypted, so keep it somewhere private. The optional OneDrive copy is, with a password of at least 12 characters.
- Restoring a backup replaces everything that is there.
- There is no Excel export yet.
