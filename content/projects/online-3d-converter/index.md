---
title: "Online3D Converter"
date: 2026-12-20T00:00:00Z
draft: false
description: "Free offline-capable 3D CAD and polygon mesh viewer and batch converter for STEP, IGES, BREP, STL, OBJ, PLY, GLB, glTF, 3MF, OFF, and DXF—100% in your browser."
projectType: "web-app"
stage: "CAD & Mesh Studio"
icon: "cfd-online3dconverter"
storeUrl: "https://codefrydev.in/Online3DConverter/"
storeLabel: "Open Online3D Converter"
platforms:
  - Web Browser
  - Offline / WebAssembly
techStack:
  - OpenCascade WASM
  - Three.js
  - WebGL
  - Web Workers
categories:
  - Applications
  - Developer Tools
tags:
  - Online3D Converter
  - 3D Converter
  - CAD
  - STEP
  - STL
  - GLB
  - 3MF
  - Three.js
highlights:
  - title: "100% Client-Side & Private"
    detail: "Runs locally via WebAssembly and WebGL—your CAD and 3D mesh files never leave your device."
  - title: "CAD & Mesh Formats"
    detail: "Import STEP, IGES, BREP, STL, OBJ, PLY, GLB, glTF, 3MF, and OFF; batch export to STL, OBJ, PLY, GLB, glTF, 3MF, OFF, and DXF."
  - title: "Inspect Before You Convert"
    detail: "Interactive Three.js viewport with camera presets, section plane, surface measurement, tessellation presets, and ZIP batch export."
---

## Overview

**Online3D Converter** ([codefrydev.in/Online3DConverter/](https://codefrydev.in/Online3DConverter/)) is an offline-capable, browser-based 3D CAD and polygon mesh viewer and batch converter. Powered by **OpenCascade WebAssembly** and **Three.js**, it lets you inspect, measure, transform, and convert engineering CAD solids and 3D meshes with zero server uploads.

## Supported Formats

- **Import:** `STEP` (`.step`, `.stp`), `IGES` (`.iges`, `.igs`), `BREP` (`.brep`, `.brp`), `STL`, `OBJ`, `PLY`, `GLB`, self-contained `glTF`, `3MF`, `OFF`
- **Export:** `STL`, `OBJ`, `PLY`, `GLB`, `glTF`, `3MF`, `OFF`, `DXF` (3D face)

## Key Capabilities

1. **CAD Tessellation Quality Control**: Choose `Draft`, `Standard`, `Fine`, `Ultra`, or custom linear and angular deflection when converting `STEP`, `IGES`, or `BREP` solids into triangle meshes.
2. **Interactive 3D Inspection**: Orbit, pan, zoom, snap to 7 camera presets (`Iso`, `Front`, `Back`, `Top`, `Bottom`, `Right`, `Left`), toggle grid and render modes, slice with a live **section plane**, and take **point-to-point surface measurements**.
3. **Batch Export & Print Prep**: Apply unit/scale transforms, `±90°` axis rotations, center-to-origin, and drop-to-bed (`min.z = 0`), then export multiple files or formats bundled automatically into a single `.zip`.
