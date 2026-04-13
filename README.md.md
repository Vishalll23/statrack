# StaTrack — Player Performance Intelligence

> Math-powered sports analytics. No black-box AI — just transparent statistics.

A web-based player performance management system built as a BS 202 (Probability, Statistics & Linear Programming) project. Works for **Cricket, Football, Basketball, Athletics, Volleyball, and Kabaddi**.

---

## Live Demo

Open `index.html` in any browser. No server, no install, no dependencies (except an internet connection to load fonts and Chart.js).

---

## Features

| Feature | Description |
|---|---|
| **Login / Sign up** | Local auth stored in browser localStorage |
| **Multi-sport support** | 6 sports, each with sport-specific metrics |
| **Player management** | Add, delete, rank players by composite score |
| **Descriptive statistics** | Mean, median, variance, std deviation with full formulas shown |
| **Regression analysis** | Pearson correlation + linear regression with live prediction |
| **Normal distribution** | Probability calculations and elite tier identification |
| **LP Team Selection** | Integer Linear Programming to select optimal squad |
| **Report export** | Auto-generated written report downloadable as .txt |

---

## Statistical Methods Used (BS 202)

### 1. Descriptive Statistics
```
Mean    x̄ = Σxᵢ / n
Variance σ² = Σ(xᵢ − x̄)² / n
Std Dev  σ  = √variance
```

### 2. Probability — Normal Distribution
```
X ~ N(μ, σ²)
P(X > μ+σ) ≈ 0.1587  →  ~16% elite tier
P(μ−σ < X < μ+σ) ≈ 0.6827  →  ~68% normal range
```

### 3. Linear Regression
```
β₁ = Σ[(xᵢ−x̄)(yᵢ−ȳ)] / Σ(xᵢ−x̄)²
β₀ = ȳ − β₁x̄
ŷ  = β₀ + β₁x
R² = r²  (goodness of fit)
```

### 4. Linear Programming (Team Selection)
```
Decision variables: xᵢ ∈ {0,1}
Maximize:  Z = Σ (scoreᵢ × xᵢ)
Subject to: Σxᵢ = teamSize,  xᵢ ∈ {0,1}
```

---

## File Structure

```
statrack/
├── index.html      ← Main HTML structure + layout
├── style.css       ← All styling (dark theme, components)
├── app.js          ← All JavaScript logic
└── README.md       ← This file
```

---

## How to Run

1. Clone or download this repo
2. Open `index.html` in your browser
3. Sign up for a free account
4. Select your sport, add players or load a sample squad
5. Navigate through the tabs: Statistics → Analysis → Optimal Team → Report

---

## Tech Stack

- **Vanilla HTML/CSS/JavaScript** — no frameworks
- **Chart.js 4.4.1** — for bar charts, histograms, scatter plots
- **Google Fonts** — Syne (display), DM Sans (body), DM Mono (code)
- **localStorage** — for auth and session persistence

---

## Hackathon Pitch

**Problem**: Sports coaches make player selection decisions based on gut feeling.

**Solution**: StaTrack applies undergraduate-level statistical methods — the same ones taught in BS 202 — to give coaches a transparent, math-backed decision engine. Unlike ML-based tools, every number in StaTrack comes from a formula you can verify.

**Unique angle**: "AI-free, explainable analytics" — coaches can see *exactly* why a player is recommended.

---

## Academic Context

Built for **BS 202 — Probability, Statistics and Linear Programming** as a Project-Based Learning submission.

Topics covered:
- Probability distributions (Normal, Binomial)
- Descriptive statistics
- Correlation and regression analysis  
- Linear Programming (Integer LP / 0-1 knapsack variant)

---

## Author

Your Name — BS 202 Project  
Institution Name  
Academic Year 2024–25
