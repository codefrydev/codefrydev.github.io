---
title: "House 3D Guide: Walkthrough, 2D SVG Floor Plans, BOQ Estimator & STL Export"
date: 2026-12-20T00:00:00Z
draft: false
description: "How to explore House at codefrydev.in/House/—interactive 3D walkthroughs, 16-step construction playback, dimensioned SVG engineering drawings, INR/USD cost estimation, and 3D-printable STL exports."
postType: "tutorial"
categories:
  - Applications
  - Tutorials
tags:
  - House
  - 3D Modeling
  - Architecture
  - Floor Plan
  - Web App
prerequisites:
  - "Modern desktop or mobile browser with WebGL support"
  - "Optional: Bluetooth or USB DualSense controller for gamepad walkthrough"
params:
  relatedProjects:
    - house
---

Designing or reviewing a residential floor plan from static PDFs leaves too many spatial questions unanswered: does the living hall feel bright, where do plumbing lines cross column footings, and how much do ceiling height or finish choices change the room?

**[House](/projects/house/)** ([codefrydev.in/House/](https://codefrydev.in/House/)) puts a full two-floor interactive walkthrough, 16-stage construction timeline, MEP layer inspector, 2D SVG blueprint generator, and STL/OBJ/GLB exporter into a single browser tab—no install or account required.

## 1. Exploring the 38′ × 59′10″ Residential Model

Open [codefrydev.in/House/](https://codefrydev.in/House/) and click the round home button in the top-left corner to open the Studio modes (**Explore**, **Construction**, **Engineering**, **Simulation**, and **Tools**):

- **Cutaway & Exterior Views**: Inspect the `38′-0″ × 47′-10″` main residential footprint and `456 sq.ft` front parking bay with roof and second-floor layer toggles, or jump directly to any room (`Foyer`, bedrooms, kitchens, puja room, lounge).
- **First-Person & Third-Person Walkthrough**: Click **Walk inside** to step directly onto the plinth (`+1′-0″`). Look around interior rooms at `9′-0″` clear ceiling height with locally baked vertex corner shading and procedural stone, timber, tile, and limewash surfaces.
- **Interactive Lights & Plumbing**: Aim at a lamp to switch it independently, press `L` for room wall switches, `B` to swap fixture styles (`Downlight`, `Spot`, `Pendant`, `Sconce`), or `[` / `]` to dim brightness. Select bathroom shower mixers, flush buttons (which run a 3-second simulated flush), or kitchen sinks and exhaust hoods to watch fixtures operate live.

### Walkthrough Controls (Keyboard & DualSense)

| Action | Keyboard &amp; Mouse | DualSense Controller |
| :--- | :--- | :--- |
| Move | `WASD` | Left stick |
| Look / Aim | Drag or double-click for pointer lock | Right stick |
| Run | Hold `Shift` | Hold `R2` or `L3` |
| Interact with device | `E` or click nearby object | Cross (`✕`) |
| Room lights / Torch | `L` (room lights) · `F` (torch) | `L1` (lights) · Square |
| Dim / Swap lamp | `[` / `]` (dim) · `B` (swap) | D-pad Left/Right · Down |
| Crouch / Camera | Hold `C` · `V` (camera mode) | Circle · Triangle |
| Minimap / Services | `M` (map) · `X` (expose services) | D-pad Up · `R1` |

On touchscreens, drag the left side of the viewport to walk, drag the right side to look, and tap fixtures directly.

## 2. Construction Playback (16 Stages) & Scenarios

Switch to **Construction** in the mode menu to scrub through **16 sequential build milestones**, starting from *Site survey*, *Excavation & beds*, and *Footings & starter bars*, progressing through *Ground frame*, *Masonry & lintels*, and *Service rough-in*, and finishing at *Fixtures & paint* and *Handover*.

In **Simulation**, you can trigger **12 operating scenarios**—including *Night walkthrough*, *Power failure*, *Water shortage*, *Pump failure*, *Pipe leakage*, and *Heavy rainfall*—to trace which circuits, water branches, or rooms lose service when an upstream breaker or pump fails.

## 3. Exporting 2D CAD Floor Plans, BOQ Costs & 3D Prints

Open **Floor plan**, **Estimate**, or **Tools** to generate deliverables directly in your browser:

1. **2D Engineering Drawings**: Generate scaled Ground Floor and Second Floor SVG blueprints showing the **18 RCC columns** on grid axes `A–D` / `1–4`, `9″` exterior walls, `6″` partitions, and a full Door & Window schedule (`MD`, `D1–D3`, `W1–W4`, `V1–V2`) ready for **Download SVG** or **Print / PDF**.
2. **Construction Cost Estimator**: Edit unit material/labor rates in **INR (₹)** or **USD ($)** with automatic second-floor/roof scope toggles, and export a CSV Bill of Quantities & Schedule.
3. **3D Printing & Scene Export**: Choose print scale (`1:50`, `1:75`, `1:100`, or `1:150`) and download watertight shell `.stl` assemblies (Structure Only, Full Furnished, Second Floor, Removable Roof), full `.obj`, or textured animated `.glb` (`House.glb`).

Launch the interactive studio at **[codefrydev.in/House/](https://codefrydev.in/House/)** or explore specs on the **[House project page](/projects/house/)**.
