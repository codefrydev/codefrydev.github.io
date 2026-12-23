---
title: "How to add ads to your website: an AdSense setup, start to finish"
linkTitle: "Adding ads to a website"
date: 2026-12-23T12:00:00Z
draft: false
description: "We put ads on this blog and wrote down every step: approval, ads.txt, ad units, the code, Europe's consent message, and the placement rules that catch people out."
postType: "tutorial"
topic: software
interactive: "Ad code builder"
coverAlt: "A web page sketch with a game board, a yellow ad below it, and a 150 pixel gap marked between them"
takeaways:
  - "You need your own site with real content, and you must be 18. Google's review usually takes a few days, and sometimes up to four weeks."
  - "An ad needs two pieces of code: one script in the page's head, and a small block where the ad should go."
  - "Decide about **Auto ads** on day one. While it's on, Google chooses ad positions too."
  - "Never click your own ads, and keep them at least **150 pixels** from anything people play."
categories:
  - Tutorials
  - Software
tags:
  - AdSense
  - Web Development
  - Website
sources:
  - title: "Google AdSense Help, Eligibility requirements"
    url: "https://support.google.com/adsense/answer/9724?hl=en"
  - title: "Google AdSense Help, Connect your site to AdSense"
    url: "https://support.google.com/adsense/answer/7584263?hl=en"
    note: "The three ways to prove a site is yours, and review times"
  - title: "Google AdSense Help, Complete your account setup"
    url: "https://support.google.com/adsense/answer/76228?hl=en"
    note: "Includes the identity check introduced in June 2026"
  - title: "Google AdSense Help, Ads.txt guide"
    url: "https://support.google.com/adsense/answer/12171612?hl=en"
  - title: "Google AdSense Help, About Auto ads"
    url: "https://support.google.com/adsense/answer/9261805?hl=en"
  - title: "Google AdSense Help, Ad placement policies"
    url: "https://support.google.com/adsense/answer/1346295?hl=en"
  - title: "Google AdSense Help, Ads on game play pages"
    url: "https://support.google.com/adsense/answer/2768340?hl=en"
    note: "Where the 150 pixels come from"
  - title: "Google AdSense Help, Hide unfilled ad units"
    url: "https://support.google.com/adsense/answer/10762946?hl=en"
  - title: "Google AdSense Help, How you can help to prevent invalid traffic"
    url: "https://support.google.com/adsense/answer/1112983?hl=en"
  - title: "Google AdSense Help, Required content for your privacy policy"
    url: "https://support.google.com/adsense/answer/1348695?hl=en"
  - title: "Google AdSense Help, Consent requirements in Europe"
    url: "https://support.google.com/adsense/answer/13554116?hl=en"
  - title: "Google AdSense Help, Revenue share"
    url: "https://support.google.com/adsense/answer/180195?hl=en"
  - title: "Google AdSense Help, Payment thresholds"
    url: "https://support.google.com/adsense/answer/1709871?hl=en"
  - title: "Google Publisher Policies"
    url: "https://support.google.com/publisherpolicies/answer/10502938?hl=en"
    note: "No more ads than content"
  - title: "web.dev, Optimize Cumulative Layout Shift"
    url: "https://web.dev/articles/optimize-cls"
    note: "Why to hold space for an ad"
next:
  - understanding-offline-totp-two-factor-authentication
  - getting-started-with-frypdf-desktop-studio
  - 2048-strategy-corner-snake-and-the-forbidden-key
---

On 23 December 2026 we switched on the ads on this blog. Making the four ad units took a couple of minutes. Everything around them took the rest of the day.

This is the order we'd do it in if we started again, with the two mistakes we caught on the way. It uses Google AdSense, which is where most small sites begin, but the thinking is the same for other ad networks.

## Before you start: will Google say yes?

AdSense isn't open to every site. Check these first, because a refusal costs you weeks:

- **The site is yours, and so is the content.** Google asks for content that is original and worth visiting. Copied articles and half-built pages won't do.
- **You can edit its HTML.** You'll be pasting code into it.
- **It's live and easy to get around.** A site that's under construction won't be reviewed.
- **You are 18 or over.** If you're younger, a parent or guardian can sign up, and the payments go to them.

There's one newer step that older guides don't mention. Since June 2026, Google may ask you to prove who you are with a photo ID before any ads appear. You get 45 days to do it, and Google says most people finish in ten minutes.

## Step 1: connect your site

Create an account at [google.com/adsense](https://www.google.com/adsense/start/), add your site's address, and prove that the site is yours. There are three ways, and any one of them will do:

| Method | What you add | Good if |
| :--- | :--- | :--- |
| **Code snippet** | A script in the head of your pages | You want ads anyway. You'll need this script later |
| **ads.txt** | One line in a text file | You'll add this file in step 2 as well |
| **Meta tag** | A line in the head of your homepage | You don't want the ad script on your homepage |

Then press **Request review**, and wait. Your site will say *Getting ready* while Google looks at it. That usually takes a few days, and it can take two to four weeks. When it says **Ready**, you can show ads.

Don't remove your site and add it again to hurry things along. Google says that slows it down. Write another article instead.

## Step 2: add an ads.txt file

This is a public list of who may sell ads on your site. It stops someone else from selling fake ad space in your name. For AdSense it's a single line, and it has to open at the very top of your site, at `yoursite.com/ads.txt`.

It isn't compulsory, but Google strongly suggests it, because it shows advertisers that they're buying the real thing. Within a few days, the Sites page in AdSense should say *Authorised*.

## Step 3: decide about Auto ads

There are two ways to fill a site with ads, and you can use both at once.

**Auto ads** puts Google in charge. You add the script once, and Google decides where ads go: between paragraphs, stuck to the edge of the screen, or full screen between pages. It's the least work.

**Ad units** put you in charge. You make each ad space yourself and paste its code exactly where you want it.

Here's our first mistake. We had planned every ad position with care. Then we opened the settings and found that Auto ads was on. Google was free to add its own ads anywhere in our articles, including right beside the game boards that readers tap.

You can keep Auto ads for one part of a site and not another. Go to **Ads**, then **By site**, and click the pencil beside your site. Choose **Excluded pages**, enter a section such as `yoursite.com/blog/`, and pick *All pages under this section*. Then press **Apply to site**. We did that for this blog and left the rest alone.

## Step 4: make your ad units

Go to **Ads**, then **By ad unit**. There are four kinds:

| Kind | Best place for it |
| :--- | :--- |
| **Display** | Almost anywhere. It fits itself to the space |
| **In-article** | Between the sections of a long page |
| **In-feed** | Inside a list of posts or products |
| **Multiplex** | A grid of several ads, often at the end of a page |

Name each unit after its place, like *Blog - end of article*. Your reports list ads by name, and in three months' time *Ad 1* and *Ad 2* will tell you nothing.

When you save, AdSense shows you some code. The part that's different for each unit is `data-ad-slot`, a number with ten digits.

## Step 5: put the code on your page

Every ad needs two things. The script goes in the head of the page, once. The ad's own block goes wherever the ad should appear.

Type in your two numbers and this will write all of it for you, with two extras we'd recommend: space held ready for the ad, and a rule that hides the space when no ad arrives.

{{< demo kind="adcode" title="Ad code builder" fallback="This tool needs JavaScript. AdSense shows the same code when you save an ad unit." >}}The numbers below are made up. What you type stays in your browser.{{< /demo >}}

The extras matter more than they look. Without held space, your text jumps down the page when an ad loads, which annoys readers and counts against you in Google's page experience scores. And some ad spaces stay empty, because Google had no ad for that visitor. AdSense marks those as `unfilled`, so one line of CSS can hide them.

New ad units take a while to wake up. AdSense told us to allow anything from a few minutes to an hour. Empty spaces on the first evening are normal.

## Step 6: choose places that won't get you into trouble

This is where accounts get into difficulty, and it's nearly always about the same thing: clicks that nobody meant to make. Would these six pages pass?

{{< adquiz title="Would this pass?" caption="The yellow box is the ad." >}}
title text text gap label:Advertisements ad gap text | fine | An ad between two sections, with a label above it | It's clearly an ad, it isn't in the way, and there's nothing to press near it.
title text button:Download ad text | problem | An ad right under a download button | People aim for the button and hit the ad. Google's rules name this one. Menus, players and *next page* links need the same distance.
title text gap label:Useful_links ad gap text | problem | An ad under the heading “Useful links” | Only two labels are allowed: *Advertisements* and *Sponsored links*. Anything else hides what it is.
title board ad text | problem | An ad touching a game | Google strongly recommends at least 150 pixels between an ad and a game. Fast games may need more.
title text say:Click_an_ad_to_help_us! ad text | problem | A polite request to click | You can't ask, however nicely. That includes hints about supporting the site or its sponsors.
title text text text gap label:Advertisements ad | fine | One ad after the end of an article | The reader has finished, and nothing is competing with the ad. It's a good place for one.
{{< /adquiz >}}

Two more rules to know. A page can't have more ads than content. And you can't pay or reward anybody for clicking.

### How we space ours

This blog has playable boards all through it, so we wrote our own rules into the page template. An ad can only go before a heading. There are at least 350 words between two ads, at most three inside an article, and never one close to a board.

That was the plan. Then we opened all 31 articles at phone and desktop sizes, and measured the gaps in pixels. On two of them, the ad after the article was 145 pixels from a game. That was our second mistake, five pixels short. It's fixed now, and the lesson is to measure the real page instead of trusting the plan.

## Step 7: privacy, and the message for Europe

Ads use cookies, so your privacy policy has to say so. Google's list is short. Say that Google and other companies use cookies to show ads based on people's visits to your site and others, and tell readers how to opt out of personalised ads.

For visitors from the European Economic Area, the UK and Switzerland, you also need a consent message from a provider that Google has certified. The free one is built in:

1. Open **Privacy and messaging**, then **European regulations**, and create a message.
2. Choose your site, and give it the address of your privacy policy.
3. Turn on **Do not consent** for every country. It's off to begin with, but saying no should be as easy as saying yes.
4. Publish it.

You won't see the message yourself unless you're in one of those countries. To check it, add `?fc=alwaysshow&fctype=gdpr` to the end of any address on your site. It took ours less than an hour to appear.

## Step 8: never click your own ads

Not to test them, and not because one looks interesting. Google counts it as invalid traffic even if you meant no harm, and too much of it can close your account. Ask your family and friends not to help you, either.

To see which ads are showing, use the **Ad review centre** in AdSense. It lets you look at them safely.

## What will it earn?

Nobody honest can tell you. It depends on how many people visit, where they live, and what your pages are about. Google gives you 80% of what's left after the advertiser's own platform has taken its fee. When the advertiser uses Google Ads, that works out at about 68% of what they paid.

You're paid once your balance reaches a threshold: $100, €70 or £60, depending on your currency. Before that, at $10, Google may post you a letter with a PIN to check your address. On a small site, that first payment can be a long time coming.

So treat ads as a thank-you for work you'd be doing anyway. The best thing you can do for your ad income is to write something people want to read.

## A checklist

1. **Original content**, live, and easy to get around.
2. **Site says Ready**, and `ads.txt` says *Authorised*.
3. **Auto ads**: on, off, or kept out of some sections. Whichever it is, on purpose.
4. **One ad unit for each place**, with a name you'll understand later.
5. **Space held** for each ad, and hidden when it's empty.
6. **Label** says *Advertisements* or *Sponsored links*.
7. **Distances measured** on a phone and on a computer.
8. **Privacy policy** updated, and the message for Europe published.

## Questions people ask

### Why is my ad space blank?

Most often because the unit is new, so give it an hour. After that, check that your site says *Ready*, and that the number in your code matches the unit. An ad blocker in your own browser will do it too.

### Do I need WordPress?

No. Any site will do if you can edit its HTML. This one is built with [Hugo](https://gohugo.io/). On WordPress, a plugin such as Google's own Site Kit can add the script for you.

### How many ads should a page have?

Google doesn't give a number, only the rule that ads can't outweigh content. We use one for roughly every 350 words, and at most three inside an article.

### Can I put ads inside a game?

Not next to the play area. Google has [a separate tool for games](https://developers.google.com/ad-placement), which shows ads between rounds. [Chain Reaction](/ChainReaction/) uses it.
