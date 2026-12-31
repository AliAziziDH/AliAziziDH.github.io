---
title: "Organ Allocation Offer Audit"
summary: "Leakage audit of kidney offer modeling: deconstructed a 99.3% accuracy claim to a 12.01% Bayes cap with synthetic fixtures."
category: "optimization"
world: "optimization-now"
actionVerb: "Inspect Code"
status: "research"
audience: "hub"
featured: true
featuredOrder: 1
hasCaseStudy: true
year: 2026
lastUpdated: 2026-11-24
stack:
  - Python
  - scikit-learn
  - SQLModel
  - Pandas
keyMetric: "99.3% claim -> 12.01% Bayes cap"
media:
  src: "/images/transplantation/leakage_waterfall.png"
  alt: "Waterfall chart showing a 99.3% organ allocation accuracy claim dropping across leakage removal and donor-disjoint splitting."
  kind: "image"
  fit: "contain"
  tone: "light"
  pendingAliAsset: false
conversationPrompt: "Working on healthcare allocation models, leakage audits, or donor-disjoint evaluation? Happy to compare notes."
links:
  repo: "https://github.com/AliAziziDH/transplantation-offer-audit"
ogTitle: "Organ Allocation Offer Audit — Ali Azizi"
ogDescription: "Forensic ML leakage audit on kidney transplantation offer data with 100% synthetic reproducible fixtures and donor-disjoint benchmarks."
ogImage: "/og/transplantation-offer-audit.png"
---

## Problem & Original Claim

An earlier kidney transplantation offer modeling script (`Transplantation_Model_01.py`) was associated with a headline claim of **99.3% accuracy** using a `DecisionTreeClassifier(max_depth=5)` on `"Hospital with Offers"`. Direct code inspection established four structural defects:

- The script referenced an unversioned local Windows Excel file (`test.xlsx`).
- Categorical string columns were passed without encoding.
- Rows were split randomly (`train_test_split`, 60/40) across repeated donors rather than grouped by donor.
- The script only printed `export_text(...)` and never computed accuracy, balanced accuracy, or a confusion matrix.

## Leakage Channels Uncovered Offline

Auditing the private UNOS/OPTN extracts offline (`ki_offers.csv`: `N = 59,970`, 242 donors; `KI Outcome`: `N = 8,348`, 992 donors — strictly excluded from version control) showed why ~99.3% cannot survive leakage-free evaluation:

<figure>
  <img src="/images/transplantation/leakage_waterfall.png" alt="Leakage waterfall chart showing accuracy drop from memorized aliases to clean donor-disjoint evaluation" width="1200" height="675" loading="lazy" decoding="async" />
  <figcaption>Deconstruction of the 99.3% accuracy claim across leakage removal and donor-disjoint splitting.</figcaption>
</figure>

1. **Direct target alias (`Entire Name` ↔ `Hospital`):** A 1-to-1 bijection across all 33 hospitals (`100.00%` single-column purity). Even with this direct leak, `max_depth=5` reaches only `88.72%` (`ordinal`) or `71.05%` (`one-hot`); reaching `99.27%` test accuracy requires `max_depth=10` purely to memorize the name-to-code lookup table.
2. **Post-decision refusal leakage (`Offer Accepted`):** `Primary Refusal Code` and `Prime Descrip` are populated on all `59,612` refused rows and `NaN` on all `358` accepted rows — giving `100.00%` accuracy in 2 leaves.
3. **Donor-level train/test contamination:** Ungrouped 60/40 splits place **218 of 242 donors (90.08%)** in both train and test. Switching to donor-disjoint `GroupShuffleSplit` drops `Hospital` accuracy (99 columns minus `Entire Name`) from **61.36%** to **21.11%**.
4. **Base-rate illusion (`Offer Accepted`):** `99.40%` of offers are `No` (`99.37%` in the random test split). On 35 clean pre-decision features, `max_depth=5` scores **99.35%** raw accuracy — below the **99.37%** trivial always-`No` baseline — with only `17.22%` recall on `Yes` (`0.00%` numeric-only).
5. **Theoretical identifiability ceiling (`Hospital with Offers` in `KI Outcome`):** 65 of 67 non-ID columns are invariant per donor (`1,003` unique feature vectors across `8,348` rows), capping exact Bayes-optimal accuracy at **12.01%**.

<figure>
  <img src="/images/transplantation/leakage_channels_summary.png" alt="Summary of single-column target purity and donor overlap across splits" width="1200" height="675" loading="lazy" decoding="async" />
  <figcaption>Primary leakage channels, single-column purity scores, and train/test donor overlap.</figcaption>
</figure>

## Defensible Offline Benchmark Summary

| Target & Dataset | Split & Feature Scope | Majority Baseline | Test Accuracy | Balanced Accuracy |
| :--- | :--- | ---: | ---: | ---: |
| `Hospital` (`ki_offers`, N = 59,970) | `GroupShuffleSplit(Donor ID)`, 99 cols (no `Entire Name`) | 30.85% | 21.11% | 11.79% |
| `Hospital` (`ki_offers`, N = 59,970) | Random split, 30 clean pre-offer clinical cols | 29.83% | 32.71% | 7.55% |
| `Hospital` (`ki_offers`, N = 59,970) | `GroupShuffleSplit(Donor ID)`, 30 clean clinical cols | 30.85% | 28.90% | 3.77% |
| `Hospital with Offers` (`KI Outcome`, N = 8,348) | Random / Group split (Bayes ceiling = 12.01%) | 7.60% / 7.02% | 6.50%–8.01% | 3.91%–4.19% |
| `Offer Accepted` (`ki_offers`, N = 59,970) | Random split, 35 pre-decision cols | 99.37% | 99.35% | 58.54% (`Yes` F1 = 0.25) |

<figure>
  <img src="/images/transplantation/base_rate_illusion.png" alt="Base-rate illusion comparing 99.35% model accuracy against 99.37% trivial always-No baseline" width="1200" height="675" loading="lazy" decoding="async" />
  <figcaption>Base-rate illusion on Offer Accepted: raw accuracy hides minority-class collapse.</figcaption>
</figure>

## Reproducible Refactor & Privacy Discipline

To make the relational domain schema (`donor`, `hospital`, `kidney`, `offer`, `recipient`, `refusal_reason`) and evaluation audit publicly verifiable without exposing patient or donor records, the public repository excludes all private data via `.gitignore` and ships **100% synthetic schema-matched CSV fixtures** (`sample_data/`) so both the SQLite ETL pipeline and leakage audit script execute end-to-end out of the box.
