---
title: "STL, 3MF, GLB, OBJ or DXF: which 3D format should you export?"
linkTitle: "Which 3D format to export"
date: 2026-12-20T00:00:00Z
lastmod: 2026-12-23T00:00:00Z
draft: false
description: "We saved the same 3,600-triangle model ten different ways. The biggest file was fifteen times the smallest. See what each format keeps, what it loses, and which one to send."
postType: "tutorial"
topic: 3d
part: 3
coverAlt: "Ten blocks of very different heights standing side by side, one for each file format"
takeaways:
  - "**Printing:** 3MF, or STL if that is what they asked for."
  - "**Websites, games and AR:** GLB. It keeps colours and part names in a single file."
  - "**Another 3D program:** OBJ or PLY. **An older CAD drawing:** DXF."
  - "Never send ASCII STL if you can help it. It was nearly six times bigger than the binary version."
categories:
  - Engineering
  - Applications
tags:
  - 3D Printing
  - CAD
  - STL
sources:
  - title: "glTF 2.0 specification, Khronos Group"
    url: "https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html"
    note: "Coordinate system and units, section 3.4"
  - title: "Library of Congress: STL file format family"
    url: "https://www.loc.gov/preservation/digital/formats/fdd/fdd000504.shtml"
  - title: "3MF Core Specification"
    url: "https://github.com/3MFConsortium/spec_core/blob/master/3MF%20Core%20Specification.md"
next:
  - converting-step-iges-cad-files-to-stl-3mf-in-browser
  - inspecting-3d-models-with-section-planes-and-surface-measurement
  - inside-house-38-threejs-coordination-audit-and-stl-pipeline
params:
  relatedProjects:
    - online-3d-converter
---

Most converters offer you eight formats and no advice. The names don't help much either. So we took one model, a simple shape with 3,600 triangles, exported it in every format our converter supports, and compared the results.

{{< bars title="One model, ten files" sub="Size in kilobytes. Every file describes the same 3,600 triangles." unit=" KB" rowhead="Format" valuehead="File size" >}}
PLY, binary | 70
3MF | 74
GLB | 91
glTF | 120
PLY, ASCII | 164
OFF | 164
OBJ | 168
STL, binary | 180
DXF | 995
STL, ASCII | 1051
{{< /bars >}}

The shape is identical in all of them. The gap comes down to two choices. Are the numbers stored as raw bytes, or written out as text? And is each corner listed once, or repeated for every triangle that touches it? Binary PLY is thrifty on both counts. ASCII STL loses on both. 3MF is text inside, but it is zipped.

## What survives the trip

Size isn't the main reason to choose one. What the format can *hold* matters more.

| Format | Units | Colour | Part names | Best for |
| :--- | :--- | :--- | :--- | :--- |
| **3MF** | Yes | Not from our converter | No | 3D printing |
| **STL** | No | No | No | 3D printing, older tools |
| **GLB** | Always metres | Yes | Yes | Web, games, AR |
| **glTF** | Always metres | Yes | Yes | The same, when you need to read the file as text |
| **OBJ** | No | No | No | Moving between 3D programs |
| **PLY** | No | No | No | Scans, research, small files |
| **OFF** | No | No | No | Geometry research |
| **DXF** | No | No | No | Older CAD and drawing software |

This is what *our* converter writes. Some of these formats can carry more. OBJ can point to a separate colour file, for example, and we don't create one.

## Pick by what happens next

**It is going to a 3D printer.** Use 3MF. It records that the numbers are millimetres, so nobody has to guess. If the slicer or the print shop only takes STL, make it a binary STL.

**It is going on a website, in a game or into AR.** Use GLB. Everything is in one file, and it is the only pair here, along with glTF, that keeps the colours and the names of the parts.

**It is going into Blender or another modelling program.** OBJ is the safe choice, since nearly everything opens it. GLB is better if you want to keep the colours.

**Somebody needs it in an old CAD package.** DXF will open. It arrives as thousands of separate flat faces, not a solid, so they can look at it and measure it but not edit it easily.

**You aren't sure.** Send GLB and binary STL together. Between them they cover nearly everything.

**They want to change the design.** Don't send any of these. Send the original STEP file. Every format on this page is a [mesh, not a model](/blog/converting-step-iges-cad-files-to-stl-3mf-in-browser/), and you can't get the original back from it.

## Why your model is lying on its back

You export a part, load it on a web page, and it is face down.

Nothing is broken. CAD programs treat Z as up. The glTF standard says **Y** is up. The converter keeps your numbers exactly as they are, so a part that stood upright in CAD tips over.

In [Online3D Converter](https://codefrydev.in/Online3DConverter/), open **Advanced transforms** and set Rotation to **X −90°** before exporting a Z-up part to GLB. Leave it alone for STL and 3MF, because slicers expect Z to be up.

The rotation applies to everything in the batch. If you need the same part as both GLB and STL, do two runs.

## Why it came out the size of a building

GLB files are always in metres. STL files are in nothing at all. If you load an STL that was made in inches and export a GLB, the converter has to be told, or it will assume millimetres.

Set **Unitless input unit** to whatever the file was made in. If a model shows up a thousand times too big or too small, this is nearly always the reason.

## Converting a pile of files

1. Drop all your files in at once. Formats can be mixed. Folders aren't read, so select the files inside.
2. Tick the ones you want in the list.
3. Tick every output format you need.
4. Press **Convert selected**.

More than one result comes back as a ZIP. If something in the batch fails, the rest still convert, and a file called `conversion-errors.txt` in the ZIP tells you what went wrong.

Two things to watch for:

- **Compressed GLB files.** Files squeezed with Draco or Meshopt are refused with a message. Export an uncompressed one from wherever it came from. Files that use the lighter "quantized" compression can load looking scrambled, so check the preview before you convert.
- **glTF with separate files.** If a `.gltf` comes with a `.bin` and a folder of images, it won't load. Ask for a GLB.

## The short version

If you remember one thing, make it this: **GLB to look at, 3MF to print, STEP to edit.**
