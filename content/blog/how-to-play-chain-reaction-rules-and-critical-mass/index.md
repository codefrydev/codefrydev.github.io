---
title: "How to Play Chain Reaction: Complete Rules, Critical Mass & Turn Guide"
date: 2026-06-01T00:00:00Z
draft: false
description: "Learn how to play Chain Reaction in minutes—understand critical mass for corners, edges, and center cells, orb conversion, and how games are won."
postType: "tutorial"
categories:
  - Games
  - Tutorials
tags:
  - Chain Reaction
  - Strategy
  - Board Game
prerequisites:
  - "2 or more players (local or online)"
  - "A modern web browser — no install or account required"
params:
  relatedProjects:
    - chain-reaction
    - chain-reaction-online
---

## What Is Chain Reaction?

**Chain Reaction** is a deterministic, turn-based strategy game played on a rectangular grid. At first glance it looks deceptively simple—you just tap a square to drop an orb—but a single well-timed move can trigger a cascade that flips dozens of opponent squares to your color in one turn.

Unlike games with hidden information or dice rolls, every outcome in Chain Reaction is 100% predictable once you understand one core rule: **Critical Mass**.

## The Critical Mass Rule

Every cell on the board has a maximum capacity equal to the number of orthogonally adjacent neighbors it touches (up, down, left, right—never diagonals):

| Cell Position | Adjacent Neighbors | Critical Mass (Explodes At) |
| :--- | :---: | :---: |
| **Corner** | 2 | **2 orbs** |
| **Edge (non-corner)** | 3 | **3 orbs** |
| **Interior (center)** | 4 | **4 orbs** |

When you place an orb into a cell and its orb count reaches its **critical mass**, that cell becomes unstable and **explodes**:
1. The exploding cell loses all its orbs (resetting to `0` and becoming neutral/empty).
2. **One orb is sent to each orthogonal neighbor** (2 for a corner, 3 for an edge, 4 for an interior cell).
3. Any neighbor cell that receives an orb **converts to your color**, even if it previously belonged to an opponent.
4. If any receiving neighbor now hits *its* critical mass, it immediately explodes too—creating a **chain reaction**.

## Valid Moves & Turn Flow

On your turn, you may place **one orb** on:
- Any **empty** cell, or
- Any cell that **already contains your color** orbs.

You **cannot** place an orb directly onto a cell controlled by an opponent. The only way to take over an opponent's cell is to detonate an adjacent cell so the blast spills into it.

## How Elimination & Winning Work

- **First-Turn Grace**: A player is not eliminated before they have taken at least one turn.
- **Elimination**: Once every player has made at least one move, any player who ends up with **0 orbs** on the board is eliminated from the match.
- **Victory**: The last player remaining with orbs on the board wins immediately—even if a chain reaction is still mid-cascade when the final opponent is wiped out.

## 3 Common Beginner Mistakes to Avoid

1. **Ignoring Corners Early**: Placing your first orb in the middle of the board takes 4 turns to explode, while a corner takes only 2. Uncontested corners are the easiest early-game foothold.
2. **Charging Next to an Opponent's 1-Orb Corner**: Putting 2 orbs next to an opponent's corner with 1 orb hands them a free capture if they detonate first.
3. **Splitting Orbs Randomly**: Scattered 1-orb cells cannot defend themselves. Group orbs into connected clusters so one detonation chains through your whole front line.

## Ready to Play?

Try a quick local match in [Chain Reaction](/projects/chain-reaction/) or challenge friends remotely in [Chain Reaction Online](/projects/chain-reaction-online/).
