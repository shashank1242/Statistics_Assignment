// Page configs for the Normal, Exponential and Central Limit Theorem pages.
(function () {
  const { normal, exponential, sampleMeans, summary } = Continuous;
  const pct = (v) => (v * 100).toFixed(2) + "%";

  // ---------- Normal: shaft diameters in manufacturing ----------
  ContPage.mount({
    id: "normal", unit: "C-01", title: "Normal distribution", kind: "Continuous PDF",
    formula: "<var>f</var>(<var>x</var>) = e<sup>&minus;(<var>x</var>&minus;&mu;)&sup2; / 2&sigma;&sup2;</sup> / (&sigma;&radic;(2&pi;))",
    problem: "Quality control: a shaft is accepted if its diameter lies between the lower and upper specification limits (LSL, USL).",
    chartTitle: "Shaft diameter density", legend: "Defective",
    params: [
      { key: "mu", sym: "&mu;", label: "Mean (mm)", step: 0.01, value: 10, hint: "Average diameter", valid: () => true, error: "Enter the mean." },
      { key: "sigma", sym: "&sigma;", label: "Std deviation (mm)", step: 0.01, value: 0.05, hint: "Greater than 0", valid: (v) => v > 0, error: "σ must be greater than 0." },
      { key: "lsl", sym: "LSL", label: "Lower limit (mm)", step: 0.01, value: 9.9, hint: "Below USL", valid: (v, p) => v < p.usl, error: "LSL must be below USL." },
      { key: "usl", sym: "USL", label: "Upper limit (mm)", step: 0.01, value: 10.1, hint: "Above LSL", valid: (v, p) => v > p.lsl, error: "USL must be above LSL." },
      { key: "x", sym: "x", label: "Diameter (mm)", step: 0.01, value: 10, hint: "Where to find the density", valid: () => true, error: "Enter a diameter." },
    ],
    compute(p) {
      const below = normal.cdf(p.lsl, p), above = 1 - normal.cdf(p.usl, p);
      const accept = 1 - below - above;
      return {
        selected: `<var>X</var> ~ N(${p.mu}, ${p.sigma}&sup2;)`,
        cards: [
          ["Density", `<var>f</var>(${p.x})`, normal.pdf(p.x, p).toFixed(4), "per mm"],
          ["Acceptable", "P(LSL &le; <var>X</var> &le; USL)", accept.toFixed(4), pct(accept)],
          ["Defective", "1 &minus; P(acceptable)", (below + above).toFixed(4), pct(below + above)],
          ["Undersized", "P(<var>X</var> &lt; LSL)", below.toFixed(4), pct(below)],
          ["Oversized", "P(<var>X</var> &gt; USL)", above.toFixed(4), pct(above)],
        ],
        reading: `Out of 10,000 shafts, about ${Math.round(accept * 10000)} are expected to pass and ${Math.round((below + above) * 10000)} to be rejected.`,
        chart: {
          pdf: (v) => normal.pdf(v, p),
          range: [Math.min(p.mu - 4 * p.sigma, p.lsl, p.x), Math.max(p.mu + 4 * p.sigma, p.usl, p.x)],
          regions: [{ from: -Infinity, to: p.lsl, kind: "hot" }, { from: p.lsl, to: p.usl, kind: "ok" }, { from: p.usl, to: Infinity, kind: "hot" }],
          marks: [{ at: p.lsl, label: "LSL " + p.lsl }, { at: p.x, label: "x " + p.x }, { at: p.usl, label: "USL " + p.usl }],
          xLabel: "Diameter (mm)",
        },
      };
    },
  });

  // ---------- Exponential: time between cloud requests ----------
  ContPage.mount({
    id: "exponential", unit: "C-02", title: "Exponential distribution", kind: "Continuous PDF",
    formula: "<var>f</var>(<var>t</var>) = &lambda; e<sup>&minus;&lambda;<var>t</var></sup>, &nbsp;<var>t</var> &ge; 0",
    problem: "Cloud requests arrive independently at a constant average rate. T is the time from one request to the next.",
    chartTitle: "Inter-arrival time density", legend: "<var>T</var> &gt; <var>t</var>&#8321;",
    params: [
      { key: "perMin", sym: "&lambda;", label: "Requests per minute", step: 1, value: 12, hint: "Greater than 0", valid: (v) => v > 0, error: "λ must be greater than 0." },
      { key: "t1", sym: "t&#8321;", label: "First time (s)", step: 1, value: 5, hint: "0 or more", valid: (v) => v >= 0, error: "t₁ must be 0 or more." },
      { key: "t2", sym: "t&#8322;", label: "Second time (s)", step: 1, value: 10, hint: "At least <var>t</var>&#8321;", valid: (v, p) => v >= p.t1, error: "t₂ must be at least t₁." },
    ],
    compute(p) {
      const e = { rate: p.perMin / 60 };            // requests per second
      const mean = 1 / e.rate, le = exponential.cdf(p.t1, e);
      const cond = exponential.conditional(p.t1, p.t2, e);
      return {
        selected: `<var>T</var> ~ Exp(${e.rate.toFixed(4)} per second)`,
        cards: [
          ["Mean", "1 / &lambda;", mean.toFixed(2) + " s", (1 / p.perMin).toFixed(4) + " min"],
          ["Variance", "1 / &lambda;&sup2;", (mean * mean).toFixed(2) + " s&sup2;", (1 / p.perMin ** 2).toFixed(4) + " min&sup2;"],
          ["Within <var>t</var>&#8321;", `P(<var>T</var> &le; ${p.t1})`, le.toFixed(4), pct(le)],
          ["Longer than <var>t</var>&#8321;", `P(<var>T</var> &gt; ${p.t1})`, (1 - le).toFixed(4), pct(1 - le)],
          ["Conditional", `P(<var>T</var> &gt; ${p.t2} | <var>T</var> &gt; ${p.t1})`, cond.toFixed(4), "Memoryless"],
        ],
        reading: `After ${p.t1} s without a request, the chance of waiting past ${p.t2} s is ${pct(cond)}: the same as waiting more than ${+(p.t2 - p.t1).toFixed(4)} s from the start.`,
        chart: {
          pdf: (v) => exponential.pdf(v, e),
          range: [0, Math.max(5 * mean, 1.2 * p.t2)],
          regions: [{ from: 0, to: p.t1, kind: "ok" }, { from: p.t1, to: Infinity, kind: "hot" }],
          marks: [{ at: p.t1, label: "t₁ " + p.t1 }, { at: p.t2, label: "t₂ " + p.t2 }],
          xLabel: "Time between requests (s)",
        },
      };
    },
  });

  // ---------- Central Limit Theorem: simulated warehouse batches ----------
  const SAMPLES = 5000, SEED = 42;
  ContPage.mount({
    id: "clt", unit: "C-03", title: "Central limit theorem", kind: "Simulation",
    formula: "X&#772; &asymp; N(&mu;, &sigma;&sup2; / <var>n</var>) for large <var>n</var>",
    problem: "Order processing times in a warehouse are strongly right-skewed (exponential, so &sigma; = &mu;). The app simulates 5,000 batches of n orders and plots the batch means.",
    chartTitle: "Simulated batch means", legend: "Normal curve from the theorem",
    params: [
      { key: "mu", sym: "&mu;", label: "Mean time (min)", step: 1, value: 12, hint: "Greater than 0", valid: (v) => v > 0, error: "μ must be greater than 0." },
      { key: "n", sym: "n", label: "Orders per batch", step: 1, value: 36, hint: "Whole number, 1 to 500", valid: (v) => Number.isInteger(v) && v >= 1 && v <= 500, error: "n must be a whole number from 1 to 500." },
    ],
    compute(p) {
      const means = sampleMeans(p, SAMPLES, SEED), s = summary(means);
      const se = p.mu / Math.sqrt(p.n), theory = { mu: p.mu, sigma: se };
      const inside = means.filter((v) => Math.abs(v - p.mu) <= 1.96 * se).length / SAMPLES;
      const lo = Math.max(0, p.mu - 4 * se), hi = p.mu + 4 * se, width = (hi - lo) / 40;
      const bars = Array.from({ length: 40 }, (_, i) => ({ from: lo + i * width, to: lo + (i + 1) * width, density: 0 }));
      for (const v of means) {
        const b = bars[Math.floor((v - lo) / width)];
        if (b) b.density += 1 / (SAMPLES * width);
      }
      return {
        selected: `X&#772; &asymp; N(${p.mu}, ${se.toFixed(4)}&sup2;)`,
        cards: [
          ["Mean of batches", "Theory: &mu; = " + p.mu, s.mean.toFixed(4), "Simulated"],
          ["Standard error", "Theory: &sigma;/&radic;<var>n</var> = " + se.toFixed(4), s.sd.toFixed(4), "Simulated"],
          ["Skewness", "Theory: 2/&radic;<var>n</var> = " + (2 / Math.sqrt(p.n)).toFixed(4), s.skewness.toFixed(4), "Simulated"],
          ["Within <var>&mu;</var> &plusmn; 1.96 SE", "Normal: 0.9500", inside.toFixed(4), pct(inside)],
          ["Batches", "Seeded simulation", String(SAMPLES), "Seed " + SEED],
        ],
        reading: "A single processing time has skewness 2. Batch means are far less skewed, and move closer to the Normal curve as n increases.",
        chart: { pdf: (v) => normal.pdf(v, theory), range: [lo, hi], bars, marks: [{ at: p.mu, label: "μ " + p.mu }], xLabel: "Batch mean (min)" },
      };
    },
  });
})();
