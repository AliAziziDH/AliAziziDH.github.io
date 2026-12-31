---
title: "Bike-Share Rebalancing Optimization"
summary: "Latent-demand estimation and van-dispatch optimization for a 285-station bike-share network: where to put depots, how many vans, and when rebalancing pays."
world: "optimization-now"
actionVerb: "Inspect Code"
status: "research"
audience: "hub"
featured: false
hasCaseStudy: true
year: 2026
lastUpdated: 2026-12-31
stack:
  - Python
  - HiGHS
  - Poisson models
  - Simulation
keyMetric: "+$676/day net · 1 depot, 2 vans"
links: {}
ogTitle: "Bike-Share Rebalancing Optimization — Ali Azizi"
ogDescription: "Latent-demand estimation and van-dispatch optimization for a 285-station bike-share network."
ogImage: "/og/hub-default.png"
---

Network-design and dispatch study for a 285-station bike-share system under a fixed daily budget. Demand is latent — empty and full stations censor what riders actually wanted — so the model estimates true demand with a hierarchical Poisson model and artificial-censoring validation before optimizing anything.

The decision layer prices every rebalancing move against member and casual trip value, van operating cost, and SLA penalties, then compares depot counts, fleet sizes, and dispatch policies in simulation. The recommended configuration is deliberately small: 1 depot and 2 vans, worth about +$676/day net over doing nothing, with a second phase triggered only when demand clears a measured threshold. A cargo-bike alternative was tested and rejected on the numbers.
