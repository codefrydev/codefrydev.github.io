---
title: "That black box isn't hiding anything: how to redact a PDF properly"
linkTitle: "How to redact a PDF properly"
date: 2026-09-02T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Draw a black rectangle over text in a PDF and the words are still there to copy. See it happen, learn the ten-second test, and see which PDF jobs you can do without uploading a file."
postType: "tutorial"
topic: software
pick: 1
interactive: "Try to copy it"
coverAlt: "A page of text with black bars, one of which is lifting up to show the words underneath"
takeaways:
  - "A black rectangle covers text. It doesn't remove it."
  - "Test every redacted file: select all, copy, and paste into a blank note."
  - "Use a tool that deletes the content, not a drawing tool."
  - "You can merge, split, compress and convert PDFs on your own computer. There is no need to give the file to a website."
categories:
  - Applications
  - Tutorials
tags:
  - PDF
  - Security
  - Offline-First
sources:
  - title: "Bland, Iyer and Levchenko (2023), Story Beyond the Eye: Glyph Positions Break PDF Text Redaction"
    url: "https://petsymposium.org/popets/2023/popets-2023-0069.php"
    note: "Proceedings on Privacy Enhancing Technologies"
  - title: "FBI warns about online file converter sites, CBS News Colorado (March 2025)"
    url: "https://www.cbsnews.com/colorado/news/fbi-online-file-converter-malware-steal-private-information/"
  - title: "FryPDF source code"
    url: "https://github.com/codefrydev/frypdf"
next:
  - understanding-offline-totp-two-factor-authentication
  - converting-step-iges-cad-files-to-stl-3mf-in-browser
  - introducing-frysharp-interactive-csharp-notebooks
params:
  relatedProjects:
    - frypdf
---

You need to send a contract to someone, minus the bank details. You open it in a PDF editor, draw a black rectangle over the account number, and save. It looks exactly like the documents on the news.

Now try copying the line.

{{< demo kind="redact" title="Two documents that look the same" >}}Press the buttons, or select the text yourself.{{< /demo >}}

In the first one the number was never removed. The rectangle is just a shape sitting on top of it. Copy and paste go straight through, and so does a search engine.

## Why this happens

A PDF isn't a picture of a page. It is a list of instructions: *put these words here, draw a line there, place this image*. When you add a black rectangle you add one more instruction to the end of the list. The words are still in there, a few lines up.

People who should know better get this wrong all the time. In 2023, researchers at the University of Illinois tested eleven popular redaction tools. Some offered no protection at all: you could copy the text straight out. Even tools that did delete the text often left the exact spacing around the gap, and the researchers showed that the width of that gap can be enough to work out a name.

## The ten-second test

Do this to every file before you send it, whatever program you used.

1. Open the finished PDF.
2. Press `Ctrl`+`A`, then `Ctrl`+`C`. On a Mac use `Cmd`.
3. Paste into an empty note.
4. Search it for something you meant to hide.

If it is there, the redaction failed. If you get nothing at all, the page is probably an image now, which is fine.

Then check the parts nobody looks at: the document's title and author, comments, and attached files. Those are often where the real leak is.

## How to do it properly

**Best: remove the text at the source.** If you have the original Word file, delete the words there, type `[removed]`, and make a new PDF. Nothing can leak because it was never in the file. It also hides how long the missing text was.

**Next best: use a tool that really redacts.** It should delete the content and then draw the box. After saving, run the test.

**If you have neither:** print the page, cover the words on paper, and scan it. It is slow and it works.

Don't use the highlighter in black. Don't use a drawing tool, a sticky note, or white text on a white background.

## Doing it in FryPDF

[FryPDF](/projects/frypdf/) is our PDF program for Windows and for Macs with Apple chips. It has a tool for this job, called **Redact PDF**.

1. Open **All Tools** and choose **Redact PDF**. It is separate from the page editor.
2. Add your file. Search for the words you want gone, or draw boxes over them. The search looks for exact text, so check other spellings and formats.
3. Leave the permanent option switched on. Every page you marked is turned into an image with the boxes burned in, and the original text of that page is thrown away.
4. Save under a new name, and **run the ten-second test**.

The cost is that you can no longer select or search text on those pages. For a page you are hiding things on, that is a fair trade.

One warning. FryPDF also has a page editor where you can draw shapes. A black shape in the editor is for decoration. **It isn't redaction, and you shouldn't use it as one.**

## Why do this on your own computer?

Search for "merge PDF" and you will find a hundred websites that will do it for nothing. To use one you upload the file, and then you hope.

Usually nothing bad happens. But in March 2025 the FBI's Denver office warned about free converter sites that return files with malware inside, or search the documents people upload for passwords, bank details and identity numbers. The file you were about to redact is exactly the kind they are looking for.

You don't have to take the risk, because most PDF jobs don't need the internet at all. In FryPDF these run on your computer:

| Job | Tools |
| :--- | :--- |
| **Tidy up pages** | Merge, split, rotate, reorder, crop, add page numbers |
| **Make it smaller or safer** | Compress, repair, redact, watermark |
| **Turn a PDF into something else** | Word, PowerPoint, Excel, plain text, images |
| **Turn something else into a PDF** | Word, PowerPoint, Excel, images, scans |
| **Fill things in** | Edit pages, complete and flatten forms |

It does go online for a few things: to check for plug-ins when it starts, and when you ask it to fetch a web page, a font or a language pack.

## Things to know before you rely on it

FryPDF is at version 0.2. It is useful now, and it is young.

- **Compressing may turn pages into images** if that makes the file smaller. You would lose selectable text, so keep the original.
- **Signatures are pictures of signatures.** They are fine for an internal form. They aren't cryptographic, so don't use them where a digital signature is required by law.
- **The summariser picks sentences, it doesn't write them.** It counts words to find the ones that look most important. It is quick and private, and it won't rephrase anything.
- **Converting to Word keeps the words, not the layout.** Expect to tidy up afterwards.
- **Reading text from scans** works straight away on a Mac. On Windows you need to install a free program called Tesseract first.

## If you remember one thing

A redaction isn't finished when it looks right. It is finished when you have tried to copy it and got nothing.
