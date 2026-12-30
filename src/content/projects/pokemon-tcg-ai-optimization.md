---
title: "Pokémon TCG Strategy Optimizer"
summary: "Kaggle Strategy Challenge prototype combining a PyTorch policy-value MLP, Bayesian PUCT action scoring, and an Energy Efficiency Ratio synergy matrix."
category: "optimization"
world: "optimization-now"
actionVerb: "Inspect Code"
status: "research"
audience: "hub"
featured: false
hasCaseStudy: false
year: 2026
lastUpdated: 2026-08-04
stack:
  - Python
  - PyTorch
  - NumPy
  - Pandas
keyMetric: "PyTorch Policy-Value · PUCT · EER matrix"
media:
  src: "/images/pokemon-tcg-synergy.png"
  alt: "5x5 card pair synergy heatmap from pokemon-tcg-ai-optimization covering Stage 2 attackers, energy support, draw trainers, gust disruptors, and tech tools."
  kind: "image"
  fit: "contain"
  tone: "light"
  pendingAliAsset: false
links:
  repo: "https://github.com/AliAziziDH/pokemon-tcg-ai-optimization"
---

Strategy prototype and Kaggle notebook built for The Pokémon Company AI Battle Challenge (Strategy track), pairing a dual-head PyTorch policy-value MLP (`PTCGPolicyValueNet`), single-step Bayesian PUCT action scoring (`PTCGBayesianUCTOptimizer`), and an Energy Efficiency Ratio (EER) card-pair synergy matrix (`CardSynergyOptimizer`).
