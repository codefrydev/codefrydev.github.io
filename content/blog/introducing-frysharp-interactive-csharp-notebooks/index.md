---
title: "Polyglot Notebooks is gone. What are the options for C# notebooks now?"
linkTitle: "C# notebooks after Polyglot"
date: 2026-09-25T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Microsoft retired Polyglot Notebooks and .NET Interactive in spring 2026. A fair comparison of what is left: file-based apps, LINQPad, Jupyter and FrySharp, the one we make."
postType: "engineering"
topic: software
coverAlt: "Three notebook cells stacked, the last one showing a grid with a path traced through it"
takeaways:
  - "The Polyglot Notebooks extension was deprecated on 27 March 2026 and .NET Interactive on 24 April. Installed copies still run, for now."
  - "Microsoft points C# users to **file-based apps**: `dotnet run file.cs`, no project needed. They are good, and they aren't notebooks."
  - "If you need cells that remember each other, look at LINQPad, or at FrySharp, which is ours and is free."
  - "Your old `.ipynb` files aren't stranded. FrySharp opens them."
categories:
  - Engineering
  - Developer Tools
tags:
  - C#
  - Notebooks
  - Roslyn
sources:
  - title: "Deprecation announcement: Polyglot Notebooks and .NET Interactive, GitHub issue #4163"
    url: "https://github.com/dotnet/interactive/issues/4163"
  - title: "File-based apps, Microsoft Learn"
    url: "https://learn.microsoft.com/en-us/dotnet/core/sdk/file-based-apps"
  - title: "LINQPad"
    url: "https://www.linqpad.net/"
  - title: "FrySharp source code"
    url: "https://github.com/PrashantUnity/CSharpPlayground"
next:
  - understanding-offline-totp-two-factor-authentication
  - building-chain-reaction-online-multiplayer-architecture
  - getting-started-with-frypdf-desktop-studio
params:
  relatedProjects:
    - frysharp
---

On 11 February 2026 Microsoft opened an issue on GitHub with a megaphone in the title. Polyglot Notebooks, the extension that let you run C# in notebook cells inside VS Code, would be deprecated on 27 March. .NET Interactive, the engine underneath, would follow on 24 April. The repository was archived a few days later.

If you had teaching material, runbooks or a folder of half-finished experiments in it, you got six weeks' notice for the extension and ten for the engine.

## What still works

The extension keeps working if you don't uninstall it. Nobody will fix bugs, and Microsoft warns that a future VS Code update may break it. The engine carries on too, until a new .NET SDK does something it doesn't expect.

So there is no emergency. There is a slow leak, and it is worth moving before you are standing in it.

Your notebooks themselves are safe. An `.ipynb` file is plain JSON, and other programs can read it.

## The options

| | File-based apps | LINQPad | Jupyter with a C# kernel | FrySharp |
| :--- | :--- | :--- | :--- | :--- |
| **From** | Microsoft | Joseph Albahari | Community | Us |
| **Runs on** | Anywhere .NET 10 does | Windows, macOS | Anywhere | Windows, macOS (Apple chips) |
| **Cells that share state** | No | Queries, not cells | Yes | Yes |
| **Charts and tables inline** | No | Yes | Yes | Yes |
| **Price** | Free | Free edition, paid upgrades | Free | Free, open source (MIT) |
| **Best for** | Scripts | LINQ and databases | Mixed Python teams | Learning, exploring, several languages |

### File-based apps

This is what Microsoft recommends for C#, and for a lot of people it is the right answer. From .NET 10 you can run a single file with no project around it.

```csharp
#:package Humanizer@2.14.1

using Humanizer;

var launch = new DateTime(2026, 4, 24);
Console.WriteLine($".NET Interactive ended {launch.Humanize()}");
```

```bash
dotnet run notes.cs
```

It starts quickly, it works in any editor, and you can turn it into a proper project later. What it isn't is a notebook. The file runs from top to bottom every time. If line 3 loads a million rows and you want to try six ideas on line 40, you load them six times.

### LINQPad

LINQPad has been the C# scratchpad of choice for years. If you mostly query databases and look at the results, use it. The standard edition is free and it now runs on macOS too.

### Jupyter

VS Code still has a good Jupyter extension, and Microsoft suggests it for other languages. It is the natural choice if your team already lives in Python. For C# you depend on a kernel that somebody is still looking after, so check that before you commit.

## Where FrySharp fits

We make [FrySharp](/projects/frysharp/), so read this part with that in mind.

It is a desktop app built around notebooks, and it starts with C#. Cells keep their state. Run one that loads your data, then change the next one as often as you like.

```csharp
var json = File.ReadAllText("orders.json");
var orders = JsonSerializer.Deserialize<List<Order>>(json);
```

```csharp
orders
    .Where(o => o.Total > 1000).Dump("Large orders")
    .GroupBy(o => o.City)
    .Select(g => new { City = g.Key, Value = g.Sum(o => o.Total) })
    .OrderByDescending(x => x.Value)
    .Dump("By city");
```

`Dump` shows a value and then passes it along, so you can put one in the middle of a query to see what is going on. NuGet packages take one line: `#r "nuget: Humanizer"`.

Three things it does that we missed elsewhere:

**Other languages in the same notebook.** Start a cell with `#!python` and it is a Python cell. JavaScript, Java, F#, Go, Rust, C++ and SQL work the same way, as long as you have that language installed. You can hand a value from one to another. It is copied across as JSON, so it suits lists and records rather than open connections.

**A stop button that works.** Anyone who has written `while (true)` in a notebook knows the feeling. FrySharp adds a tiny check inside every loop when it compiles your cell, so it can interrupt a runaway one without killing everything you have loaded.

**Pictures of algorithms.** You can record a search or a sort as it runs, then play it back step by step.

```csharp
var maze = new[] { "S.#", "..T" };
var tracker = MatrixTracker.Create(maze, "Shortest path");

tracker.Visit(0, 0);
tracker.Enqueue(1, 0, from: (0, 0));
tracker.Visit(1, 0);
tracker.Enqueue(1, 1, from: (1, 0));
tracker.Visit(1, 1);
tracker.Visit(1, 2);
tracker.MarkPath(new[] { (0, 0), (1, 0), (1, 1), (1, 2) });

Display.Visualizer(tracker);
```

There is a set of 76 classic interview problems with worked answers that use it, if you would like to see how someone else's solution moves.

{{< screens project="frysharp" caption="The home screen, a Go cell drawing points in 3D, and a path search played back on a grid." >}}
1 | FrySharp's home screen with recent notebooks and a list of installed languages
2 | A notebook cell written in Go with a 3D scatter plot underneath
3 | A C# notebook showing a grid with arrows tracing a breadth-first search
{{< /screens >}}

### What it doesn't do

- **No Linux download**, although the code is tested there.
- **It won't install languages for you.** If you want a Rust cell you need Rust.
- **C# stops at version 13** for now. File-based apps give you the newest compiler.
- **It is a small, young project.** LINQPad has been around for well over fifteen years.

## Moving a notebook over

1. Open the `.ipynb` in FrySharp.
2. Press **Run All** on a clean start. Hidden dependencies on old cells show up straight away.
3. Fix the magic commands. `#r "nuget: ..."` and `#!python` work the same. A few of the rarer ones don't exist.
4. Keep the original until you have used the new one for a week.

If the notebook turns out to be a script that you always run from top to bottom, stop. Save it as a `.cs` file and use `dotnet run`. You will have less to look after.

## Getting it

On Windows, FrySharp is in the Microsoft Store. On a Mac with an Apple chip:

```bash
brew install --cask prashantunity/tap/frysharp
```

macOS may refuse to open it the first time, because the app isn't notarised yet. The [notes for our Homebrew tap](https://github.com/PrashantUnity/homebrew-tap) explain how to allow it.

If you find a notebook that doesn't open properly, [send it to us](/contact-us/). Those are the bugs we most want to hear about.
