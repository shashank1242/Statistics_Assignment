// Run with: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const { normal, exponential, sampleMeans, summary } = require("../js/continuous.js");

const close = (actual, expected, eps = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < eps, `expected ${expected}, got ${actual}`);
const integral = (f, a, b, steps = 20000) => {
  const h = (b - a) / steps;
  let s = 0;
  for (let i = 0; i < steps; i++) s += f(a + (i + 0.5) * h);
  return s * h;
};

test("Normal: shaft example, μ = 10, σ = 0.05, limits 9.90 to 10.10", () => {
  const p = { mu: 10, sigma: 0.05 };
  close(normal.pdf(10, p), 7.978845608);
  close(normal.cdf(9.9, p), 0.022750132);
  close(normal.cdf(10.1, p) - normal.cdf(9.9, p), 0.954499736);
});

test("Normal: CDF agrees with the integral of the PDF", () => {
  const p = { mu: 3, sigma: 2 };
  for (const x of [-2, 1, 3, 4.5, 8]) close(normal.cdf(x, p), integral((v) => normal.pdf(v, p), -17, x));
});

test("Exponential: 12 requests per minute", () => {
  const p = { rate: 0.2 };
  close(exponential.cdf(5, p), 1 - Math.exp(-1), 1e-12);
  close((1 - exponential.cdf(10, p)) / (1 - exponential.cdf(5, p)), 1 - exponential.cdf(5, p), 1e-12);
  close(integral((t) => t * exponential.pdf(t, p), 0, 200), 5, 1e-4);
  assert.equal(exponential.cdf(-1, p), 0);
});

test("Exponential: conditional survival, including times far in the tail", () => {
  const p = { rate: 0.2 };
  close(exponential.conditional(5, 10, p), (1 - exponential.cdf(10, p)) / (1 - exponential.cdf(5, p)), 1e-12);
  close(exponential.conditional(1000, 1005, p), Math.exp(-1), 1e-12);
});

test("CLT: simulated batch means match μ, σ/√n and skewness 2/√n", () => {
  const s = summary(sampleMeans({ mu: 12, n: 36 }, 5000, 42));
  close(s.mean, 12, 0.1);
  close(s.sd, 2, 0.08);
  close(s.skewness, 1 / 3, 0.12);
});

test("The seeded simulation is repeatable", () => {
  assert.deepEqual(sampleMeans({ mu: 1, n: 3 }, 5, 7), sampleMeans({ mu: 1, n: 3 }, 5, 7));
});
