---
title: "House"
date: 2026-12-20T00:00:00Z
draft: false
description: "Browser 3D residential walkthrough, 2D SVG engineering drawings, MEP coordination inspector, cost estimator, and 3D-print (STL/OBJ/GLB) planner for a 38' × 59'10\" plot."
projectType: "web-app"
stage: "Interactive 3D Studio"
icon: "cfd-house"
storeUrl: "https://codefrydev.in/House/"
storeLabel: "Open House 3D"
platforms:
  - Web Browser
  - Desktop & Touch
  - DualSense Gamepad
techStack:
  - Three.js r170
  - ES Modules
  - 2D SVG Drawings
  - STL / OBJ / GLB
categories:
  - Applications
  - Developer Tools
tags:
  - House
  - 3D Modeling
  - Architecture
  - Floor Plan
  - Three.js
  - Web App
highlights:
  - title: "Interactive 3D Walkthrough"
    detail: "First-person and third-person exploration via WASD, mouse look, touch twin-stick, or DualSense controller with interactive lamps and plumbing."
  - title: "Engineering & 16-Stage Build"
    detail: "Inspect 18 RCC columns, buried and routed MEP layers, 12 simulation scenarios, and 92 geometric coordination checks."
  - title: "CAD Drawings, BOQ & 3D Print"
    detail: "Download Ground & Second Floor SVG plans, Door/Window schedules, INR/USD cost estimates, and sliced STL, OBJ, or animated GLB models."
---

## Overview

**House** ([codefrydev.in/House/](https://codefrydev.in/House/)) is a browser-based 3D architectural modeler, walkthrough simulator, and engineering coordination studio for a **38′-0″ × 59′-10″** two-floor residential plot—running directly in the browser with Three.js r170 and zero login walls.

## Architectural Scope

- **Plot & Built-Up Footprint**: `38′-0″ × 59′-10″` total plot (`2,274 sq.ft`), `38′-0″ × 47′-10″` main house footprint (`1,818 sq.ft` per floor), and a `38′-0″ × 12′-0″` front parking yard (`456 sq.ft`).
- **Structural Layout**: `9″` (`0.75 ft`) exterior brick walls, `6″` (`0.50 ft`) interior partitions, **18 RCC columns**, plinth at `+1′-0″`, `9′-0″` clear floor ceilings, and an external-stairs-ready attached-house plan with no interior stairwell.
- **Rooms & Services**: Four ground-floor bedrooms with two attached baths and a common toilet, Entrance Foyer, Living/Dining Hall, Study Nook, Puja Room, two kitchens (with active sinks, mixers, and hood exhausts), plus full second-floor layout and terrace parapet.

## Key Capabilities

1. **Explore & Play Modes**: Switch seamlessly between Cutaway, Exterior, First-Person, and Third-Person camera views. Toggle room wall switches (`L`), aim at individual lamps to toggle or dim (`[` / `]`) or swap fixture styles (`B`), toggle a flashlight (`F`), trigger 3-second simulated toilet flushes, run shower mixers/kitchen taps, or plug in a DualSense controller over Bluetooth/USB.
2. **Construction Sequence**: Scrub or play through **16 construction stages**, from *Site survey*, *Excavation & beds*, and *Footings & starter bars* up to *Service rough-in*, *Fixtures & paint*, and *Handover*.
3. **Engineering & Simulation**: Isolate cold, hot, rain, drainage, power, or data service branches, view section cuts along elevation, inspect `92` tracked baseline checks (`84` passing model checks plus `8` flagged open owner reviews), and simulate `12` operating scenarios (Night walkthrough, Power failure, Pipe leakage, Heavy rainfall, and more).
4. **2D Drawings, Schedules & Cost Estimator**: Export printable Ground and Second Floor SVG floor plans, Door & Window schedules (`MD`, `D1–D3`, `W1–W4`, `V1–V2`), live INR (₹) / USD ($) Bill of Quantities estimates, CSV schedules, and 3D-printable `.stl` (`1:50`–`1:150`), `.obj`, or animated `.glb` models.
