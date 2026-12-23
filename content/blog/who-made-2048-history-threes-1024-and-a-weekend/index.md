---
title: "Who made 2048? The weekend project that outran the game it copied"
linkTitle: "The story: who made 2048"
date: 2026-12-23T05:00:00Z
draft: false
description: "A 19-year-old wrote 2048 as a copy of a copy of a game that took 14 months. We read the change log, the launch-day thread and the angry letter, then tested its boldest claim."
postType: "devlog"
topic: "2048"
part: 4
interactive: "Run the script"
coverAlt: "Three overlapping tiles, each larger and brighter than the one it copies"
takeaways:
  - "Gabriele Cirulli wrote 2048 between 5 and 9 March 2014. The tiles learned to join on the Sunday evening, and by Monday it was the top story on Hacker News."
  - "It copied 1024, which copied **Threes**, a game two people had spent 14 months on."
  - "The makers of Threes said a simple script could beat 2048. We ran that script 19.6 million times and it never did."
  - "Cirulli never got rich from it. A company that turned his free code into an app did well."
categories:
  - Games
  - Devlog
tags:
  - "2048"
  - Game Design
  - Browser Games
sources:
  - title: "2048 on Hacker News, 10 March 2014"
    url: "https://news.ycombinator.com/item?id=7373566"
    note: "The launch-day thread, with Cirulli's comments and the first wins"
  - title: "gabrielecirulli/2048, change log"
    url: "https://github.com/gabrielecirulli/2048/commits/master/"
    note: "When each part was written"
  - title: "Vollmer and Wohlwend (2014), The Rip-offs & Making Our Original Game"
    url: "https://asherv.com/threes/threemails/"
    note: "The letter, and the emails behind Threes"
  - title: "Cirulli (May 2014), 2048, success and me"
    url: "https://web.archive.org/web/20140517152011/http://gabrielecirulli.com/articles/2048-success-and-me"
    note: "His own account, from the Internet Archive"
  - title: "TechCrunch (24 March 2014), Clones, Clones Everywhere"
    url: "https://techcrunch.com/2014/03/24/clones-clones-everywhere-1024-2048-and-other-copies-of-popular-paid-game-threes-fill-the-app-stores/"
    note: "Threes, 1024 and the first web version"
  - title: "City A.M. (17 March 2014), How one 19 year old won the internet"
    url: "https://www.cityam.com/blog-1395045472-how-one-19-year-old-won-internet-addictive-puzzler-2048/"
  - title: "The Wall Street Journal (18 March 2014)"
    url: "https://web.archive.org/web/20140319233352/https://blogs.wsj.com/digits/2014/03/18/want-to-stay-anonymous-dont-make-a-hit-computer-game/"
  - title: "CNBC (26 March 2014), 19-year-old makes viral game hit in a weekend"
    url: "https://www.cnbc.com/2014/03/26/19-year-old-makes-viral-game-hit-in-a-weekend.html"
  - title: "Pocket Gamer (7 April 2014), 15 new clones every day"
    url: "https://www.pocketgamer.com/threes/there-are-15-new-threes-2048-clones-released-on-the-app-store-every-day/"
  - title: "The Verge (2022), Revisiting Threes, 2048, and the endless chain of ripoffs"
    url: "https://www.theverge.com/22914955/threes-2048-ketchapp-copycats-clones-mobile-games"
    note: "What became of everyone"
  - title: "The Verge (20 June 2017), someone actually beat Threes"
    url: "https://www.theverge.com/tldr/2017/6/20/15836462/threes-mobile-puzzle-ios-android-end-high-score-12288-how"
  - title: "Threes, Wikipedia"
    url: "https://en.wikipedia.org/wiki/Threes"
  - title: "2048EndgameTablebase"
    url: "https://github.com/game-difficulty/2048EndgameTablebase"
    note: "The strongest program we found, with its results"
next:
  - how-to-play-2048-rules-merging-and-new-tiles
  - 2048-maths-highest-tile-best-score-and-fake-screenshots
  - tiny-fish-casual-aquarium-arcade-game-on-android
params:
  relatedGames:
    - "2048"
---

A few minutes after eight on the evening of Sunday 9 March 2014, a 19-year-old in northern Italy got two tiles to join together. He was writing a game for fun. By the next afternoon it was the top story on Hacker News, and two weeks after that it had been played 100 million times.

That's the legend of 2048, more or less, and it's true. It leaves out the people whose idea it was.

## A copy of a copy

The idea belonged to Asher Vollmer and Greg Wohlwend. Vollmer wrote the first version in a single night. Then the two of them spent 14 months finding out how little it needed. They tried sushi, chess pieces, a monster that ate tiles, and broccoli and cheese soup. In the end they threw it all out and went back to plain numbers.

The result was **Threes**. It went on sale for the iPhone on 6 February 2014, for $1.99.

Three weeks later a free game called **1024** turned up in the App Store. It had bigger slides, simpler joins, and a description that pointed out you needn't pay for Threes. Then somebody known as Saming put a version on the web and called it **2048**.

Gabriele Cirulli had been playing those last two and couldn't stop. He found the web one hard to follow, because the tiles jumped about without any animation. So he decided to make his own.

## What the change log shows

His code is public, and so is the record of every change he saved. You can watch the game being built. Times here are UTC, an hour behind Italy.

{{< timeline >}}
Wed 5 March, 14:20 | The first entry. He spends the afternoon on how it looks: fonts, colours, the glow on the big tiles.
Wed, 16:07 | He adds a picture of the game to the project page. There is no game yet.
Sat 8 March, 11:50 | The first working grid.
Sun 9 March, 13:32 | Tiles can slide.
Sun, 19:03 | Tiles can join.
Sun, 22:43 | You can win.
Sun, 23:13 | The link to play it goes up.
Mon 10 March, 15:44 | Somebody else posts it on Hacker News.
{{< /timeline >}}

So "made in a weekend" is about right for the rules. The look came first, three days before a single tile could move. There's still a staged picture on that page today, and [its numbers don't add up](/blog/2048-maths-highest-tile-best-score-and-fake-screenshots/).

## Monday

Cirulli had shared the game on a site for designers, hoping somebody would comment on the visuals. He found out about Hacker News from a friend.

At 16:35 he joined the thread, a little stunned. It had been a weekend project, he explained, based on 1024. He'd only heard of Threes that day.

People wanted to know whether anybody had won. At 17:26 his statistics said nobody had, though it turned out that the counter was broken. Then, at 17:50, two hours after the link went up, someone posted a screenshot and said they'd beaten it on their first try.

The account was Greg Wohlwend's. The first person in the thread to report a clear win at 2048 was the artist who drew Threes. He had been practising for 14 months.

{{< stats >}}
33 million | games in the first week, and 0.7% of them won
100 million | games by 26 March, with about 1% won
23 million | people had played it by 9 May
{{< /stats >}}

By 19 March it was in [an xkcd comic](https://xkcd.com/1344/). Its maker wasn't among the winners. Nine days in, he said he hadn't come close to making a 1024.

## The letter

At the end of March, Vollmer and Wohlwend published an open letter. With it came about 45,000 words of the emails they had written to each other while making Threes.

They didn't object to people building on ideas. What hurt was the speed of it, and being told that Threes was a copy of 2048. They also said that 2048 was broken as a design. Both of them had beaten it at the first attempt. And they described a script that could beat it too: press up, then right, over and over, with a left on every hundredth press.

That last claim can be checked.

{{< demo kind="t48-lab" mode="letter" title="The script from the letter" >}}Press Run. Your browser will play as many games as it can and keep count.{{< /demo >}}

We ran it 19,638,000 times. The best it ever managed was a 1024, about once in every 6,000 games. It never made a 2048. In case it was only getting stuck, we let it press *down* when nothing else would move, and played another 7.3 million. The result was the same.

We also checked the original code from that week. The rules were the ones we tested.

So the letter was wrong about the script. It was right about what mattered. 2048 *is* a far easier game than Threes. People were winning it within two hours. The first win at Threes that its makers acknowledged came on 20 June 2017, three years and four months after it went on sale.

They had even tried a simpler way of joining tiles, much like the one in 2048, while they were designing Threes. They dropped it because it made the game too easy. It turned out that millions of people wanted exactly that.

## Who got the money

Cirulli didn't sell his game. It was based on other people's work, and profiting from it felt wrong to him. He took a few hundred dollars in donations and left it at that.

He had put the code online under the MIT licence, which lets anyone use it for anything. Years later he told The Verge why he'd picked that one. It was the shortest.

Just over a week after his version appeared, a French company called Ketchapp had an app in the App Store, also called 2048. It went to the top of the games chart, and in 2022 the company put its downloads at more than 100 million. It had plenty of company. In April 2014, Pocket Gamer counted about 15 new copies of Threes and 2048 every day.

Cirulli changed his mind in May and brought out an app of his own. He wrote honestly about how miserable the choice had made him, and how sure he was that people would call him a hypocrite.

Threes did well too, and years later it was still selling. When The Verge caught up with everyone in 2022, neither of its makers held anything against Cirulli. The person Vollmer felt sorry for was him.

## How far people have pushed it

The highest tile that can exist is [131,072](/blog/2048-maths-highest-tile-best-score-and-fake-screenshots/#why-no-tile-can-pass-131072). We couldn't find a game with convincing evidence that reached it without an undo button.

- **Programs.** The strongest one we found makes a 65,536 in 8.4% of its games. That's from its author's test of 1,200 games.
- **People.** The best human score we found with a video behind it is 1,314,064, with a 65,536 tile, played on the community site 2048verse on 31 December 2023. The player now calls it a *former* record, so somebody has gone higher.

Plenty of pages will give you a different world record. The ones we read disagreed by a factor of more than ten, and hardly any said where their number came from.

## Where ours fits in

[Our 2048](/2048/) went online on 10 March 2026, twelve years to the day after the original reached Hacker News. It keeps Cirulli's rules, and like his it's open source under the MIT licence.

So ours is a copy too, a few links further down the same chain. If you enjoy it, play [Threes](https://asherv.com/threes/) as well. It's harder, and it came first.
