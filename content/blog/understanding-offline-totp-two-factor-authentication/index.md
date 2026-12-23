---
title: "How two-factor codes work: watch one being made, step by step"
linkTitle: "How two-factor codes are made"
date: 2026-07-12T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Your phone makes a six-digit login code with no signal at all. See the whole sum running live, learn why a code can be rejected, and find out what codes can't protect you from."
postType: "engineering"
topic: software
pick: 3
interactive: "Live code generator"
coverAlt: "Six large digits above a row of hexadecimal bytes with four of them highlighted"
takeaways:
  - "The code is made from two things: a secret you scanned once, and the time."
  - "Nothing is sent anywhere. Your phone and the website do the same sum and compare answers."
  - "If codes are rejected, check your phone's clock first."
  - "Codes stop someone who has only your password. They **don't** stop a fake login page. Passkeys do."
  - "Lose the phone with no backup and you lose the codes. Sort that out today."
categories:
  - Engineering
  - Security
tags:
  - Security
  - Authenticator
  - Offline-First
sources:
  - title: "RFC 6238: TOTP, Time-Based One-Time Password Algorithm (2011)"
    url: "https://www.rfc-editor.org/rfc/rfc6238"
  - title: "RFC 4226: HOTP, An HMAC-Based One-Time Password Algorithm (2005)"
    url: "https://www.rfc-editor.org/rfc/rfc4226"
    note: "The four-byte trick is in section 5.3"
  - title: "NIST SP 800-63B, Digital Identity Guidelines: Authentication"
    url: "https://pages.nist.gov/800-63-4/sp800-63b.html"
  - title: "Key URI format, Google Authenticator wiki"
    url: "https://github.com/google/google-authenticator/wiki/Key-Uri-Format"
    note: "What is inside the QR code"
  - title: "Android Keystore system, Android Developers"
    url: "https://developer.android.com/privacy-and-security/keystore"
next:
  - getting-started-with-frypdf-desktop-studio
  - introducing-frysharp-interactive-csharp-notebooks
  - building-chain-reaction-online-multiplayer-architecture
params:
  relatedProjects:
    - authenticator
---

Put your phone in flight mode and open your authenticator app. It still works. The digits change every thirty seconds, the website accepts them, and at no point did the two of them speak.

That seems impossible until you see how little is going on.

{{< demo kind="totp" title="A real code, being made right now" >}}This uses the test secret printed in the official standard. Don't paste a real one here, or into any web page.{{< /demo >}}

## The trick is a shared secret and a clock

When you turned on two-factor login you scanned a QR code. That code holds a **secret**, a random string of letters and numbers. The website kept a copy and your phone kept a copy. It is the only time the secret ever travels.

From then on, both sides have the same two ingredients: the secret, and the time. They do the same sum and get the same answer.

Here is the sum. You can follow each step in the box above.

**1. Turn the time into a counter.** Take the number of seconds since the start of 1970 and divide by 30. Throw away the remainder. The result goes up by one every half minute, everywhere in the world at once.

**2. Scramble it with the secret.** The two go into a function called HMAC. It produces 20 bytes that look random. Change either ingredient in the smallest way and all 20 change. And it only works in one direction: you can't start with the output and find the secret.

**3. Pick four of the 20 bytes.** The last digit of the scrambled result says where to start reading. This is the oddest step. It means that the part being used moves around from one code to the next.

**4. Keep six digits.** Treat those four bytes as one big number and take the last six figures.

That is a [published standard](https://www.rfc-editor.org/rfc/rfc6238), and every authenticator app follows it. It is why you can switch from one app to another, and why the code from ours matches the code from anyone else's.

## Why did it say my code was wrong?

Nearly always, it is the clock.

If your phone's clock is a minute fast, it is working on a different number from the website. Most websites forgive a little. The standard suggests allowing for one step of delay, so that slow typing doesn't lock you out. Beyond that, you are out.

- **Set the date and time to automatic** on your phone. This fixes most cases.
- **Check it is the right account.** Two codes for the same website look the same.
- **Wait for a new code** if the timer is nearly finished.

If every code for one account is refused and the clock is right, the secret has probably been changed. That happens if you set up two-factor login again. Remove the entry and scan the new QR code.

## Codes or text messages?

Codes, whenever you have the choice.

A text message travels over the phone network to your *number*, and numbers can be moved. A criminal who persuades a phone shop that they are you will receive your texts. The American standards body NIST lists phone-network codes as **restricted**. Organisations can use them, but they have to accept the risk and offer you something else.

A code made on your phone doesn't travel at all. There is nothing to intercept.

## What codes don't protect you from

This is the part most explanations skip.

Suppose you follow a link to a login page that is a good copy of your bank's. You type your password. You type the code. The fake page passes both to the real bank straight away, and now somebody else is logged in as you.

Your code was genuine. It was simply given to the wrong person. NIST says it plainly: one-time codes are **not phishing-resistant**, whichever app makes them.

Two things help:

- **Go to the site yourself.** Use a bookmark or type the address. Don't log in from a link in a message.
- **Use a passkey where it is offered.** A passkey is tied to the real website's address, so it won't work on a fake one.

A code is still far better than a password alone. It stops the most common attack, which is someone trying a password that leaked from another site.

## Look after the secret

Anyone who has the secret can make your codes for ever. So the thing to protect isn't the six digits, which are useless in a minute. It is the QR code, and whatever your app has stored.

- **Don't save a screenshot of the QR code.** Your photos are probably copied to the cloud.
- **Don't send it to anyone.** No support team needs it.
- **Use an app that encrypts what it stores.**

On Android, apps can ask the system to create a key that they are never allowed to see. The app hands over data, and the system hands it back locked or unlocked. On many phones this happens in separate, secure hardware. If someone copies the app's files to another device, they have a locked box and no key.

[Authenticator](/projects/authenticator/), our app, stores everything in one encrypted file whose key is held that way. It has no internet permission, so it can't send your secrets anywhere even if it wanted to.

## Before you lose your phone

Do this now, while you still have it.

1. **Save the recovery codes** each website gave you. Print them, or keep them in a password manager. They are your way back in.
2. **Make an encrypted backup** of your authenticator app, and store it somewhere other than your phone. Ours asks for a passphrase and saves a file. Without that file and passphrase, nobody can recover your accounts, and that includes us.
3. **Add a second method** to the accounts that matter most, such as your email. A passkey on your laptop will do.

Your email account deserves the most care. Everything else can be reset from it.

## If you use our app

It scans QR codes from the camera or a saved image, takes 6, 7 or 8 digit codes, and shows the *next* code under the current one so you aren't caught by the timer. You can lock it with your fingerprint. That setting is off to begin with, so turn it on.

Two limits to know about. It can't read the bulk "transfer accounts" QR code from Google Authenticator, so you will need to add each account again. And it follows your phone's clock, so if that is wrong, the codes will be too.
