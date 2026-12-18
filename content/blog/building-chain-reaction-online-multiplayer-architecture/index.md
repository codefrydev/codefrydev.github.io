---
title: "Engineering Chain Reaction Online: Grid State, BFS Cascades & Loop Safety"
date: 2026-06-15T00:00:00Z
draft: false
description: "A technical look at how browser-based Chain Reaction resolves cascading explosions, prevents infinite loops, and keeps multiplayer turns in sync."
postType: "engineering"
categories:
  - Engineering
  - Games
tags:
  - Chain Reaction
  - Algorithms
  - Multiplayer
  - Online Game
  - JavaScript
params:
  relatedProjects:
    - chain-reaction-online
    - chain-reaction
---

## Modeling the Grid State

At the heart of **Chain Reaction** is a compact 2D grid where each cell `(r, c)` stores just two values:
- `owner`: the player ID controlling the cell (or `null` when empty)
- `orbs`: integer count of orbs currently in the cell

The cell's `criticalMass` does not even need to be stored—it is a pure function of its coordinates on an `R × C` board:

- Corner (`(r === 0 || r === R - 1) && (c === 0 || c === C - 1)`): `2`
- Edge (on one boundary): `3`
- Interior: `4`

## Resolving Cascades with a Wave Queue (BFS)

When a player drops an orb at `(r, c)`, a naive recursive function can hit call-stack limits on large boards during a full-board sweep. Instead, using a **breadth-first wave queue** keeps execution flat, predictable, and easy to animate step by step:

1. Increment `grid[r][c].orbs` and set `grid[r][c].owner = currentPlayer`.
2. If `orbs >= criticalMass(r, c)`, push `(r, c)` into `unstableQueue`.
3. While `unstableQueue` is non-empty:
   - Collect all cells currently in the wave so simultaneous explosions animate cleanly in one step.
   - For each exploding cell:
     - Subtract `criticalMass(r, c)` from its orbs (if `0` remains, clear `owner = null`).
     - For each valid orthogonal neighbor `(nr, nc)`:
       - Set `grid[nr][nc].owner = currentPlayer`
       - Increment `grid[nr][nc].orbs`
       - If `grid[nr][nc].orbs >= criticalMass(nr, nc)`, enqueue `(nr, nc)` for the next wave.

## Preventing Infinite Cascade Loops

Here is a subtle edge case every Chain Reaction implementation must handle: **if one player already controls every remaining orb on the board, a chain reaction can loop forever!**

Why? Because total orbs are conserved during explosions, and if the board is dense enough with only one player left, cells keep refilling each other endlessly.

The fix is simple and mandatory:
- **Check win condition after every wave**, not just after the entire queue empties.
- As soon as all players have taken at least one turn and `activePlayers.size === 1`, **halt the cascade immediately** and declare the winner.

## Keeping Online Multiplayer Deterministic

In [Chain Reaction Online](/projects/chain-reaction-online/), deterministic wave resolution means clients only need to exchange **validated move coordinates `(r, c)`** rather than serializing the entire board on every animation frame. Each client runs the same deterministic wave step locally, keeping network payloads tiny and animations smooth.
