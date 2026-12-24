# Statistical Data Analysis & Visualization Lab

Lab work for the III Semester course 1BAIL307A at BMS Institute of Technology and Management:
eight programs, five case studies, an interactive web app and the lab report.

**Author:** Shashank P

- **Report:** [SDAV_REPORT_SHASHANK.pdf](SDAV_REPORT_SHASHANK.pdf)
- **Web app:** open `index.html` in a browser
- **Notebooks:** [notebooks/](notebooks) for the programs, [case_studies/](case_studies) for the case studies

## Lab programs

| No. | Program | Code |
|---|---|---|
| 1 | Probability, conditional probability and Bayes' Theorem | [probability_and_bayes_theorem.ipynb](notebooks/probability_and_bayes_theorem.ipynb) |
| 2 | Binomial, Poisson and Geometric distributions | [discrete_probability_distributions.ipynb](notebooks/discrete_probability_distributions.ipynb) and the web app |
| 3 | Normal and Exponential distributions, Central Limit Theorem | [continuous_probability_distributions.ipynb](notebooks/continuous_probability_distributions.ipynb) and the web app: [continuous.js](js/continuous.js), [cont-pages.js](js/cont-pages.js) |
| 4 | Curve fitting by least squares | [least_squares_curve_fitting.ipynb](notebooks/least_squares_curve_fitting.ipynb) |
| 5 | Correlation and regression | [correlation_and_regression.ipynb](notebooks/correlation_and_regression.ipynb) |
| 6 | Sampling distributions, Z-test and confidence intervals | [sampling_z_test_confidence_intervals.ipynb](notebooks/sampling_z_test_confidence_intervals.ipynb) |
| 7 | t-tests and Chi-square tests | [t_test_and_chi_square.ipynb](notebooks/t_test_and_chi_square.ipynb) |
| 8 | Time series decomposition, smoothing and ARIMA | [time_series_analysis_arma.ipynb](notebooks/time_series_analysis_arma.ipynb) |

## Case studies

| Notebook | Topic | Data source |
|---|---|---|
| [student_performance.ipynb](case_studies/student_performance.ipynb) | Z-test, t-test, Chi-square, correlation, regression | [UCI Student Performance](https://archive.ics.uci.edu/dataset/320/student+performance), CC BY 4.0 |
| [spam_naive_bayes.ipynb](case_studies/spam_naive_bayes.ipynb) | Naive Bayes spam filter | [UCI SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection), CC BY 4.0 |
| [stock_forecasting.ipynb](case_studies/stock_forecasting.ipynb) | Log returns, ADF test, ARIMA | [Plotly datasets](https://github.com/plotly/datasets) (Apple, 2015 to 2017) |
| [quality_control.ipynb](case_studies/quality_control.ipynb) | Binomial and Poisson models, p-chart, hypothesis tests | [UCI SECOM](https://archive.ics.uci.edu/dataset/179/secom), CC BY 4.0 |
| [covid_analysis.ipynb](case_studies/covid_analysis.ipynb) | Growth rates, logistic model, case fatality ratio | [JHU CSSE COVID-19](https://github.com/CSSEGISandData/COVID-19), CC BY 4.0 |

The SECOM, Apple and COVID-19 files contain only the columns and dates these notebooks use.

## Running the notebooks

They need Python 3 with these packages:

```bash
pip install notebook numpy pandas scipy statsmodels matplotlib
jupyter notebook
```

Run the case study notebooks from inside `case_studies/` so that they can find the `data/` folder.

## Web app

No build step or install: open `index.html`, or serve the folder with `python3 -m http.server 8000`
and go to http://localhost:8000. Fonts load from Google Fonts; offline, the page uses system fonts.

### Discrete distributions

| Distribution | Parameters | P(X = k) | Mean | Variance | Skewness |
|---|---|---|---|---|---|
| Binomial `B(n, p)` | trials *n*, success probability *p* | C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ, k = 0 … n | np | np(1 − p) | (1 − 2p) / √(np(1 − p)) |
| Poisson `Pois(λ)` | average rate *λ* | λᵏ e⁻λ / k!, k = 0, 1, 2, … | λ | λ | 1 / √λ |
| Geometric `Geom(p)` | success probability *p* | (1 − p)ᵏ⁻¹ p, k = 1, 2, 3, … | 1 / p | (1 − p) / p² | (2 − p) / √(1 − p) |

For every distribution the second moment is E[X²] = Variance + Mean².

Each page shows these statistics, P(X = k), P(X ≤ k) and P(X ≥ k) for a chosen *k*, a bar chart
(click a bar to select that *k*) and a table of values.

### Continuous distributions

| Page | Example | Results |
|---|---|---|
| Normal | Shaft diameters in quality control | Density, acceptable and defective share for given limits |
| Exponential | Time between cloud requests | Mean, variance, P(T ≤ t) and the memoryless property |
| Central Limit Theorem | Warehouse processing times | 5,000 simulated batch means against the Normal curve |

On every page, inputs are checked as you type and the results update straight away.

### Tests

The formulas are checked with Node's built-in test runner (Node 18+):

```bash
node --test tests/*.test.js
```

The tests compare the discrete statistics with sums over the PMF, the Normal and Exponential
functions with known values, and the simulated batch means with the Central Limit Theorem.

## Project structure

```
SDAV_REPORT_SHASHANK.pdf  lab report
notebooks/                lab program notebooks
case_studies/             case study notebooks and their data
index.html                web app: page shell and home page
css/style.css             styles
js/distributions.js       Binomial, Poisson and Geometric maths
js/dist-page.js           builds a discrete page: inputs, cards, chart, table
js/pages.js               settings for the three discrete pages
js/continuous.js          Normal, Exponential and Central Limit Theorem maths
js/cont-page.js           builds a continuous page: inputs, cards, density chart
js/cont-pages.js          settings for the three continuous pages
js/app.js                 navigation between pages
tests/                    tests for the maths
```
