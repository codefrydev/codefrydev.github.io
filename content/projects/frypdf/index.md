---
title: "FryPDF"
seo_title: "FryPDF: free PDF tools for Windows and Mac"
date: 2026-08-31T00:00:00Z
lastmod: 2026-12-23
draft: false
description: "Merge, split, convert, fill and redact PDFs on your own computer, without uploading them to a website. Free and open source."
productType: "Program for Windows and Mac"
projectType: "desktop-app"
icon: "cfd-frypdf"
storeUrl: "https://apps.microsoft.com/store/detail/9P5GW2Q81B33?cid=DevShareMCLPCS"
storeLabel: "Get it from Microsoft Store"
links:
  - text: "Mac and other downloads"
    url: "https://github.com/codefrydev/frypdf/releases/latest"
  - text: "Source code"
    url: "https://github.com/codefrydev/frypdf"
# The blog post that covers this product best. Its cover is used on /projects/ and when the page is shared.
article: "getting-started-with-frypdf-desktop-studio"
facts:
  - name: "Price"
    value: "Free, open source (MIT)"
  - name: "Runs on"
    value: "Windows, and Macs with Apple chips"
  - name: "Version"
    value: "0.2.0. It is useful, and it is young"
  - name: "Your files"
    value: "Stay on your computer"
  - name: "Tools"
    value: "33, and 28 templates to start from"
  - name: "Made with"
    value: "C#, .NET 10 and Avalonia"
# What each of static/images/projects/<slug>/screenshot-1..3.webp shows.
screenshots:
  - "The home screen, with popular tools and recent documents"
  - "A report open in the editor, with page thumbnails and a formatting panel"
  - "The reader, showing one page and a strip of thumbnails"
categories:
  - Applications
tags:
  - FryPDF
  - PDF
  - Avalonia
  - Desktop App
  - Windows
  - macOS
  - Open Source
---

Search for "merge PDF" and you will find a hundred websites that want you to upload the file first. FryPDF does those jobs on your own computer instead. That matters when the file is a contract, a payslip or a passport.

## What it can do

| Job | Tools |
| :--- | :--- |
| **Tidy up pages** | Merge, split, rotate, reorder, crop, number |
| **Make it smaller or safer** | Compress, repair, redact, watermark |
| **Turn a PDF into something else** | Word, PowerPoint, Excel, plain text, images |
| **Turn something else into a PDF** | Word, PowerPoint, Excel, images, scans |
| **Fill things in** | Edit pages, complete and flatten forms |

There are 28 templates as well, for when you are starting from nothing.

## Installing it

**Windows:** get it from the Microsoft Store, or take the installer from the [releases page](https://github.com/codefrydev/frypdf/releases/latest).

**Mac with an Apple chip:**

```bash
brew install --cask prashantunity/tap/frypdf
```

macOS may refuse to open it the first time, because the app isn't notarised yet. The [notes for our Homebrew tap](https://github.com/PrashantUnity/homebrew-tap) explain why and what to do.

## Good to know

- **Redacting?** Use the **Redact PDF** tool, not a black shape in the page editor. [This is why it matters](/blog/getting-started-with-frypdf-desktop-studio/), and how to test the result in ten seconds.
- **Compressing may turn pages into images** if that makes the file smaller. Keep the original.
- **Signatures are pictures.** They are fine for an internal form, and not a legal digital signature.
- **Converting to Word keeps the words, not the layout.**
- **Reading scanned text** works straight away on a Mac. On Windows, install the free program Tesseract first.
- **It goes online for a few things**: looking for plug-ins when it starts, and fetching a web page, a font or a language pack when you ask.
