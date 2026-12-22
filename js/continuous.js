// Continuous distribution maths. No DOM: also loaded by the Node tests.
const Continuous = (function () {
  // Error function, Numerical Recipes rational approximation (error below 1.2e-7).
  const ERF = [-1.26551223, 1.00002368, 0.37409196, 0.09678418, -0.18628806,
    0.27886807, -1.13520398, 1.48851587, -0.82215223, 0.17087277];
  function erf(x) {
    const t = 1 / (1 + 0.5 * Math.abs(x));
    const poly = ERF.reduceRight((sum, c) => sum * t + c, 0);
    const tail = t * Math.exp(-x * x + poly);
    return x >= 0 ? 1 - tail : tail - 1;
  }

  // X ~ N(μ, σ²)
  const normal = {
    pdf: (x, { mu, sigma }) =>
      Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI)),
    cdf: (x, { mu, sigma }) => 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2))),
  };

  // T ~ Exp(λ), t ≥ 0
  const exponential = {
    pdf: (t, { rate }) => (t < 0 ? 0 : rate * Math.exp(-rate * t)),
    cdf: (t, { rate }) => (t < 0 ? 0 : 1 - Math.exp(-rate * t)),
    // P(T > t2 | T > t1) = e^(-λ(t2 - t1)), by the memoryless property
    conditional: (t1, t2, { rate }) => Math.exp(-rate * (t2 - t1)),
  };

  // Small seeded generator (mulberry32), so a simulation gives the same result every time.
  function random(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let z = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Means of `count` samples of size n from an exponential population with mean μ.
  function sampleMeans({ mu, n }, count, seed) {
    const next = random(seed);
    return Array.from({ length: count }, function () {
      let sum = 0;
      for (let i = 0; i < n; i++) sum -= mu * Math.log(1 - next());
      return sum / n;
    });
  }

  function summary(values) {
    const mean = values.reduce((a, v) => a + v, 0) / values.length;
    const sd = Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / (values.length - 1));
    const skewness = values.reduce((a, v) => a + ((v - mean) / sd) ** 3, 0) / values.length;
    return { mean, sd, skewness };
  }

  return { normal, exponential, sampleMeans, summary };
})();

if (typeof module !== "undefined") module.exports = Continuous;
