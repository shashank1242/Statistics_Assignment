# Probability Distributions

An interactive web app for an undergraduate AIML laboratory. It computes probabilities,
summary statistics and the probability mass function (PMF) of three discrete distributions,
and covers the Normal and Exponential distributions and the Central Limit Theorem.

**Author:** Shashank P

## Distributions

| Distribution | Parameters | P(X = k) | Mean | Variance | Skewness |
|---|---|---|---|---|---|
| Binomial `B(n, p)` | trials *n*, success probability *p* | C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ, k = 0 … n | np | np(1 − p) | (1 − 2p) / √(np(1 − p)) |
| Poisson `Pois(λ)` | average rate *λ* | λᵏ e⁻λ / k!, k = 0, 1, 2, … | λ | λ | 1 / √λ |
| Geometric `Geom(p)` | success probability *p* | (1 − p)ᵏ⁻¹ p, k = 1, 2, 3, … | 1 / p | (1 − p) / p² | (2 − p) / √(1 − p) |

For every distribution the second moment is E[X²] = Variance + Mean².

### Continuous pages (Program 3)

| Page | Example | Results |
|---|---|---|
| Normal | Shaft diameters in quality control | Density, acceptable and defective share for given limits |
| Exponential | Time between cloud requests | Mean, variance, P(T ≤ t), and the memoryless property |
| Central Limit Theorem | Warehouse processing times | 5,000 simulated batch means against the Normal curve |

## Features

- Inputs are validated as you type, with a message under the field that is wrong.
- Statistic cards: mean, variance, standard deviation, second moment E[X²] and skewness.
- P(X = k), P(X ≤ k) and P(X ≥ k) for a chosen *k*.
- A PMF bar chart with the mean marked; click a bar to select that *k*.
- A table of P(X = k) and P(X ≤ k) for every *k* with non-negligible probability.
- Works on desktop and phone widths.

## Running it

No build step or install. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Fonts load from Google Fonts; without a network connection the page falls back to system fonts.

## Tests

The formulas are checked with Node's built-in test runner (Node 18+):

```bash
node --test tests/
```

The tests compare each closed-form statistic with sums over the PMF, and check the default
binomial case n = 20, p = 0.35 (mean 7, variance 4.55). The continuous tests compare the Normal and
Exponential CDFs with known values, and the simulated batch means with the theorem.

## Lab report

[SDAV_REPORT_SHASHANK.pdf](SDAV_REPORT_SHASHANK.pdf) covers the eight lab programs and five case studies.
The notebooks for Programs 1, 2 and 4 to 8 are in `notebooks/`.

## Case studies

Run the notebooks from inside `case_studies/` so that they can find the `data/` folder. They need
`numpy`, `pandas`, `scipy`, `statsmodels` and `matplotlib`.

| Notebook | Topic | Data source |
|---|---|---|
| `student_performance.ipynb` | Z-test, t-test, Chi-square, correlation, regression | [UCI Student Performance](https://archive.ics.uci.edu/dataset/320/student+performance), CC BY 4.0 |
| `spam_naive_bayes.ipynb` | Naive Bayes spam filter | [UCI SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection), CC BY 4.0 |
| `stock_forecasting.ipynb` | Log returns, ADF test, ARIMA | [Plotly datasets](https://github.com/plotly/datasets) (Apple, 2015 to 2017) |
| `quality_control.ipynb` | Binomial and Poisson models, p-chart, hypothesis tests | [UCI SECOM](https://archive.ics.uci.edu/dataset/179/secom), CC BY 4.0 |
| `covid_analysis.ipynb` | Growth rates, logistic model, case fatality ratio | [JHU CSSE COVID-19](https://github.com/CSSEGISandData/COVID-19), CC BY 4.0 |

The SECOM, Apple and COVID-19 files contain only the columns and dates these notebooks use.

## Project structure

```
index.html              page shell, header and home page
css/style.css           styles
js/distributions.js     PMF and statistics for each distribution (no DOM; used by the tests)
js/dist-page.js         builds a distribution page: inputs, cards, chart, table
js/pages.js             settings for the Binomial, Poisson and Geometric pages
js/continuous.js        Normal, Exponential and Central Limit Theorem maths (no DOM)
js/cont-page.js         builds a continuous page: inputs, cards, density chart
js/cont-pages.js        settings for the Normal, Exponential and CLT pages
js/app.js               hash-based navigation between pages
tests/                  Node tests for the formulas
notebooks/              lab program notebooks
case_studies/           case study notebooks and their data
```
