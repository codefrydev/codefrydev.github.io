---
title: "Authenticator"
seo_title: "Authenticator: offline two-factor codes for Android"
date: 2026-07-10T00:00:00Z
lastmod: 2026-12-23
draft: false
description: "Two-factor login codes made on your own phone. No account, no internet permission, and backups locked with a passphrase you choose."
productType: "Android app"
projectType: "mobile-app"
storeUrl: "https://play.google.com/store/apps/details?id=in.codefrydev.auth"
storeLabel: "Get it on Google Play"
# The blog post that covers this product best. Its cover is used on /projects/ and when the page is shared.
article: "understanding-offline-totp-two-factor-authentication"
facts:
  - name: "Price"
    value: "Free"
  - name: "Runs on"
    value: "Android 8.0 or later"
  - name: "Internet"
    value: "Never. The app has no permission to use it"
  - name: "Codes"
    value: "6, 7 or 8 digits; SHA-1, SHA-256 or SHA-512"
  - name: "Language"
    value: "English"
  - name: "Last updated"
    value: "17 December 2026 (1.0.2)"
# What each of static/images/projects/<slug>/screenshot-1..3.webp shows.
screenshots:
  - "The scanner, with a QR code in the frame and a button to import one from an image"
  - "A list of accounts, each with its code, the next code and a timer"
  - "One account opened to show the current code and the two that follow"
categories:
  - Applications
  - Security
tags:
  - Authenticator
  - TOTP
  - 2FA
  - Security
  - Offline-First
  - Android
  - Google Play
---

After your password, a website asks for six digits. This app makes them. It does the sum on your phone, from a secret you scan once and the time on the clock. Nothing is sent anywhere, because the app has no permission to use the internet at all.

## What it does

- **Reads QR codes** with the camera or from a saved picture, including ones shown in dark mode.
- **Shows the next code** under the current one, so a timer about to run out isn't a problem.
- **Handles the unusual ones.** Seven and eight digit codes work, and so do accounts that use SHA-256 or SHA-512.
- **Locks with your fingerprint** or screen lock, once you turn that on.
- **Hides itself from screenshots** unless you allow them.

## How your accounts are stored

Everything is in one file, encrypted with a key that Android holds on the app's behalf. Many phones keep that key in separate secure hardware. If somebody copied the file to another device, it would be no use to them.

A backup is a different file, locked with a passphrase you choose. Nobody can reset it, including us.

## Do this on the first day

1. **Turn on the app lock.** It is off to begin with.
2. **Make a backup** and keep it somewhere that isn't your phone. Android's automatic backup is switched off for this app, so if you lose the phone without one, the codes are gone.
3. **Save the recovery codes** each website offers you.

## What it can't do

- Read Google Authenticator's "transfer accounts" QR code. Add those accounts one at a time.
- Import backups from other apps. It opens only its own.
- Correct your phone's clock. If codes are being refused, look there first.

Curious how the numbers are made? [Watch one being worked out](/blog/understanding-offline-totp-two-factor-authentication/), step by step.
