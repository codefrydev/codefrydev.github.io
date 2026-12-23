---
title: "Online3D Converter"
seo_title: "Online3D Converter: open and convert STEP, STL and GLB"
date: 2026-12-20T00:00:00Z
lastmod: 2026-12-23
draft: false
description: "Open STEP, IGES, STL, GLB and 3MF files in your browser. Look inside, measure, and save them in another format. Nothing is uploaded."
productType: "Browser tool"
projectType: "web-app"
icon: "cfd-online3dconverter"
storeUrl: "https://codefrydev.in/Online3DConverter/"
storeLabel: "Open the converter"
links:
  - text: "Source code"
    url: "https://github.com/PrashantUnity/Online3DConverter"
# The blog post that covers this product best. Its cover is used on /projects/ and when the page is shared.
article: "converting-step-iges-cad-files-to-stl-3mf-in-browser"
facts:
  - name: "Price"
    value: "Free"
  - name: "Runs in"
    value: "A browser. A computer is easier than a phone"
  - name: "Opens"
    value: "STEP, IGES, BREP, STL, OBJ, PLY, GLB, glTF, 3MF, OFF"
  - name: "Saves"
    value: "STL, OBJ, PLY, GLB, glTF, 3MF, OFF, DXF"
  - name: "Your files"
    value: "Never leave your device"
  - name: "Made with"
    value: "OpenCascade and Three.js"
categories:
  - Applications
  - Developer Tools
tags:
  - 3D Converter
  - CAD
  - STEP
  - STL
  - 3D Printing
  - Three.js
---

A supplier sends a STEP file. Your slicer wants an STL. This converts one into the other in a browser tab, with nothing to install, and the file stays on your computer.

## What it is good for

- **Getting a CAD file ready to print**, with control over how smooth the curves come out.
- **Checking a file somebody sent you** before you quote for it or print it.
- **Converting a batch of files** in one go. Several results come back as a ZIP.
- **Shrinking a model for a website** by saving it as GLB.

## Which quality setting?

This decides how many flat triangles replace each curve. For a cylinder 50 mm across and 100 mm tall:

| Setting | Triangles | Use it for |
| :--- | :--- | :--- |
| Draft | 88 | A quick look |
| Standard | 240 | Most printing |
| Fine | 544 | Parts that fit together |
| Ultra | 1,088 | Large, smooth, visible curves |

[See what each one does to a hole](/blog/converting-step-iges-cad-files-to-stl-3mf-in-browser/).

## Looking inside

Slice the model with a moving cut to see wall thickness and hidden cavities. Click two points for the distance between them, inside as well as out. [Six checks worth doing](/blog/inspecting-3d-models-with-section-planes-and-surface-measurement/) take about two minutes.

## Good to know

- **STL and OBJ don't record a unit.** The converter assumes millimetres, and you can change that before opening the file.
- **Colours and part names survive only in GLB and glTF.** [How the formats compare](/blog/batch-converting-3d-meshes-to-glb-gltf-obj-offline/).
- **A CAD model may lie on its back in GLB**, because the two disagree about which way is up. Turn X by −90° before you export.
- **It works offline once it has loaded.** Wait for the label to say the CAD engine is ready, and that tab no longer needs a connection.
- **It opens shapes, not projects.** Textures, animations and assembly trees are left behind.
