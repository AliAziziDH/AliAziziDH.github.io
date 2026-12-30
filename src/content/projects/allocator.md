---
title: "Allocator"
summary: "10-round, 100-unit stochastic resource-allocation puzzle on Google Playground: navigate supply shocks and outperform the mathematical optimum."
category: "game"
world: "games"
actionVerb: "Play"
status: "active"
audience: "hub"
featured: true
featuredOrder: 3
hasCaseStudy: true
year: 2026
lastUpdated: 2026-12-30
stack:
  - Game Design
  - Stochastic Optimization
  - Google Playground
keyMetric: "10 rounds · 100 units"
media:
  src: "/images/allocator-cover.png"
  alt: "Visual cover for Allocator — 10 rounds, 100 units stochastic resource-allocation puzzle on Google Playground."
  kind: "image"
  pendingAliAsset: false
conversationPrompt: "Interested in optimization-driven game mechanics or interactive decision puzzles? Always up to chat."
links:
  demo: "https://playground.google/game/7492000440794779794"
ogTitle: "Allocator — Resource Allocation Game by Ali Azizi"
ogDescription: "A 10-round, 100-unit stochastic resource-allocation puzzle published on Google Playground where players outsmart shocks against a mathematical benchmark."
ogImage: "/og/allocator.png"
---

## Overview

**Allocator** turns sequential resource allocation under uncertainty into a tight, 10-round single-player puzzle:

> *"10 rounds. 100 units. Outsmart shocks and beat the mathematical optimum."*

Rather than presenting optimization as an abstract textbook model, the game puts the player directly inside the decision loop — splitting a fixed 100-unit budget across competing infrastructure nodes while exogenous shocks shift round-to-round fulfillment requirements.

## Core Mechanics & Design Trade-offs

- **Tight horizon & fixed capacity:** Limiting each run to 10 rounds and 100 units keeps every decision legible while making compounding misallocations immediately felt.
- **Stochastic shock pressure:** Round briefings and live resource charts surface shifting risk profiles across nodes (such as rail nodes and storm arrays), forcing players to balance expected yield against downside protection.
- **Benchmark framing:** Measuring player decisions directly against an analytical baseline makes the gap between myopic heuristics and forward-looking allocation concrete.

## Access & Platform Note

Allocator is publicly listed on Google Playground (`playground.google/game/7492000440794779794`). Per Google Playground's standard platform flow, clicking **Play now** prompts for Google account sign-in before launching the interactive game session.
