---
title: "orchestrator_core"
summary: "24-module Python ML control plane: atomic ledger, SLSQP OOF blending, conformal intervals, and 81 CI-tested checks."
category: "library"
world: "tools"
actionVerb: "Inspect Code"
status: "maintained"
audience: "hub"
featured: false
hasCaseStudy: true
year: 2026
lastUpdated: 2026-09-02
stack:
  - Python
  - SciPy
  - LangGraph
  - FastAPI
  - Pytest
keyMetric: "24 modules · 81 tests (CI green)"
media:
  src: "/images/orchestrator-core-arch.png"
  alt: "Architecture diagram of orchestrator_core covering SLSQP blending, conformal intervals, atomic ledger, and HITL governance."
  kind: "image"
  fit: "contain"
  tone: "light"
  pendingAliAsset: false
conversationPrompt: "Building reproducible ML pipelines, conformal intervals, or Python control planes? Let's compare architectures."
links:
  repo: "https://github.com/AliAziziDH/ml-orchestrator-hub"
ogTitle: "orchestrator_core — Modular ML Control Plane by Ali Azizi"
ogDescription: "Open-source Python package combining atomic experiment logging, SLSQP OOF ensemble optimization, conformal prediction intervals, and checkpointed workflows."
ogImage: "/og/orchestrator-core.png"
---

## Problem & Scope

Multi-competition and multi-experiment ML workflows quickly accumulate duplicated scripts for tracking runs, tuning ensemble weights, computing uncertainty intervals, and guarding human-in-the-loop checkpoints. `orchestrator_core` (published in `ml-orchestrator-hub`) consolidates those recurring primitives into one typed, tested Python package (`1,648` lines across 24 modules).

<figure>
  <img src="/images/orchestrator-core-arch.png" alt="Architecture diagram of orchestrator_core modules and CI pipeline" width="1200" height="750" loading="lazy" decoding="async" />
  <figcaption>Core module layout across numerical optimization, uncertainty calibration, persistence, and HITL governance.</figcaption>
</figure>

## Key Engineering Components

- **Constrained OOF Ensemble Blending (`blending.py`):** Optimizes non-negative simplex weights (`sum(w) = 1`, `w_i >= 0`) directly over out-of-fold predictions using `scipy.optimize.minimize(..., method="SLSQP")` across `rmsle`, `rmse`, and `mse` objectives with log-space clipping for numerical safety.
- **Distribution-Free Conformal Intervals (`conformal.py`):** Computes finite-sample adjusted calibration quantiles (`ceil((n + 1)(1 - alpha)) / n` with higher-order quantile selection) to produce valid prediction bounds around arbitrary point estimators.
- **Numerically Stable Metrics (`metrics.py`):** Implements overflow-safe `pass@k` and clipped `root_mean_squared_log_error` utilities.
- **Atomic Experiment Ledger & Persistence (`ledger.py`, `persistence.py`):** Persists structured run records alongside idempotent checkpoint consumption and concurrency guards.
- **Human-in-the-Loop & Cost Governance (`hitl.py`, `cost.py`, `governance.py`, `email_listener.py`, `gateway.py`):** FastAPI webhook ingestion with HMAC-SHA256 header token validation (`hmac.compare_digest`), sender allowlisting, token-budget tracking, and context compaction.

## Verification & Trade-offs

- **CI Coverage:** GitHub Actions runs `ruff check`, `ruff format --check`, and `pytest -v` (**81 test functions** across 21 test modules) on both Python 3.11 and Python 3.12 (`CI` passing on `main`).
- **Known Trade-off:** The package root `__init__.py` currently imports gateway/LangGraph workflow modules eagerly alongside the lightweight NumPy/SciPy math utilities, meaning installing or testing individual numeric modules pulls the full dependency graph (`pip install -e .[dev]`). Splitting optional extras (`[math]` vs. `[orchestration]`) is a natural next cleanup.
