---
title: "How Chain Reaction Online keeps eight browsers in sync without a server"
linkTitle: "How the online version works"
date: 2026-06-15T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Chain Reaction Online has no game server. One player's browser runs the match for everyone else. Here is how that works, what it can't do, and the rule that differs between our two versions."
postType: "engineering"
topic: chain-reaction
part: 9
interactive: "Playable board"
coverAlt: "Several small game boards joined by lines to one board in the middle"
takeaways:
  - "Players connect directly to each other. The host's browser is the referee."
  - "Guests send a move and get back a finished turn, frame by frame. They never work out explosions themselves."
  - "Exploding cells one at a time gives different results from exploding them together. It is the easiest bug to write in this game."
  - "Our two versions disagree about one thing: what happens to the extra orbs in an overfull cell."
categories:
  - Engineering
  - Games
tags:
  - Chain Reaction
  - Multiplayer
  - Algorithms
sources:
  - title: "Chain Reaction source code (browser version)"
    url: "https://github.com/codefrydev/ChainReaction"
    note: "The C# rules, bots and tests"
  - title: "PeerJS documentation"
    url: "https://peerjs.com/docs/"
    note: "The library that handles the browser-to-browser connections"
next:
  - chain-reaction-facts-math-and-graph-theory-behind-the-game
  - inside-house-38-threejs-coordination-audit-and-stl-pipeline
  - introducing-frysharp-interactive-csharp-notebooks
params:
  relatedProjects:
    - chain-reaction-online
    - chain-reaction
---

There are two versions of our Chain Reaction. The [browser version](/projects/chain-reaction/) is C# running in the page through Blazor WebAssembly. It has the bots, the levels and the daily challenge, and everyone plays on one screen. [Chain Reaction Online](/projects/chain-reaction-online/) is a separate program in TypeScript, for people on different devices.

The rules fit on a postcard. Getting eight browsers to agree on what just happened took longer.

## Resolving a chain

A board needs two arrays: how many orbs are in each cell, and who owns them. A cell's critical mass doesn't need storing. It is the number of neighbours, which depends only on where the cell is.

The obvious way to handle an explosion is a function that bursts a cell and calls itself for each neighbour that is now full. It works in a quick test. It also gets the wrong answer.

Take two neighbouring middle cells, each holding four. Both are due to burst. In the rules they go at the same moment, and each ends up with one orb, thrown across by the other. Do them one after the other and the first throws an orb into the second *before* it bursts. That orb goes up with the rest, and the board ends up one orb short.

So explosions run in waves:

```js
while (wave.length) {
  // 1. Empty every bursting cell.
  const targets = [];
  for (const cell of wave) {
    orbs[cell] = 0;
    owner[cell] = EMPTY;
    targets.push(...neighbours[cell]);
  }

  // 2. Then hand out all their orbs.
  const next = [];
  for (const cell of targets) {
    orbs[cell] += 1;
    owner[cell] = player;
    const full = orbs[cell] >= criticalMass(cell);
    if (full && !next.includes(cell)) next.push(cell);
  }

  // 3. Whatever is full now goes next.
  wave = next;
}
```

Every cell in the wave empties first. Only then do any orbs land. It is also what you want for the animation, since each pass through the loop is one frame.

That loop has a problem. On a crowded board with one colour left, it [never ends](/blog/chain-reaction-facts-math-and-graph-theory-behind-the-game/). The browser version checks after every wave whether only one owner remains, and stops there.

## Who decides what happened?

With people on different devices, something has to be the authority. The usual answer is a server. We didn't want to run one for a free game, and we didn't need to.

Browsers can talk to each other directly over WebRTC. A small public service helps them find each other at the start. After that the messages go straight from one browser to another. In Chain Reaction Online every guest is connected to the host, and the host's browser is the referee.

A turn goes like this:

1. You tap a cell. Your browser sends the host four things: this is a move, the row, the column, and who you are.
2. The host checks that it is your turn and that the cell is yours to use. If not, the move is refused.
3. The host works out the whole chain.
4. It sends everybody one message with the finished turn: the board after **every wave**, the final board, whose turn is next, and when their time runs out.
5. Each browser plays those boards back at five a second.

Guests never work out an explosion. They play back what the host tells them.

It would be lighter to send only the move and let every browser do its own sums. The rules have no randomness, so they should all agree. But "should" is carrying a lot there. If one player has an old version open in a tab, or misses a message, two people are quietly playing different matches. Sending complete boards uses more data, but it means a player who drops out can be put right with a single message.

## The order things happen in

An early version of the host animated its own chain first and told the others afterwards. On the host's screen that looked fine. For everyone else, a long chain meant several seconds of nothing, and if anything interrupted the host, they never heard about the move at all.

Now each turn is one message. It goes out *before* the host starts its own animation, and every browser, the host's included, puts finished turns in a queue and plays them in order. Moves sent out of turn used to be ignored in silence. They get a refusal now, so the sender's board unlocks again.

## What you give up

Doing without a server has costs, and it is better to know them before you start a match.

- **If the host leaves, the match is over.** Nobody else can take the job. If the host refreshes the page, the room code still works but the board is gone.
- **Guests can come back.** Their browser keeps trying to reconnect, and their seat is held for a minute. Refreshing the tab brings the match back.
- **Some networks block it.** Strict office or school firewalls can stop browsers connecting to each other directly.
- **You are trusting the host.** They are running the rules. Between friends that is fine. It wouldn't do for a tournament.

## One rule, two answers

The two versions agree on everything you will find in a rulebook. They differ on something no rulebook mentions.

A cell can receive several orbs at once and end up holding more than its critical mass. A middle cell with three might get two and hold five. When it bursts, it throws four. What happens to the fifth?

- In the **browser version**, the cell is emptied. The fifth orb is gone.
- In the **online version**, the cell keeps it.

{{< board title="Where the two versions part ways" caption="The middle cell will receive two orbs at once. This board follows the browser version." turn="o" tap="1,1" after="Online, that cell would still be holding one orb. Here it is empty." static="The corner sets off two edges together. Both throw an orb into the middle cell, which then holds five and bursts. In the browser version it is left empty. In the online version one orb stays behind." >}}
o1 o2 b1 .  /
o2 o3 b2 .  /
.  b1 .  .  /
.  .  .  b1
{{< /board >}}

Nobody chose this. One line of code sets the count to zero and the other subtracts the critical mass. Both look right when you read them. We only noticed while counting orbs in simulated matches, when the totals didn't add up.

It has a side effect you can measure. In the browser version about three orbs vanish in a typical Classic match, and each one makes the match a turn longer.

## If you are building one

- **Test two full neighbours bursting together.** If your board is an orb short afterwards, you are exploding them one at a time.
- **Decide what happens to extra orbs, and write a test for it.**
- **Check for a winner after every wave,** not at the end of the chain. There may not be an end.
- **Keep the rules away from the drawing code.** Ours run without a screen, which is how we could play [a hundred thousand matches](/blog/chain-reaction-winning-strategies-corners-edges-and-cascades/) to find out whether corners matter.
