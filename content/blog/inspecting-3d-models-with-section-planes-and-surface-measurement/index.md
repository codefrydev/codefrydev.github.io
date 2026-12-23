---
title: "Six checks to run on a 3D file before you print or quote it"
linkTitle: "Six checks before you print"
date: 2026-12-20T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Open a STEP, STL or GLB file in your browser and find out in two minutes whether it is the right size, hollow, thick enough and in one piece. With a trick for measuring hole centres."
postType: "tutorial"
topic: 3d
part: 2
coverAlt: "A box cut open by a glowing plane to show its hollow inside"
takeaways:
  - "Check the overall size against something you know first. It catches the inch and millimetre mix-up at once."
  - "Cut the part open before you trust it. A solid and a hollow shell look the same from outside."
  - "To get the distance between two equal holes, measure from the left edge of one to the left edge of the other."
categories:
  - Engineering
  - Applications
tags:
  - 3D Printing
  - CAD
  - STEP
next:
  - converting-step-iges-cad-files-to-stl-3mf-in-browser
  - batch-converting-3d-meshes-to-glb-gltf-obj-offline
  - house-3d-architectural-planner-and-walkthrough-guide
params:
  relatedProjects:
    - online-3d-converter
---

A 3D file from someone else is a bit like a sealed box. The outside looks right. You find out about the inside eight hours into a print, or after you have sent a price.

These six checks take about two minutes and need nothing installed. We use [Online3D Converter](https://codefrydev.in/Online3DConverter/), which opens STEP, IGES, BREP, STL, OBJ, PLY, OFF, 3MF and GLB files inside the page without uploading them. The ideas work in any viewer.

## 1. Is it the size it should be?

Click the model and look at the **Bounding box** in the Inspector. It gives the overall width, depth and height in millimetres. Compare that with something you already know: the length on the drawing, or your own sense of how big a door handle is.

If it is 25.4 times too small, the file was made in inches and read as millimetres. If it is a thousand times out, somebody mixed up millimetres and metres. STL and OBJ files don't record their unit, so this happens all the time, and it is the easiest fault to spot and the most embarrassing to miss.

To fix it, change **Unitless input unit** to whatever the file was made in. STEP files carry their own unit and don't have this problem.

## 2. Is it the right way round?

Click through the preset views: front, back, left, right, top and bottom. You are looking for two things.

- **A mirror image.** Left-hand and right-hand brackets look nearly identical on their own. Check against a photo or the drawing.
- **Which way is up.** CAD programs mostly treat Z as up, and web and game formats use Y. A part that has come from one to the other is often lying on its back.

## 3. What is inside?

Switch on the **section plane** and drag it down through the part. It hides everything above the cut, so you can look in.

This is the check people skip, and it finds the most. You may see:

- walls that are much thinner than they looked from outside
- a pocket with no way out, which will trap resin or support material
- two solids overlapping where there should be one
- a rib or boss that stops just short of the wall it is meant to join

One thing to know: the cut isn't filled in. A solid block and an empty shell both look open when you slice them. To tell them apart, look for a second surface. A shell has an inner wall running parallel to the outer one. A solid has nothing in there.

The cut only moves up and down. To slice the part in another direction, export it as STL with a 90° rotation, open that copy, and cut again.

## 4. Are the walls thick enough?

With the section plane on, you can click points on the inside of the part. Slice through a wall and measure from its outer face to its inner one.

What counts as enough depends on how it is being made, so ask whoever is making it. As a starting point for ordinary filament printing, a wall should be at least two passes of the nozzle. With a common 0.4 mm nozzle that is 0.8 mm. Anything thinner may be left out of the print altogether.

Measure in two or three places. Walls that taper are easy to miss.

## 5. Do the holes line up?

You need the distance between the centres of two holes. There is nothing at the centre of a hole to click on.

{{< diagram name="hole-spacing" caption="When two holes are the same size, edge to edge on the same side is the same as centre to centre." >}}

Click the left edge of the first hole, then the left edge of the second. Because the holes are equal, both points are off centre by the same amount and the error cancels out.

If the holes are different sizes, add half the difference between their diameters, or take it away, depending on which one is on the left.

The Measure tool reads the exact point you click. It doesn't jump to corners or edges, so zoom in, take each measurement twice, and expect to be right to about a tenth of a millimetre rather than a thousandth.

## 6. Is it one part or several?

Look at **Mesh parts** in the Inspector. A STEP file of an assembly will have several, and you may only want one of them. If you expected a single bracket and the number says 4, ask before you go any further.

This is worth settling before you give a price. "One bracket" and "a bracket, two bushings and a cover plate" are different jobs.

## A note you can paste back

When something is wrong, say so in a way the other person can act on:

> I opened the STEP file you sent. The overall length measures 3.94 mm. Is the file in inches? I expected about 100 mm. Also, the wall behind the connector is 0.5 mm. Can it go to 1 mm?

That gets you a new file. "It doesn't look right" gets you a phone call.

## What a viewer can't tell you

It can't tell you whether the part is strong enough, whether a thread is the correct standard, or what tolerance the designer had in mind. For those you need the drawing, or the person who drew it.

Once everything checks out, you can [convert it for printing](/blog/converting-step-iges-cad-files-to-stl-3mf-in-browser/) in the same window.
