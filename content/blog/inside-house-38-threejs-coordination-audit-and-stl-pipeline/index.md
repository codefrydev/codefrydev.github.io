---
title: "Inside House: Three.js Architecture, 92-Check Coordination Audit & STL Pipeline"
date: 2026-12-19T00:00:00Z
draft: false
description: "How we engineered codefrydev.in/House/—zero-bundler Three.js r170 ES modules, a unified runtime component registry feeding 3D, 2D SVG, and STL/GLB exports, and 92 automated geometric coordination checks."
postType: "engineering"
categories:
  - Engineering
  - Developer Tools
tags:
  - House
  - Three.js
  - 3D Modeling
  - Architecture
  - Web App
params:
  relatedProjects:
    - house
---

Browser-based CAD and architectural review tools often either ship bloated multi-megabyte bundles or separate their 3D viewport from their 2D floor plans—so editing a door jamb or column pad in 3D leaves schedules and drawings out of sync.

When building **[House](/projects/house/)** ([codefrydev.in/House/](https://codefrydev.in/House/)), we structured the codebase around native browser ES modules, a single shared runtime component registry, and repeatable automated coordination checks.

## Zero-Bundler Three.js r170 Architecture

`House` runs directly from static HTML/CSS/ES modules without a frontend build step, mapping Three.js r170 (`three` and addons in `vendor/`) via a native `<script type="importmap">`:

- **`js/building.js`**: Holds canonical spatial dimensions in feet (`38.0 × 59.8333 ft` plot, `47.8333 ft` house length, `0.75 ft` outer brick walls, vertical floor datums at `1.0`, `10.9`, and `20.8 ft`), pipe radii by system (`Drain`, `Air`, water), the 16 construction stages, and 12 operating scenarios.
- **`js/app.js` & `js/model.js`**: Builds the 3D architectural shell, structural RCC grid (`18` columns), masonry walls, openings, and MEP networks while registering every wall segment, footing, fixture, and service segment into a unified runtime component registry.
- **`js/studio.js` & `js/player.js`**: Drives orbit inspection, elevation section cuts (`-3.2` to `+28.0 ft`), first/third-person collision navigation, keyboard/touch/DualSense gamepad polling, and interactive fixture actions.

## Procedural PBR Finishes & Vertex Corner Shading

To keep interactive walkthrough frame rates smooth even under software WebGL (or mobile GPUs) without adding an expensive screen-space ambient occlusion pass:

- Local material maps (granite, brushed metal, tile, marble, wood veneer, wool bouclé, and plaster diffuse/normal/roughness maps) are loaded locally and reused across surfaces.
- Static vertex shading bakes subtle darkening into room corners and slab soffits directly into geometry vertex colors, keeping spatial depth legible inside unlit or cutaway views with zero runtime post-processing cost.

## Single Source of Truth Across 3D, 2D SVG & 3D Printing

Because `js/model.js` maintains one component registry rather than separate data files per export format, **`js/review.js`** derives every deliverable from the live scene model:

1. **2D Engineering Drawings (`House` Blueprints)**: Projects exact wall polygons, column grid circles (`A–D`, `1–4`), door swing arcs, and window openings into standalone crisp SVG sheets (`Ground Floor` and `Second Floor`) paired with the Door & Window schedule.
2. **3D-Printable Mesh Exports (`STL`, `OBJ`, `GLB`)**: Slices and exports selectable shell groups—Structure Only, Full Furnished, Second Floor, or Removable Roof with print-only alignment lugs—at physical architectural scales (`1:50` through `1:150`), or writes a textured animated `.glb` including room ceiling fans.
3. **CSV Schedules & BOQ**: Emits room inventories, device lists, circuit assignments, pad offsets, boundary openings, drain falls, and quantity takeoffs directly from modeled dimensions.

## Automated 92-Check Geometric Coordination Audit

Instead of treating clash detection as a manual visual step, `tests/browser.js` and `scripts/reconcile.js` verify geometric rules headless in Chromium after every change against `92` tracked baseline findings:

- **18 Foundation Footings & Bedding Pads**: Asserts `foundationCenter(x, z, half)` keeps every footing (`half = 2 ft`) and excavation bed (`half = 2.15 ft`) inside the `0..38 ft` width and `0..59.8333 ft` depth boundaries (`84` baseline checks now pass cleanly).
- **47 Service Crossing Screens**: Tests power/data and plumbing paths against structural frame boxes expanded by `pipeRadius(system) + 0.01 ft` numerical margin.
- **Openings & Equipment Clearances**: Screens `7` door/window jamb alignments along host walls and `6` AC condenser clearances using a `0.5 ft` envelope, leaving **8 explicit open review items** (`Owner-inputs.md`) documented transparently for site survey and structural engineering sign-off.

Explore the model in your browser at **[codefrydev.in/House/](https://codefrydev.in/House/)** or inspect specifications on the **[House project page](/projects/house/)**.
