---
title: "STEP to STL: what the quality setting really changes"
linkTitle: "STEP to STL, and the quality setting"
date: 2026-12-20T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "Converting STEP, IGES or BREP to STL turns smooth curves into flat triangles. See how many you need, why printed holes come out tight, and how to convert a file without uploading it."
postType: "tutorial"
topic: 3d
part: 1
interactive: "Tolerance slider"
coverAlt: "A circle drawn three times with more and more straight sides until it looks round"
takeaways:
  - "STEP stores a true circle. STL stores flat triangles, so every curve becomes a polygon."
  - "**Standard** is right for most prints. On a 50 mm cylinder its flats are 0.03 mm deep."
  - "Holes come out slightly small, because the flats cut across the inside of the curve."
  - "STL files don't record a unit. 3MF files do, so choose 3MF if your slicer opens it."
categories:
  - Engineering
  - Applications
tags:
  - 3D Printing
  - CAD
  - STEP
  - STL
sources:
  - title: "Open CASCADE Technology: Mesh user guide"
    url: "https://occt3d.com/dev/doc/overview/html/occt_user_guides__mesh.html"
    note: "Defines linear and angular deflection"
  - title: "Library of Congress: STL (STereoLithography) File Format, Binary"
    url: "https://www.loc.gov/preservation/digital/formats/fdd/fdd000505.shtml"
  - title: "3MF Core Specification"
    url: "https://github.com/3MFConsortium/spec_core/blob/master/3MF%20Core%20Specification.md"
    note: "Units, section 3.4"
  - title: "FBI warning on online file converters, CBS News Colorado (March 2025)"
    url: "https://www.cbsnews.com/colorado/news/fbi-online-file-converter-malware-steal-private-information/"
  - title: "Online3D Converter source code"
    url: "https://github.com/PrashantUnity/Online3DConverter"
next:
  - inspecting-3d-models-with-section-planes-and-surface-measurement
  - batch-converting-3d-meshes-to-glb-gltf-obj-offline
  - inside-house-38-threejs-coordination-audit-and-stl-pipeline
params:
  relatedProjects:
    - online-3d-converter
---

Somebody sends you a STEP file. Your slicer wants an STL. You find a converter, there is a box marked "quality", and you leave it alone because nothing explains what it does.

Here is what it does.

A STEP file describes a hole as a hole: a circle of this radius, at this point. An STL file can't do that. All it can hold is a list of flat triangles. So a converter has to replace every curve with straight lines, and the quality setting decides how many.

{{< demo kind="facets" title="How round is round enough?" >}}The dashed line is the true circle. The solid shape is what ends up in the STL. The part is assumed to average 100 mm across.{{< /demo >}}

## Convert a file

1. Open [Online3D Converter](https://codefrydev.in/Online3DConverter/). It downloads its CAD engine on the first visit, about 3 MB. Wait for the badge to say **Offline · CAD ready**.
2. Drop in your `.step`, `.stp`, `.iges`, `.igs`, `.brep` or `.brp` file.
3. Pick a **CAD mesh quality**. Standard is the default and it is usually right.
4. Under **Advanced transforms**, rotate the part so it lies flat, and tick **Move lowest Z to zero** so it sits on the bed.
5. Tick **STL**, **3MF** or both, and export.

Your file isn't uploaded. The conversion runs inside the page, and once the badge has appeared the tab will work with the network switched off. That matters for unreleased parts, and there is a wider reason to care: in March 2025 the FBI's Denver office warned that some free converter sites send back malware, or search the files people give them for personal details.

## What each setting gives you

We made a plain cylinder, 50 mm across and 100 mm tall, saved it as STEP, and converted it at each setting.

| Quality | Triangles | Width of the mesh | Short by |
| :--- | :--- | :--- | :--- |
| Draft | 88 | 49.77 mm | 0.23 mm |
| **Standard** | 240 | 49.97 mm | 0.03 mm |
| Fine | 544 | 49.99 mm | 0.01 mm |
| Ultra | 1,088 | 50.00 mm | under 0.01 mm |

A common printer nozzle lays down a line 0.4 mm wide. It can't show you a flat that is 0.03 mm deep. Going from Standard to Ultra makes the file more than four times bigger and the print looks the same.

- **Draft** for checking the size and shape on screen.
- **Standard** for nearly everything you print in plastic filament.
- **Fine** for resin printing, large visible curves and press fits.
- **Ultra** when you are measuring the result. Expect big files.

## Why holes come out tight

The corners of the polygon sit on the true circle, so the straight sides cut *inside* it.

On the outside of a shaft that makes the part a touch slimmer. On the inside of a hole it does the same thing, and there it hurts. The flats stick into the space where your bolt is meant to go. At Draft quality, our 50 mm hole has lost almost a quarter of a millimetre before the printer has done anything wrong.

If a peg that fits in CAD jams in the print, try the next quality up before you start editing the model. And if the fit is important, give the hole some clearance anyway. Printers have opinions of their own.

## There are two limits, not one

Each preset sets two numbers.

**Linear deflection** is the widest gap allowed between the curve and the flat that replaces it. It controls big curves.

**Angular deflection** is the sharpest turn allowed between one flat and the next. It protects small ones.

You can see why you need both by converting a part with a large feature and a tiny one. We put the 50 mm cylinder and a 2 mm pin in one file. At Standard the cylinder got 220 triangles and the pin got 164. Then we loosened only the angle. The cylinder didn't change at all. The pin fell to 44 triangles and stopped looking round.

If small holes and fillets look rough while the big surfaces are fine, the angle is the one to tighten.

## The number isn't in millimetres

This catches out people who use **Custom**. In the presets, linear deflection is a *fraction of the size of the part*, not a distance. Standard is 0.001, which means one thousandth of the part's average width, depth and height.

| Quality | Fraction | On a part averaging 100 mm | On a part averaging 1 m |
| :--- | :--- | :--- | :--- |
| Draft | 0.01 | 1 mm | 10 mm |
| Standard | 0.001 | 0.1 mm | 1 mm |
| Fine | 0.0002 | 0.02 mm | 0.2 mm |
| Ultra | 0.00005 | 0.005 mm | 0.05 mm |

That is sensible for a single part, since it scales with it. It is less helpful for a big assembly with small pieces in it, because the size of the *whole* sets the limit for everything. Choose Fine for those, or use Custom and set **Linear tolerance type** to **Absolute (mm)**.

One pleasant surprise: the engine is stricter than you ask. When we measured the output, the real gap came out at about half the limit.

## STL or 3MF?

An STL file is about as simple as a format can be. There is an 80-byte header, a count, and then 50 bytes for each triangle. It has no standard way to store colour, and **nothing in it says what unit the numbers are in**. A part that is 2 inches wide is stored as `2`, and your slicer will most likely read that as 2 mm.

3MF writes the unit into the file. It also comes out smaller. If your slicer opens 3MF, and most current ones do, use it. Keep STL for older software and for people who ask for it by name.

If a part arrives 25.4 times too small, that isn't a mystery. Somebody's inches were read as millimetres.

## Things that don't come across

A mesh isn't a CAD model with a different ending. After converting you no longer have:

- **Editable features.** You can't change a hole's diameter in an STL by typing a number.
- **Separate parts and names**, in STL. A STEP file with six named parts becomes one lump.
- **Colours on individual faces.**

Keep the STEP file. You can always make another STL from it, and you can't go back the other way.

## When it doesn't work

- **"No CAD surface geometry was imported."** The file may hold only wires or sketches. Ask for a solid.
- **It takes a very long time.** Large assemblies at Ultra can run the tab out of memory. Try Standard, or ask for the one part you need.
- **The part exports lying on its side.** Rotation isn't shown in the preview, so check it in your slicer and adjust.

Got a file you haven't seen before? [Check these six things first](/blog/inspecting-3d-models-with-section-planes-and-surface-measurement/). It takes two minutes and saves a lot of plastic.
