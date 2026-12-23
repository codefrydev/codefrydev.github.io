---
title: "FrySharp"
seo_title: "FrySharp: C# notebooks for Windows and Mac"
date: 2026-09-21T00:00:00Z
lastmod: 2026-12-23
draft: false
description: "Write some C#, run it, see the answer underneath, then change it and run it again. Notebooks for C#, with eight other languages alongside."
productType: "Program for Windows and Mac"
projectType: "devtools"
icon: "cfd-frysharp"
storeUrl: "https://apps.microsoft.com/detail/9mx55lk7c843?hl=en-US&gl=IN"
storeLabel: "Get it from Microsoft Store"
links:
  - text: "Source code"
    url: "https://github.com/PrashantUnity/CSharpPlayground"
# The blog post that covers this product best. Its cover is used on /projects/ and when the page is shared.
article: "introducing-frysharp-interactive-csharp-notebooks"
facts:
  - name: "Price"
    value: "Free, open source (MIT)"
  - name: "Runs on"
    value: "Windows, and Macs with Apple chips"
  - name: "C# version"
    value: "C# 13 on .NET 10"
  - name: "Other languages"
    value: "Python, JavaScript, Java, F#, SQL, Go, Rust, C++"
  - name: "Opens"
    value: "Its own notebooks, and Jupyter .ipynb files"
  - name: "Version"
    value: "2.1"
# What each of static/images/projects/<slug>/screenshot-1..3.webp shows.
screenshots:
  - "The home screen, with recent notebooks and a list of installed languages"
  - "A cell written in Go with a 3D scatter plot underneath"
  - "A grid with arrows tracing a path search, played back step by step"
categories:
  - Developer Tools
tags:
  - "C#"
  - Notebooks
  - Roslyn
  - Desktop App
  - Windows
  - macOS
  - Open Source
---

Sometimes you want to try an idea in C# without making a project for it. FrySharp is a notebook for that. Run a cell, look at the answer underneath, change it, and run it again. Whatever you loaded in the first cell is still there in the tenth.

```csharp
orders
    .Where(o => o.Total > 1000).Dump("Large orders")
    .GroupBy(o => o.City)
    .Select(g => new { City = g.Key, Value = g.Sum(o => o.Total) })
    .Dump("By city");
```

`Dump` shows a value and passes it along, so it can sit in the middle of a query.

## What you get

- **Packages in one line.** `#r "nuget: Humanizer"` and it is there.
- **A stop button that works**, even on `while (true)`.
- **Tables and charts** under the cell that made them.
- **Algorithms you can watch.** Record a search or a sort, then step through it.
- **Seventy-six worked interview problems** in 18 categories.
- **Other languages in the same notebook.** Start a cell with `#!python`, and pass values between them.

## Installing it

**Windows:** from the Microsoft Store.

**Mac with an Apple chip:**

```bash
brew install --cask prashantunity/tap/frysharp
```

macOS may refuse to open it the first time, because the app isn't notarised yet. The [notes for our Homebrew tap](https://github.com/PrashantUnity/homebrew-tap) explain why and what to do.

## What it doesn't do

- **It won't install languages for you.** A Rust cell needs Rust on your computer.
- **Go, Rust and C++ cells stand alone.** They don't share variables with the cells around them.
- **There is no Linux download.**
- **It isn't an IDE.** For a real project, use one.

Coming from Polyglot Notebooks, which Microsoft retired in 2026? [We compared the options](/blog/introducing-frysharp-interactive-csharp-notebooks/), including the ones we don't make.
