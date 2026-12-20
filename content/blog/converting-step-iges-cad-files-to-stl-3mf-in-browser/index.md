---
title: "CAD to 3D Print in Your Browser: Converting STEP, IGES & BREP to STL or 3MF"
date: 2026-12-20T00:00:00Z
draft: false
description: "How to turn engineering STEP, IGES, and BREP solids into print-ready STL or 3MF meshes using Online3D Converter—with tessellation presets, axis rotation, and drop-to-bed."
postType: "tutorial"
categories:
  - Engineering
  - Applications
tags:
  - Online3D Converter
  - 3D Printing
  - CAD
  - STEP
  - STL
  - 3MF
highlights:
  - "Tessellate STEP, IGES & BREP solids locally via OpenCascade WASM"
  - "Choose Draft, Standard, Fine, Ultra, or Custom mesh resolution"
  - "Rotate ±90°, scale units, center, and drop to bed (min.z = 0)"
  - "Export directly to STL or 3MF with zero server uploads"
params:
  relatedProjects:
    - online-3d-converter
---

## The Scenario: You Receive a STEP File, Your Slicer Wants STL or 3MF

Engineers and hardware suppliers almost always share parts as **B-Rep CAD solids**—`STEP` (`.step`, `.stp`), `IGES` (`.iges`, `.igs`), or `BREP` (`.brep`, `.brp`). Most 3D printer slicers, however, expect polygon meshes like **STL** or **3MF**.

With [Online3D Converter](https://codefrydev.in/Online3DConverter/), you can convert CAD solids into print-ready meshes directly in your browser—powered by **OpenCascade WebAssembly** with zero server uploads.

---

## Step 1: Load Your CAD File Locally

Drag and drop your `.step`, `.stp`, `.iges`, `.igs`, `.brep`, or `.brp` file into the library. Because the 7.3 MB OpenCascade WASM engine runs in a background Web Worker on your machine, even proprietary mechanical parts never leave your device.

---

## Step 2: Pick the Right Tessellation Quality

CAD solids are mathematically smooth; converting them to triangles requires tessellation. Online3D Converter gives you four tuned presets plus custom linear and angular deflection controls:

| Preset | Linear / Angular Deflection | Best For |
|---|---|---|
| **Draft** | `0.01` / `0.55` | Quick fit checks and fast previews |
| **Standard** | `0.001` / `0.3` | Everyday functional 3D prints |
| **Fine** | `0.0002` / `0.15` | Smooth curves, threads, and enclosures |
| **Ultra** | `0.00005` / `0.08` | High-precision resin prints and tight tolerances |

---

## Step 3: Orient, Scale & Drop to the Print Bed

Before exporting, use the export transform controls so your part lands cleanly in your slicer:

- **Axis Rotation (`±90°` X/Y/Z)**: Flip a bracket or housing onto its flattest face without fighting slicer gizmos.
- **Unit & Scale**: Convert between millimeters, centimeters, inches, feet, meters, or microns (`3MF` unit support included).
- **Center & Drop to Bed**: Automatically center the model at the origin and align `min.z = 0` so it sits flat on the build plate.

---

## Step 4: Export STL or 3MF (or Both in a ZIP)

Check **STL** or **3MF** (or check both if you want to archive a lightweight STL alongside a unit-aware 3MF) and hit export. Open the result straight in PrusaSlicer, Bambu Studio, or Cura and start slicing.

Try it now at [codefrydev.in/Online3DConverter/](https://codefrydev.in/Online3DConverter/) or view the [Online3D Converter project page](/projects/online-3d-converter/).
