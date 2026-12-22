(() => {
  const VALID_ROUTES = ["home", "binomial", "poisson", "geometric", "normal", "exponential", "clt"];

  const state = {
    route: "home",
    n: 20,
    p: 0.35,
    k: 7,
  };

  // --- Navigation ---
  function setRoute(route) {
    if (!VALID_ROUTES.includes(route)) {
      route = "home";
    }
    state.route = route;

    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === route);
    });

    document.querySelectorAll(".view").forEach((section) => {
      const isMatch = section.id === `view-${route}`;
      section.hidden = !isMatch;
      section.classList.toggle("active", isMatch);
    });

    if (window.location.hash !== `#${route}`) {
      history.replaceState(null, "", `#${route}`);
    }
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-route]");
    if (target) {
      setRoute(target.dataset.route);
    }
  });

  window.addEventListener("hashchange", () => {
    const hashRoute = window.location.hash.replace("#", "");
    setRoute(hashRoute || "home");
  });

  // --- Binomial Math ---
  // Log-factorial table cache for numerical stability up to n = 100
  const logFactCache = [0];
  function logFactorial(num) {
    for (let i = logFactCache.length; i <= num; i += 1) {
      logFactCache[i] = logFactCache[i - 1] + Math.log(i);
    }
    return logFactCache[num];
  }

  function binomialPMF(n, p, k) {
    if (k < 0 || k > n) return 0;
    if (p === 0) return k === 0 ? 1 : 0;
    if (p === 1) return k === n ? 1 : 0;

    const logCoeff = logFactorial(n) - logFactorial(k) - logFactorial(n - k);
    const logProb = k * Math.log(p) + (n - k) * Math.log(1 - p);
    return Math.exp(logCoeff + logProb);
  }

  function computeBinomialDistribution(n, p) {
    const pmf = new Array(n + 1);
    for (let k = 0; k <= n; k += 1) {
      pmf[k] = binomialPMF(n, p, k);
    }
    return pmf;
  }

  // --- DOM Elements for Binomial ---
  const displayN = document.getElementById("display-n");
  const displayP = document.getElementById("display-p");
  const nSlider = document.getElementById("binom-n");
  const nInput = document.getElementById("binom-n-num");
  const nError = document.getElementById("binom-n-error");
  const pSlider = document.getElementById("binom-p");
  const pInput = document.getElementById("binom-p-num");
  const pError = document.getElementById("binom-p-error");
  const kSlider = document.getElementById("binom-k");
  const kInput = document.getElementById("binom-k-num");
  const kError = document.getElementById("binom-k-error");

  const statMean = document.getElementById("stat-mean");
  const statVar = document.getElementById("stat-var");
  const statStd = document.getElementById("stat-std");
  const statMoment2 = document.getElementById("stat-moment2");
  const statSkew = document.getElementById("stat-skew");
  const selectedKLabel = document.getElementById("selected-k-label");
  const probEq = document.getElementById("prob-eq");
  const probLe = document.getElementById("prob-le");
  const probGe = document.getElementById("prob-ge");
  const pmfKLabel = document.getElementById("pmf-k-label");
  const pmfResultVal = document.getElementById("pmf-result-val");
  const pmfSubstituted = document.getElementById("pmf-substituted");
  const pmfMeaning = document.getElementById("pmf-meaning");
  const cdfKLabel = document.getElementById("cdf-k-label");
  const cdfGtKLabel = document.getElementById("cdf-gt-k-label");
  const cdfLeVal = document.getElementById("cdf-le-val");
  const cdfGtVal = document.getElementById("cdf-gt-val");
  const chartHoverInfo = document.getElementById("chart-hover-info");
  const chartTooltip = document.getElementById("chart-tooltip");
  const chartWrapper = document.querySelector(".chart-wrapper");
  const chartSvg = document.getElementById("binomial-chart");

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      inputEl.classList.add("input-invalid");
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      inputEl.classList.remove("input-invalid");
      errorEl.textContent = "";
      errorEl.hidden = true;
    }
  }

  function validateN(raw) {
    const trimmed = String(raw).trim();
    if (!trimmed) {
      return { valid: false, error: "Please enter a positive integer for n." };
    }
    const num = Number(trimmed);
    if (!Number.isInteger(num) || num < 1) {
      return { valid: false, error: "n must be a positive integer (≥ 1)." };
    }
    if (num > 100) {
      return { valid: false, error: "n must be at most 100." };
    }
    return { valid: true, value: num };
  }

  function validateP(raw) {
    const trimmed = String(raw).trim();
    if (!trimmed) {
      return { valid: false, error: "Please enter a probability between 0 and 1." };
    }
    const num = Number(trimmed);
    if (Number.isNaN(num) || num < 0 || num > 1) {
      return { valid: false, error: "p must be between 0 and 1." };
    }
    return { valid: true, value: num };
  }

  function validateK(raw, n) {
    const trimmed = String(raw).trim();
    if (!trimmed) {
      return { valid: false, error: `Please enter an integer k between 0 and ${n}.` };
    }
    const num = Number(trimmed);
    if (!Number.isInteger(num) || num < 0 || num > n) {
      return { valid: false, error: `k must be an integer with 0 ≤ k ≤ ${n}.` };
    }
    return { valid: true, value: num };
  }

  function syncInputs() {
    displayN.textContent = state.n;
    displayP.textContent = state.p.toFixed(2);

    nSlider.value = state.n;
    if (document.activeElement !== nInput) {
      nInput.value = state.n;
    }
    setFieldError(nInput, nError, "");

    pSlider.value = state.p;
    if (document.activeElement !== pInput) {
      pInput.value = state.p.toFixed(2);
    }
    setFieldError(pInput, pError, "");

    kSlider.max = state.n;
    kInput.max = state.n;
    state.k = clamp(state.k, 0, state.n);
    kSlider.value = state.k;
    if (document.activeElement !== kInput) {
      kInput.value = state.k;
    }
    setFieldError(kInput, kError, "");
  }

  function formatStat(value) {
    if (!Number.isFinite(value)) return "Undefined";
    return String(Number(value.toFixed(4)));
  }

  function renderBinomial() {
    syncInputs();

    const { n, p, k } = state;
    const pmf = computeBinomialDistribution(n, p);

    // Summary statistics
    const mean = n * p;
    const variance = n * p * (1 - p);
    const stdDev = Math.sqrt(variance);
    const secondMoment = variance + mean * mean;
    const skewness = stdDev === 0 ? NaN : (1 - 2 * p) / stdDev;

    statMean.textContent = formatStat(mean);
    statVar.textContent = formatStat(variance);
    statStd.textContent = formatStat(stdDev);
    statMoment2.textContent = formatStat(secondMoment);
    statSkew.textContent = formatStat(skewness);

    // Probabilities at k
    let pLe = 0;
    for (let i = 0; i <= k; i += 1) {
      pLe += pmf[i];
    }
    let pGe = 0;
    for (let i = k; i <= n; i += 1) {
      pGe += pmf[i];
    }

    const cdf = Math.min(pLe, 1);
    const pGt = Math.max(0, 1 - cdf);

    selectedKLabel.textContent = k;
    probEq.textContent = pmf[k].toFixed(4);
    probLe.textContent = cdf.toFixed(4);
    probGe.textContent = Math.min(pGe, 1).toFixed(4);

    pmfKLabel.textContent = k;
    pmfResultVal.textContent = pmf[k].toFixed(6);
    pmfSubstituted.textContent = `P(X = ${k}) = C(${n}, ${k}) · (${p.toFixed(2)})^${k} · (${(1 - p).toFixed(2)})^${n - k}`;
    const successWord = k === 1 ? "success" : "successes";
    const trialWord = n === 1 ? "trial" : "trials";
    pmfMeaning.textContent = `This is the probability of getting exactly ${k} ${successWord} in ${n} independent ${trialWord} when each trial has a ${p.toFixed(2)} probability of success.`;

    cdfKLabel.textContent = k;
    cdfGtKLabel.textContent = k;
    cdfLeVal.textContent = cdf.toFixed(6);
    cdfGtVal.textContent = pGt.toFixed(6);

    chartHoverInfo.textContent = `X = ${k}, P(X=${k}) = ${pmf[k].toFixed(6)}`;

    renderChart(pmf, n, k, mean);
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([key, value]) => {
      el.setAttribute(key, String(value));
    });
    return el;
  }

  function showTooltip(event, xVal, prob) {
    chartTooltip.textContent = `X = ${xVal}\nP(X=${xVal}) = ${prob.toFixed(6)}`;
    chartTooltip.hidden = false;

    const wrapperRect = chartWrapper.getBoundingClientRect();
    const offsetX = event.clientX - wrapperRect.left + 12;
    const offsetY = event.clientY - wrapperRect.top - 12;
    const maxLeft = Math.max(8, wrapperRect.width - chartTooltip.offsetWidth - 8);
    chartTooltip.style.left = `${Math.min(Math.max(8, offsetX), maxLeft)}px`;
    chartTooltip.style.top = `${Math.max(8, offsetY - chartTooltip.offsetHeight)}px`;
  }

  function hideTooltip() {
    chartTooltip.hidden = true;
  }

  function renderChart(pmf, n, selectedK, mean) {
    const width = 720;
    const height = 400;
    const margin = { top: 28, right: 20, bottom: 48, left: 60 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    chartSvg.replaceChildren();
    hideTooltip();

    const maxProb = Math.max(...pmf, 0.05);
    const yMax = Math.min(1, maxProb * 1.15);

    // Horizontal grid lines & Y-axis labels
    const ticks = 5;
    for (let i = 0; i <= ticks; i += 1) {
      const val = (yMax * i) / ticks;
      const y = margin.top + plotH - (val / yMax) * plotH;

      chartSvg.appendChild(
        createSvgEl("line", {
          x1: margin.left,
          y1: y,
          x2: width - margin.right,
          y2: y,
          stroke: "#e2e8f0",
          "stroke-width": 1,
        })
      );

      const label = createSvgEl("text", {
        x: margin.left - 8,
        y: y + 4,
        "text-anchor": "end",
        "font-size": 11,
        fill: "#5a667a",
        "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
      });
      label.textContent = val.toFixed(2);
      chartSvg.appendChild(label);
    }

    // Axes
    chartSvg.appendChild(
      createSvgEl("line", {
        x1: margin.left,
        y1: margin.top,
        x2: margin.left,
        y2: margin.top + plotH,
        stroke: "#94a3b8",
        "stroke-width": 1.2,
      })
    );
    chartSvg.appendChild(
      createSvgEl("line", {
        x1: margin.left,
        y1: margin.top + plotH,
        x2: width - margin.right,
        y2: margin.top + plotH,
        stroke: "#94a3b8",
        "stroke-width": 1.2,
      })
    );

    // Bars
    const count = n + 1;
    const step = plotW / count;
    const barW = Math.max(2, step * 0.72);
    const xLabelEvery = count <= 20 ? 1 : Math.ceil(count / 15);

    for (let i = 0; i <= n; i += 1) {
      const prob = pmf[i];
      const barH = (prob / yMax) * plotH;
      const x = margin.left + i * step + (step - barW) / 2;
      const y = margin.top + plotH - barH;
      const isSelected = i === selectedK;

      const rect = createSvgEl("rect", {
        x,
        y,
        width: barW,
        height: Math.max(barH, 1),
        rx: barW > 6 ? 2 : 0,
        fill: isSelected ? "#2563eb" : "#93c5fd",
        class: "chart-bar",
      });

      const title = createSvgEl("title");
      title.textContent = `X = ${i}\nP(X=${i}) = ${prob.toFixed(6)}`;
      rect.appendChild(title);

      rect.addEventListener("mouseenter", (event) => {
        chartHoverInfo.textContent = `X = ${i}, P(X=${i}) = ${prob.toFixed(6)}`;
        showTooltip(event, i, prob);
      });

      rect.addEventListener("mousemove", (event) => {
        showTooltip(event, i, prob);
      });

      rect.addEventListener("mouseleave", () => {
        chartHoverInfo.textContent = `X = ${state.k}, P(X=${state.k}) = ${pmf[state.k].toFixed(6)}`;
        hideTooltip();
      });

      rect.addEventListener("click", () => {
        state.k = i;
        renderBinomial();
      });

      chartSvg.appendChild(rect);

      // X-axis tick labels
      if (i % xLabelEvery === 0 || i === n) {
        const xLabel = createSvgEl("text", {
          x: x + barW / 2,
          y: margin.top + plotH + 18,
          "text-anchor": "middle",
          "font-size": 11,
          fill: isSelected ? "#2563eb" : "#5a667a",
          "font-weight": isSelected ? "700" : "400",
          "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
        });
        xLabel.textContent = i;
        chartSvg.appendChild(xLabel);
      }
    }

    // Vertical dashed reference line at the mean
    const meanX = margin.left + (mean + 0.5) * step;
    chartSvg.appendChild(
      createSvgEl("line", {
        x1: meanX,
        y1: margin.top,
        x2: meanX,
        y2: margin.top + plotH,
        stroke: "#dc2626",
        "stroke-width": 2,
        "stroke-dasharray": "6 4",
      })
    );

    const placeRight = mean <= n / 2;
    const meanLabel = createSvgEl("text", {
      x: placeRight ? meanX + 6 : meanX - 6,
      y: margin.top + 14,
      "text-anchor": placeRight ? "start" : "end",
      "font-size": 11,
      "font-weight": "700",
      fill: "#dc2626",
      "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
    });
    meanLabel.textContent = `Mean = ${formatStat(mean)}`;
    chartSvg.appendChild(meanLabel);

    // Axis titles
    const xTitle = createSvgEl("text", {
      x: margin.left + plotW / 2,
      y: height - 8,
      "text-anchor": "middle",
      "font-size": 12,
      fill: "#475569",
      "font-weight": "600",
    });
    xTitle.textContent = "Number of successes X";
    chartSvg.appendChild(xTitle);

    const yTitle = createSvgEl("text", {
      x: 16,
      y: margin.top + plotH / 2,
      "text-anchor": "middle",
      "font-size": 12,
      fill: "#475569",
      "font-weight": "600",
      transform: `rotate(-90 16 ${margin.top + plotH / 2})`,
    });
    yTitle.textContent = "Probability P(X)";
    chartSvg.appendChild(yTitle);
  }

  // --- Event Listeners ---
  nSlider.addEventListener("input", () => {
    const result = validateN(nSlider.value);
    if (result.valid) {
      state.n = result.value;
      renderBinomial();
    }
  });

  nInput.addEventListener("input", () => {
    const result = validateN(nInput.value);
    if (!result.valid) {
      setFieldError(nInput, nError, result.error);
      return;
    }
    state.n = result.value;
    renderBinomial();
  });

  nInput.addEventListener("blur", () => {
    const result = validateN(nInput.value);
    if (!result.valid) {
      syncInputs();
    }
  });

  pSlider.addEventListener("input", () => {
    const result = validateP(pSlider.value);
    if (result.valid) {
      state.p = result.value;
      renderBinomial();
    }
  });

  pInput.addEventListener("input", () => {
    const result = validateP(pInput.value);
    if (!result.valid) {
      setFieldError(pInput, pError, result.error);
      return;
    }
    state.p = result.value;
    renderBinomial();
  });

  pInput.addEventListener("blur", () => {
    const result = validateP(pInput.value);
    if (!result.valid) {
      syncInputs();
    }
  });

  kSlider.addEventListener("input", () => {
    const result = validateK(kSlider.value, state.n);
    if (result.valid) {
      state.k = result.value;
      renderBinomial();
    }
  });

  kInput.addEventListener("input", () => {
    const result = validateK(kInput.value, state.n);
    if (!result.valid) {
      setFieldError(kInput, kError, result.error);
      return;
    }
    state.k = result.value;
    renderBinomial();
  });

  kInput.addEventListener("blur", () => {
    const result = validateK(kInput.value, state.n);
    if (!result.valid) {
      syncInputs();
    }
  });

  // --- Continuous Distributions: Normal & Exponential ---
  function erf(z) {
    const t = 1.0 / (1.0 + 0.5 * Math.abs(z));
    const tau =
      t *
      Math.exp(
        -z * z -
          1.26551223 +
          t *
            (1.00002368 +
              t *
                (0.37409196 +
                  t *
                    (0.09678418 +
                      t *
                        (-0.18628806 +
                          t *
                            (0.27886807 +
                              t *
                                (-1.13520398 +
                                  t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
      );
    return z >= 0 ? 1.0 - tau : tau - 1.0;
  }

  function normalPDF(x, mu, sigma) {
    const z = (x - mu) / sigma;
    return (1.0 / (sigma * Math.sqrt(2.0 * Math.PI))) * Math.exp(-0.5 * z * z);
  }

  function normalCDF(x, mu, sigma) {
    return 0.5 * (1.0 + erf((x - mu) / (sigma * Math.sqrt(2.0))));
  }

  // Normal DOM Elements
  const normMuInput = document.getElementById("norm-mu");
  const normSigmaInput = document.getElementById("norm-sigma");
  const normLslInput = document.getElementById("norm-lsl");
  const normUslInput = document.getElementById("norm-usl");
  const normXInput = document.getElementById("norm-x");

  const normMuError = document.getElementById("norm-mu-error");
  const normSigmaError = document.getElementById("norm-sigma-error");
  const normLslError = document.getElementById("norm-lsl-error");
  const normUslError = document.getElementById("norm-usl-error");
  const normXError = document.getElementById("norm-x-error");

  const normXLabel = document.getElementById("norm-x-label");
  const normPdfVal = document.getElementById("norm-pdf-val");
  const normAcceptVal = document.getElementById("norm-accept-val");
  const normBelowVal = document.getElementById("norm-below-val");
  const normAboveVal = document.getElementById("norm-above-val");
  const normDefectVal = document.getElementById("norm-defect-val");
  const normInterpretation = document.getElementById("norm-interpretation");
  const normChartSvg = document.getElementById("normal-chart");

  function parseFinite(inputEl) {
    const trimmed = String(inputEl.value).trim();
    if (!trimmed) return NaN;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : NaN;
  }

  function renderNormal() {
    const mu = parseFinite(normMuInput);
    const sigma = parseFinite(normSigmaInput);
    const lsl = parseFinite(normLslInput);
    const usl = parseFinite(normUslInput);
    const xVal = parseFinite(normXInput);

    let valid = true;
    setFieldError(normMuInput, normMuError, Number.isNaN(mu) ? "Enter a valid number for μ." : "");
    if (Number.isNaN(mu)) valid = false;

    if (Number.isNaN(sigma) || sigma <= 0) {
      setFieldError(normSigmaInput, normSigmaError, "σ must be a positive number (> 0).");
      valid = false;
    } else {
      setFieldError(normSigmaInput, normSigmaError, "");
    }

    setFieldError(normLslInput, normLslError, Number.isNaN(lsl) ? "Enter a valid LSL." : "");
    if (Number.isNaN(lsl)) valid = false;

    setFieldError(normUslInput, normUslError, Number.isNaN(usl) ? "Enter a valid USL." : "");
    if (Number.isNaN(usl)) valid = false;

    if (!Number.isNaN(lsl) && !Number.isNaN(usl) && lsl >= usl) {
      setFieldError(normLslInput, normLslError, "Lower limit (LSL) must be less than upper limit (USL).");
      setFieldError(normUslInput, normUslError, "Upper limit (USL) must be greater than lower limit (LSL).");
      valid = false;
    }

    setFieldError(normXInput, normXError, Number.isNaN(xVal) ? "Enter a valid diameter x." : "");
    if (Number.isNaN(xVal)) valid = false;

    if (!valid) return;

    const pdfAtX = normalPDF(xVal, mu, sigma);
    const pBelow = normalCDF(lsl, mu, sigma);
    const pAbove = 1.0 - normalCDF(usl, mu, sigma);
    const pAccept = Math.max(0, normalCDF(usl, mu, sigma) - pBelow);
    const defectPct = (pBelow + pAbove) * 100.0;

    normXLabel.textContent = xVal.toFixed(2);
    normPdfVal.textContent = `${pdfAtX.toFixed(4)} mm⁻¹`;
    normAcceptVal.textContent = `${pAccept.toFixed(4)} (${(pAccept * 100).toFixed(2)}%)`;
    normBelowVal.textContent = `${pBelow.toFixed(4)} (${(pBelow * 100).toFixed(2)}%)`;
    normAboveVal.textContent = `${pAbove.toFixed(4)} (${(pAbove * 100).toFixed(2)}%)`;
    normDefectVal.textContent = `${defectPct.toFixed(2)}%`;

    normInterpretation.textContent = `With mean μ = ${mu.toFixed(2)} mm and σ = ${sigma.toFixed(3)} mm, ${(pAccept * 100).toFixed(2)}% of machined shafts fall within the [${lsl.toFixed(2)} mm, ${usl.toFixed(2)} mm] specification window. About ${(pBelow * 100).toFixed(2)}% are undersized (< ${lsl.toFixed(2)} mm) and ${(pAbove * 100).toFixed(2)}% are oversized (> ${usl.toFixed(2)} mm), giving an expected defect rate of ${defectPct.toFixed(2)}%.`;

    renderNormalChart(mu, sigma, lsl, usl, xVal);
  }

  function renderNormalChart(mu, sigma, lsl, usl, xVal) {
    const width = 720;
    const height = 380;
    const margin = { top: 28, right: 24, bottom: 48, left: 64 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    normChartSvg.replaceChildren();

    const xMin = Math.min(mu - 4 * sigma, lsl - sigma, xVal - sigma);
    const xMax = Math.max(mu + 4 * sigma, usl + sigma, xVal + sigma);
    const yMax = normalPDF(mu, mu, sigma) * 1.15;

    const toSvgX = (x) => margin.left + ((x - xMin) / (xMax - xMin)) * plotW;
    const toSvgY = (y) => margin.top + plotH - (y / yMax) * plotH;

    // Grid & Y-axis ticks
    for (let i = 0; i <= 4; i += 1) {
      const val = (yMax * i) / 4;
      const y = toSvgY(val);
      normChartSvg.appendChild(
        createSvgEl("line", { x1: margin.left, y1: y, x2: width - margin.right, y2: y, stroke: "#e2e8f0", "stroke-width": 1 })
      );
      const label = createSvgEl("text", {
        x: margin.left - 8,
        y: y + 4,
        "text-anchor": "end",
        "font-size": 11,
        fill: "#5a667a",
        "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
      });
      label.textContent = val.toFixed(2);
      normChartSvg.appendChild(label);
    }

    function buildAreaPath(start, end) {
      const steps = 80;
      const pts = [`M ${toSvgX(start)} ${toSvgY(0)}`];
      for (let i = 0; i <= steps; i += 1) {
        const xv = start + ((end - start) * i) / steps;
        pts.push(`L ${toSvgX(xv)} ${toSvgY(normalPDF(xv, mu, sigma))}`);
      }
      pts.push(`L ${toSvgX(end)} ${toSvgY(0)} Z`);
      return pts.join(" ");
    }

    const clampedLsl = clamp(lsl, xMin, xMax);
    const clampedUsl = clamp(usl, xMin, xMax);

    if (clampedLsl > xMin) {
      normChartSvg.appendChild(createSvgEl("path", { d: buildAreaPath(xMin, clampedLsl), fill: "rgba(248, 113, 113, 0.45)" }));
    }
    if (clampedUsl > clampedLsl) {
      normChartSvg.appendChild(createSvgEl("path", { d: buildAreaPath(clampedLsl, clampedUsl), fill: "rgba(52, 211, 153, 0.45)" }));
    }
    if (xMax > clampedUsl) {
      normChartSvg.appendChild(createSvgEl("path", { d: buildAreaPath(clampedUsl, xMax), fill: "rgba(251, 146, 60, 0.45)" }));
    }

    // Bell curve stroke
    const curvePts = [];
    for (let i = 0; i <= 200; i += 1) {
      const xv = xMin + ((xMax - xMin) * i) / 200;
      curvePts.push(`${i === 0 ? "M" : "L"} ${toSvgX(xv)} ${toSvgY(normalPDF(xv, mu, sigma))}`);
    }
    normChartSvg.appendChild(createSvgEl("path", { d: curvePts.join(" "), fill: "none", stroke: "#3b82f6", "stroke-width": 2.2 }));

    // Axes
    normChartSvg.appendChild(createSvgEl("line", { x1: margin.left, y1: margin.top, x2: margin.left, y2: margin.top + plotH, stroke: "#94a3b8", "stroke-width": 1.2 }));
    normChartSvg.appendChild(createSvgEl("line", { x1: margin.left, y1: margin.top + plotH, x2: width - margin.right, y2: margin.top + plotH, stroke: "#94a3b8", "stroke-width": 1.2 }));

    // X-axis ticks
    for (let i = 0; i <= 6; i += 1) {
      const xv = xMin + ((xMax - xMin) * i) / 6;
      const lbl = createSvgEl("text", {
        x: toSvgX(xv),
        y: margin.top + plotH + 18,
        "text-anchor": "middle",
        "font-size": 11,
        fill: "#5a667a",
        "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
      });
      lbl.textContent = xv.toFixed(2);
      normChartSvg.appendChild(lbl);
    }

    // Reference lines for LSL, USL, and selected x
    [
      { val: lsl, color: "#dc2626", label: `LSL=${lsl.toFixed(2)}` },
      { val: usl, color: "#ea580c", label: `USL=${usl.toFixed(2)}` },
      { val: xVal, color: "#2563eb", label: `x=${xVal.toFixed(2)}` },
    ].forEach((ref, idx) => {
      const sx = toSvgX(ref.val);
      normChartSvg.appendChild(
        createSvgEl("line", { x1: sx, y1: margin.top, x2: sx, y2: margin.top + plotH, stroke: ref.color, "stroke-width": 1.8, "stroke-dasharray": "5 4" })
      );
      const t = createSvgEl("text", {
        x: sx + 4,
        y: margin.top + 14 + idx * 14,
        "font-size": 10.5,
        "font-weight": "700",
        fill: ref.color,
        "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
      });
      t.textContent = ref.label;
      normChartSvg.appendChild(t);
    });

    const xTitle = createSvgEl("text", { x: margin.left + plotW / 2, y: height - 8, "text-anchor": "middle", "font-size": 12, fill: "#475569", "font-weight": "600" });
    xTitle.textContent = "Shaft Diameter (mm)";
    normChartSvg.appendChild(xTitle);

    const yTitle = createSvgEl("text", {
      x: 16,
      y: margin.top + plotH / 2,
      "text-anchor": "middle",
      "font-size": 12,
      fill: "#475569",
      "font-weight": "600",
      transform: `rotate(-90 16 ${margin.top + plotH / 2})`,
    });
    yTitle.textContent = "Probability Density f(x) (mm⁻¹)";
    normChartSvg.appendChild(yTitle);
  }

  [normMuInput, normSigmaInput, normLslInput, normUslInput, normXInput].forEach((el) => {
    el.addEventListener("input", renderNormal);
  });

  // Exponential DOM Elements
  const expLambdaInput = document.getElementById("exp-lambda");
  const expT1Input = document.getElementById("exp-t1");
  const expT2Input = document.getElementById("exp-t2");
  const expLambdaError = document.getElementById("exp-lambda-error");
  const expT1Error = document.getElementById("exp-t1-error");
  const expT2Error = document.getElementById("exp-t2-error");

  const expMeanVal = document.getElementById("exp-mean-val");
  const expMeanMin = document.getElementById("exp-mean-min");
  const expVarVal = document.getElementById("exp-var-val");
  const expVarMin = document.getElementById("exp-var-min");
  const expT1LabelA = document.getElementById("exp-t1-label-a");
  const expT1LabelB = document.getElementById("exp-t1-label-b");
  const expCdfVal = document.getElementById("exp-cdf-val");
  const expSurvVal = document.getElementById("exp-surv-val");
  const expCondVal = document.getElementById("exp-cond-val");
  const expInterpretation = document.getElementById("exp-interpretation");
  const expChartSvg = document.getElementById("exponential-chart");

  function renderExponential() {
    const ratePerMin = parseFinite(expLambdaInput);
    const t1Sec = parseFinite(expT1Input);
    const t2Sec = parseFinite(expT2Input);

    let valid = true;
    if (Number.isNaN(ratePerMin) || ratePerMin <= 0) {
      setFieldError(expLambdaInput, expLambdaError, "Arrival rate λ must be greater than 0.");
      valid = false;
    } else {
      setFieldError(expLambdaInput, expLambdaError, "");
    }

    if (Number.isNaN(t1Sec) || t1Sec < 0) {
      setFieldError(expT1Input, expT1Error, "Time threshold t₁ must be ≥ 0 seconds.");
      valid = false;
    } else {
      setFieldError(expT1Input, expT1Error, "");
    }

    if (Number.isNaN(t2Sec) || t2Sec < 0) {
      setFieldError(expT2Input, expT2Error, "Second threshold t₂ must be ≥ 0 seconds.");
      valid = false;
    } else if (!Number.isNaN(t1Sec) && t2Sec < t1Sec) {
      setFieldError(expT2Input, expT2Error, "Second threshold t₂ must be ≥ t₁.");
      valid = false;
    } else {
      setFieldError(expT2Input, expT2Error, "");
    }

    if (!valid) return;

    // Convert arrival rate from requests/min to requests/sec for consistent second-based calculations
    const lambdaSec = ratePerMin / 60.0;
    const meanSec = 1.0 / lambdaSec;
    const meanMin = 1.0 / ratePerMin;
    const varSec2 = 1.0 / (lambdaSec * lambdaSec);
    const varMin2 = 1.0 / (ratePerMin * ratePerMin);

    const pLe = 1.0 - Math.exp(-lambdaSec * t1Sec);
    const pGt = Math.exp(-lambdaSec * t1Sec);
    const pCond = Math.exp(-lambdaSec * (t2Sec - t1Sec));

    expMeanVal.textContent = `${meanSec.toFixed(2)} s`;
    expMeanMin.textContent = `${meanMin.toFixed(4)} min`;
    expVarVal.textContent = `${varSec2.toFixed(2)} s²`;
    expVarMin.textContent = `${varMin2.toFixed(4)} min²`;
    expT1LabelA.textContent = t1Sec.toFixed(1);
    expT1LabelB.textContent = t1Sec.toFixed(1);
    expCdfVal.textContent = pLe.toFixed(4);
    expSurvVal.textContent = pGt.toFixed(4);
    expCondVal.textContent = pCond.toFixed(4);

    const delta = (t2Sec - t1Sec).toFixed(1);
    expInterpretation.textContent = `Assuming a constant-rate Poisson arrival process of ${ratePerMin.toFixed(1)} requests/min (${lambdaSec.toFixed(4)} req/s), the average time between consecutive requests is ${meanSec.toFixed(2)} seconds. There is a ${(pLe * 100).toFixed(2)}% chance the next request arrives within ${t1Sec.toFixed(1)} s. By the memoryless property, even if ${t1Sec.toFixed(1)} s have already passed with no request, the probability of waiting beyond ${t2Sec.toFixed(1)} s is ${(pCond * 100).toFixed(2)}% — identical to waiting more than ${delta} s from the start.`;

    renderExponentialChart(lambdaSec, t1Sec, t2Sec);
  }

  function renderExponentialChart(lambdaSec, t1Sec, t2Sec) {
    const width = 720;
    const height = 380;
    const margin = { top: 28, right: 24, bottom: 48, left: 64 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    expChartSvg.replaceChildren();

    const meanSec = 1.0 / lambdaSec;
    const xMax = Math.max(5 * meanSec, t2Sec * 1.25, t1Sec * 1.5, 1);
    const yMax = lambdaSec * 1.15;

    const toSvgX = (t) => margin.left + (t / xMax) * plotW;
    const toSvgY = (y) => margin.top + plotH - (y / yMax) * plotH;
    const expPDF = (t) => lambdaSec * Math.exp(-lambdaSec * t);

    for (let i = 0; i <= 4; i += 1) {
      const val = (yMax * i) / 4;
      const y = toSvgY(val);
      expChartSvg.appendChild(createSvgEl("line", { x1: margin.left, y1: y, x2: width - margin.right, y2: y, stroke: "#e2e8f0", "stroke-width": 1 }));
      const label = createSvgEl("text", {
        x: margin.left - 8,
        y: y + 4,
        "text-anchor": "end",
        "font-size": 11,
        fill: "#5a667a",
        "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
      });
      label.textContent = val.toFixed(3);
      expChartSvg.appendChild(label);
    }

    function buildExpArea(start, end) {
      const steps = 80;
      const pts = [`M ${toSvgX(start)} ${toSvgY(0)}`];
      for (let i = 0; i <= steps; i += 1) {
        const tv = start + ((end - start) * i) / steps;
        pts.push(`L ${toSvgX(tv)} ${toSvgY(expPDF(tv))}`);
      }
      pts.push(`L ${toSvgX(end)} ${toSvgY(0)} Z`);
      return pts.join(" ");
    }

    const clampedT1 = clamp(t1Sec, 0, xMax);
    if (clampedT1 > 0) {
      expChartSvg.appendChild(createSvgEl("path", { d: buildExpArea(0, clampedT1), fill: "rgba(52, 211, 153, 0.45)" }));
    }
    if (xMax > clampedT1) {
      expChartSvg.appendChild(createSvgEl("path", { d: buildExpArea(clampedT1, xMax), fill: "rgba(248, 113, 113, 0.4)" }));
    }

    const curvePts = [];
    for (let i = 0; i <= 200; i += 1) {
      const tv = (xMax * i) / 200;
      curvePts.push(`${i === 0 ? "M" : "L"} ${toSvgX(tv)} ${toSvgY(expPDF(tv))}`);
    }
    expChartSvg.appendChild(createSvgEl("path", { d: curvePts.join(" "), fill: "none", stroke: "#3b82f6", "stroke-width": 2.2 }));

    expChartSvg.appendChild(createSvgEl("line", { x1: margin.left, y1: margin.top, x2: margin.left, y2: margin.top + plotH, stroke: "#94a3b8", "stroke-width": 1.2 }));
    expChartSvg.appendChild(createSvgEl("line", { x1: margin.left, y1: margin.top + plotH, x2: width - margin.right, y2: margin.top + plotH, stroke: "#94a3b8", "stroke-width": 1.2 }));

    for (let i = 0; i <= 6; i += 1) {
      const tv = (xMax * i) / 6;
      const lbl = createSvgEl("text", {
        x: toSvgX(tv),
        y: margin.top + plotH + 18,
        "text-anchor": "middle",
        "font-size": 11,
        fill: "#5a667a",
        "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
      });
      lbl.textContent = tv.toFixed(1);
      expChartSvg.appendChild(lbl);
    }

    [
      { val: t1Sec, color: "#2563eb", label: `t₁=${t1Sec.toFixed(1)}s` },
      { val: t2Sec, color: "#dc2626", label: `t₂=${t2Sec.toFixed(1)}s` },
    ].forEach((ref, idx) => {
      const sx = toSvgX(ref.val);
      expChartSvg.appendChild(
        createSvgEl("line", { x1: sx, y1: margin.top, x2: sx, y2: margin.top + plotH, stroke: ref.color, "stroke-width": 1.8, "stroke-dasharray": "5 4" })
      );
      const t = createSvgEl("text", {
        x: sx + 4,
        y: margin.top + 14 + idx * 14,
        "font-size": 10.5,
        "font-weight": "700",
        fill: ref.color,
        "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
      });
      t.textContent = ref.label;
      expChartSvg.appendChild(t);
    });

    const xTitle = createSvgEl("text", { x: margin.left + plotW / 2, y: height - 8, "text-anchor": "middle", "font-size": 12, fill: "#475569", "font-weight": "600" });
    xTitle.textContent = "Inter-arrival Time T (seconds)";
    expChartSvg.appendChild(xTitle);

    const yTitle = createSvgEl("text", {
      x: 16,
      y: margin.top + plotH / 2,
      "text-anchor": "middle",
      "font-size": 12,
      fill: "#475569",
      "font-weight": "600",
      transform: `rotate(-90 16 ${margin.top + plotH / 2})`,
    });
    yTitle.textContent = "Probability Density f(t) (sec⁻¹)";
    expChartSvg.appendChild(yTitle);
  }

  [expLambdaInput, expT1Input, expT2Input].forEach((el) => {
    el.addEventListener("input", renderExponential);
  });

  // --- Poisson Distribution ---
  const poisState = { lambda: 4, k: 4 };
  const poisDisplayLambda = document.getElementById("pois-display-lambda");
  const poisDisplayK = document.getElementById("pois-display-k");
  const poisLambdaSlider = document.getElementById("pois-lambda");
  const poisLambdaInput = document.getElementById("pois-lambda-num");
  const poisLambdaError = document.getElementById("pois-lambda-error");
  const poisKSlider = document.getElementById("pois-k");
  const poisKInput = document.getElementById("pois-k-num");
  const poisKError = document.getElementById("pois-k-error");
  const poisSelectedKLabel = document.getElementById("pois-selected-k-label");
  const poisProbEq = document.getElementById("pois-prob-eq");
  const poisProbLe = document.getElementById("pois-prob-le");
  const poisProbGt = document.getElementById("pois-prob-gt");
  const poisStatMean = document.getElementById("pois-stat-mean");
  const poisStatVar = document.getElementById("pois-stat-var");
  const poisStatStd = document.getElementById("pois-stat-std");
  const poisStatMoment2 = document.getElementById("pois-stat-moment2");
  const poisStatSkew = document.getElementById("pois-stat-skew");
  const poisPmfKLabel = document.getElementById("pois-pmf-k-label");
  const poisPmfResultVal = document.getElementById("pois-pmf-result-val");
  const poisCdfKLabel = document.getElementById("pois-cdf-k-label");
  const poisCdfLeVal = document.getElementById("pois-cdf-le-val");
  const poisPmfSubstituted = document.getElementById("pois-pmf-substituted");
  const poisPmfMeaning = document.getElementById("pois-pmf-meaning");
  const poisHoverInfo = document.getElementById("pois-chart-hover-info");
  const poisTooltip = document.getElementById("pois-chart-tooltip");
  const poisWrapper = document.getElementById("pois-chart-wrapper");
  const poisSvg = document.getElementById("poisson-chart");

  function poissonPMF(lambda, k) {
    if (k < 0) return 0;
    return Math.exp(-lambda + k * Math.log(lambda) - logFactorial(k));
  }

  function renderDiscreteBarChart({ svgEl, wrapperEl, tooltipEl, hoverEl, values, probs, selectedX, mean, onSelect }) {
    const width = 720;
    const height = 400;
    const margin = { top: 28, right: 20, bottom: 48, left: 60 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    svgEl.replaceChildren();
    tooltipEl.hidden = true;

    const maxProb = Math.max(...probs, 0.05);
    const yMax = Math.min(1, maxProb * 1.15);

    for (let i = 0; i <= 5; i += 1) {
      const val = (yMax * i) / 5;
      const y = margin.top + plotH - (val / yMax) * plotH;
      svgEl.appendChild(createSvgEl("line", { x1: margin.left, y1: y, x2: width - margin.right, y2: y, stroke: "#cbd5e1", "stroke-opacity": 0.45, "stroke-width": 1 }));
      const label = createSvgEl("text", { x: margin.left - 8, y: y + 4, "text-anchor": "end", "font-size": 11, fill: "#64748b", "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace" });
      label.textContent = val.toFixed(2);
      svgEl.appendChild(label);
    }

    svgEl.appendChild(createSvgEl("line", { x1: margin.left, y1: margin.top, x2: margin.left, y2: margin.top + plotH, stroke: "#94a3b8", "stroke-width": 1.2 }));
    svgEl.appendChild(createSvgEl("line", { x1: margin.left, y1: margin.top + plotH, x2: width - margin.right, y2: margin.top + plotH, stroke: "#94a3b8", "stroke-width": 1.2 }));

    const count = values.length;
    const step = plotW / count;
    const barW = Math.max(2, step * 0.72);
    const xLabelEvery = count <= 20 ? 1 : Math.ceil(count / 15);
    const minVal = values[0];

    values.forEach((xVal, idx) => {
      const prob = probs[idx];
      const barH = (prob / yMax) * plotH;
      const x = margin.left + idx * step + (step - barW) / 2;
      const y = margin.top + plotH - barH;
      const isSelected = xVal === selectedX;

      const rect = createSvgEl("rect", {
        x,
        y,
        width: barW,
        height: Math.max(barH, 1),
        rx: barW > 6 ? 2 : 0,
        fill: isSelected ? "#2563eb" : "#93c5fd",
        class: "chart-bar",
      });

      const title = createSvgEl("title");
      title.textContent = `X = ${xVal}\nP(X=${xVal}) = ${prob.toFixed(6)}`;
      rect.appendChild(title);

      const moveTip = (event) => {
        tooltipEl.textContent = `X = ${xVal}\nP(X=${xVal}) = ${prob.toFixed(6)}`;
        tooltipEl.hidden = false;
        const rectBox = wrapperEl.getBoundingClientRect();
        const ox = event.clientX - rectBox.left + 12;
        const oy = event.clientY - rectBox.top - 12;
        const maxLeft = Math.max(8, rectBox.width - tooltipEl.offsetWidth - 8);
        tooltipEl.style.left = `${Math.min(Math.max(8, ox), maxLeft)}px`;
        tooltipEl.style.top = `${Math.max(8, oy - tooltipEl.offsetHeight)}px`;
      };

      rect.addEventListener("mouseenter", (e) => {
        hoverEl.textContent = `X = ${xVal}, P(X=${xVal}) = ${prob.toFixed(6)}`;
        moveTip(e);
      });
      rect.addEventListener("mousemove", moveTip);
      rect.addEventListener("mouseleave", () => {
        const selIdx = selectedX - minVal;
        const selProb = probs[selIdx] ?? 0;
        hoverEl.textContent = `X = ${selectedX}, P(X=${selectedX}) = ${selProb.toFixed(6)}`;
        tooltipEl.hidden = true;
      });
      rect.addEventListener("click", () => onSelect(xVal));
      svgEl.appendChild(rect);

      if (idx % xLabelEvery === 0 || idx === count - 1) {
        const xLabel = createSvgEl("text", {
          x: x + barW / 2,
          y: margin.top + plotH + 18,
          "text-anchor": "middle",
          "font-size": 11,
          fill: isSelected ? "#2563eb" : "#64748b",
          "font-weight": isSelected ? "700" : "400",
          "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
        });
        xLabel.textContent = xVal;
        svgEl.appendChild(xLabel);
      }
    });

    if (mean >= minVal && mean <= values[count - 1]) {
      const meanX = margin.left + (mean - minVal + 0.5) * step;
      svgEl.appendChild(createSvgEl("line", { x1: meanX, y1: margin.top, x2: meanX, y2: margin.top + plotH, stroke: "#dc2626", "stroke-width": 2, "stroke-dasharray": "6 4" }));
      const placeRight = mean <= (minVal + values[count - 1]) / 2;
      const meanLabel = createSvgEl("text", {
        x: placeRight ? meanX + 6 : meanX - 6,
        y: margin.top + 14,
        "text-anchor": placeRight ? "start" : "end",
        "font-size": 11,
        "font-weight": "700",
        fill: "#dc2626",
        "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
      });
      meanLabel.textContent = `Mean = ${formatStat(mean)}`;
      svgEl.appendChild(meanLabel);
    }

    const xTitle = createSvgEl("text", { x: margin.left + plotW / 2, y: height - 8, "text-anchor": "middle", "font-size": 12, fill: "#64748b", "font-weight": "600" });
    xTitle.textContent = "Value X";
    svgEl.appendChild(xTitle);

    const yTitle = createSvgEl("text", {
      x: 16,
      y: margin.top + plotH / 2,
      "text-anchor": "middle",
      "font-size": 12,
      fill: "#64748b",
      "font-weight": "600",
      transform: `rotate(-90 16 ${margin.top + plotH / 2})`,
    });
    yTitle.textContent = "Probability P(X)";
    svgEl.appendChild(yTitle);
  }

  function renderPoisson() {
    const { lambda, k } = poisState;
    poisDisplayLambda.textContent = lambda.toFixed(1);
    poisDisplayK.textContent = k;
    poisLambdaSlider.value = clamp(lambda, 0.1, 30);
    if (document.activeElement !== poisLambdaInput) poisLambdaInput.value = lambda;
    poisKSlider.value = clamp(k, 0, 30);
    if (document.activeElement !== poisKInput) poisKInput.value = k;
    setFieldError(poisLambdaInput, poisLambdaError, "");
    setFieldError(poisKInput, poisKError, "");

    const mean = lambda;
    const variance = lambda;
    const stdDev = Math.sqrt(lambda);
    const secondMoment = lambda + lambda * lambda;
    const skewness = 1 / stdDev;

    poisStatMean.textContent = formatStat(mean);
    poisStatVar.textContent = formatStat(variance);
    poisStatStd.textContent = formatStat(stdDev);
    poisStatMoment2.textContent = formatStat(secondMoment);
    poisStatSkew.textContent = formatStat(skewness);

    const pEq = poissonPMF(lambda, k);
    let pLe = 0;
    for (let i = 0; i <= k; i += 1) pLe += poissonPMF(lambda, i);
    pLe = Math.min(pLe, 1);
    const pGt = Math.max(0, 1 - pLe);

    poisSelectedKLabel.textContent = k;
    poisProbEq.textContent = pEq.toFixed(4);
    poisProbLe.textContent = pLe.toFixed(4);
    poisProbGt.textContent = pGt.toFixed(4);
    poisPmfKLabel.textContent = k;
    poisPmfResultVal.textContent = pEq.toFixed(6);
    poisCdfKLabel.textContent = k;
    poisCdfLeVal.textContent = pLe.toFixed(6);
    poisPmfSubstituted.textContent = `P(X = ${k}) = e^(-${lambda.toFixed(1)}) · (${lambda.toFixed(1)})^${k} / ${k}!`;
    poisPmfMeaning.textContent = `Probability of observing exactly ${k} event${k === 1 ? "" : "s"} in an interval when the average rate is ${lambda.toFixed(1)}.`;
    poisHoverInfo.textContent = `X = ${k}, P(X=${k}) = ${pEq.toFixed(6)}`;

    const maxK = Math.min(60, Math.max(15, Math.ceil(lambda + 4 * stdDev), k + 2));
    const values = [];
    const probs = [];
    for (let i = 0; i <= maxK; i += 1) {
      values.push(i);
      probs.push(poissonPMF(lambda, i));
    }

    renderDiscreteBarChart({
      svgEl: poisSvg,
      wrapperEl: poisWrapper,
      tooltipEl: poisTooltip,
      hoverEl: poisHoverInfo,
      values,
      probs,
      selectedX: k,
      mean,
      onSelect: (xVal) => {
        poisState.k = xVal;
        renderPoisson();
      },
    });
  }

  poisLambdaSlider.addEventListener("input", () => {
    poisState.lambda = Number(poisLambdaSlider.value);
    renderPoisson();
  });
  poisLambdaInput.addEventListener("input", () => {
    const v = parseFinite(poisLambdaInput);
    if (Number.isNaN(v) || v <= 0 || v > 50) {
      setFieldError(poisLambdaInput, poisLambdaError, "λ must be between 0.1 and 50.");
      return;
    }
    poisState.lambda = v;
    renderPoisson();
  });
  poisKSlider.addEventListener("input", () => {
    poisState.k = Number(poisKSlider.value);
    renderPoisson();
  });
  poisKInput.addEventListener("input", () => {
    const v = parseFinite(poisKInput);
    if (!Number.isInteger(v) || v < 0 || v > 100) {
      setFieldError(poisKInput, poisKError, "k must be an integer between 0 and 100.");
      return;
    }
    poisState.k = v;
    renderPoisson();
  });

  // --- Geometric Distribution ---
  const geomState = { p: 0.3, k: 3 };
  const geomDisplayP = document.getElementById("geom-display-p");
  const geomDisplayK = document.getElementById("geom-display-k");
  const geomPSlider = document.getElementById("geom-p");
  const geomPInput = document.getElementById("geom-p-num");
  const geomPError = document.getElementById("geom-p-error");
  const geomKSlider = document.getElementById("geom-k");
  const geomKInput = document.getElementById("geom-k-num");
  const geomKError = document.getElementById("geom-k-error");
  const geomSelectedKLabel = document.getElementById("geom-selected-k-label");
  const geomProbEq = document.getElementById("geom-prob-eq");
  const geomProbLe = document.getElementById("geom-prob-le");
  const geomProbGt = document.getElementById("geom-prob-gt");
  const geomStatMean = document.getElementById("geom-stat-mean");
  const geomStatVar = document.getElementById("geom-stat-var");
  const geomStatStd = document.getElementById("geom-stat-std");
  const geomStatMoment2 = document.getElementById("geom-stat-moment2");
  const geomStatSkew = document.getElementById("geom-stat-skew");
  const geomPmfKLabel = document.getElementById("geom-pmf-k-label");
  const geomPmfResultVal = document.getElementById("geom-pmf-result-val");
  const geomCdfKLabel = document.getElementById("geom-cdf-k-label");
  const geomCdfGtVal = document.getElementById("geom-cdf-gt-val");
  const geomPmfSubstituted = document.getElementById("geom-pmf-substituted");
  const geomPmfMeaning = document.getElementById("geom-pmf-meaning");
  const geomHoverInfo = document.getElementById("geom-chart-hover-info");
  const geomTooltip = document.getElementById("geom-chart-tooltip");
  const geomWrapper = document.getElementById("geom-chart-wrapper");
  const geomSvg = document.getElementById("geometric-chart");

  function geometricPMF(p, k) {
    if (k < 1) return 0;
    return Math.pow(1 - p, k - 1) * p;
  }

  function renderGeometric() {
    const { p, k } = geomState;
    geomDisplayP.textContent = p.toFixed(2);
    geomDisplayK.textContent = k;
    geomPSlider.value = p;
    if (document.activeElement !== geomPInput) geomPInput.value = p.toFixed(2);
    geomKSlider.value = clamp(k, 1, 30);
    if (document.activeElement !== geomKInput) geomKInput.value = k;
    setFieldError(geomPInput, geomPError, "");
    setFieldError(geomKInput, geomKError, "");

    const mean = 1 / p;
    const variance = (1 - p) / (p * p);
    const stdDev = Math.sqrt(variance);
    const secondMoment = variance + mean * mean;
    const skewness = p === 1 ? NaN : (2 - p) / Math.sqrt(1 - p);

    geomStatMean.textContent = formatStat(mean);
    geomStatVar.textContent = formatStat(variance);
    geomStatStd.textContent = formatStat(stdDev);
    geomStatMoment2.textContent = formatStat(secondMoment);
    geomStatSkew.textContent = formatStat(skewness);

    const pEq = geometricPMF(p, k);
    const pGt = Math.pow(1 - p, k);
    const pLe = 1 - pGt;

    geomSelectedKLabel.textContent = k;
    geomProbEq.textContent = pEq.toFixed(4);
    geomProbLe.textContent = pLe.toFixed(4);
    geomProbGt.textContent = pGt.toFixed(4);
    geomPmfKLabel.textContent = k;
    geomPmfResultVal.textContent = pEq.toFixed(6);
    geomCdfKLabel.textContent = k;
    geomCdfGtVal.textContent = pGt.toFixed(6);
    geomPmfSubstituted.textContent = `P(X = ${k}) = (${(1 - p).toFixed(2)})^${k - 1} · ${p.toFixed(2)}`;
    geomPmfMeaning.textContent = `Probability that the first success occurs on trial ${k} when each independent trial has success probability ${p.toFixed(2)}.`;
    geomHoverInfo.textContent = `X = ${k}, P(X=${k}) = ${pEq.toFixed(6)}`;

    const maxK = Math.min(50, Math.max(15, Math.ceil(mean + 3 * stdDev), k + 2));
    const values = [];
    const probs = [];
    for (let i = 1; i <= maxK; i += 1) {
      values.push(i);
      probs.push(geometricPMF(p, i));
    }

    renderDiscreteBarChart({
      svgEl: geomSvg,
      wrapperEl: geomWrapper,
      tooltipEl: geomTooltip,
      hoverEl: geomHoverInfo,
      values,
      probs,
      selectedX: k,
      mean,
      onSelect: (xVal) => {
        geomState.k = xVal;
        renderGeometric();
      },
    });
  }

  geomPSlider.addEventListener("input", () => {
    geomState.p = Number(geomPSlider.value);
    renderGeometric();
  });
  geomPInput.addEventListener("input", () => {
    const v = parseFinite(geomPInput);
    if (Number.isNaN(v) || v <= 0 || v > 1) {
      setFieldError(geomPInput, geomPError, "p must be in (0, 1].");
      return;
    }
    geomState.p = v;
    renderGeometric();
  });
  geomKSlider.addEventListener("input", () => {
    geomState.k = Number(geomKSlider.value);
    renderGeometric();
  });
  geomKInput.addEventListener("input", () => {
    const v = parseFinite(geomKInput);
    if (!Number.isInteger(v) || v < 1 || v > 100) {
      setFieldError(geomKInput, geomKError, "k must be an integer between 1 and 100.");
      return;
    }
    geomState.k = v;
    renderGeometric();
  });

  // --- Central Limit Theorem (Warehouse Processing Time) ---
  const cltMuInput = document.getElementById("clt-mu");
  const cltSigmaInput = document.getElementById("clt-sigma");
  const cltNInput = document.getElementById("clt-n");
  const cltXbarInput = document.getElementById("clt-xbar");
  const cltMuError = document.getElementById("clt-mu-error");
  const cltSigmaError = document.getElementById("clt-sigma-error");
  const cltNError = document.getElementById("clt-n-error");
  const cltXbarError = document.getElementById("clt-xbar-error");

  const cltMeanVal = document.getElementById("clt-mean-val");
  const cltSeVal = document.getElementById("clt-se-val");
  const cltZVal = document.getElementById("clt-z-val");
  const cltXbarLabelA = document.getElementById("clt-xbar-label-a");
  const cltXbarLabelB = document.getElementById("clt-xbar-label-b");
  const cltCdfVal = document.getElementById("clt-cdf-val");
  const cltGtVal = document.getElementById("clt-gt-val");
  const cltInterpretation = document.getElementById("clt-interpretation");
  const cltChartSvg = document.getElementById("clt-chart");

  function renderCLT() {
    const mu = parseFinite(cltMuInput);
    const sigma = parseFinite(cltSigmaInput);
    const n = parseFinite(cltNInput);
    const xBar = parseFinite(cltXbarInput);

    let valid = true;
    setFieldError(cltMuInput, cltMuError, Number.isNaN(mu) ? "Enter a valid population mean μ." : "");
    if (Number.isNaN(mu)) valid = false;

    if (Number.isNaN(sigma) || sigma <= 0) {
      setFieldError(cltSigmaInput, cltSigmaError, "σ must be greater than 0.");
      valid = false;
    } else {
      setFieldError(cltSigmaInput, cltSigmaError, "");
    }

    if (!Number.isInteger(n) || n < 1 || n > 500) {
      setFieldError(cltNInput, cltNError, "Sample size n must be an integer between 1 and 500.");
      valid = false;
    } else {
      setFieldError(cltNInput, cltNError, "");
    }

    setFieldError(cltXbarInput, cltXbarError, Number.isNaN(xBar) ? "Enter a valid target mean x̄." : "");
    if (Number.isNaN(xBar)) valid = false;

    if (!valid) return;

    const se = sigma / Math.sqrt(n);
    const z = (xBar - mu) / se;
    const pLe = normalCDF(xBar, mu, se);
    const pGt = 1.0 - pLe;

    cltMeanVal.textContent = `${mu.toFixed(2)} min`;
    cltSeVal.textContent = `${se.toFixed(4)} min`;
    cltZVal.textContent = z.toFixed(4);
    cltXbarLabelA.textContent = xBar.toFixed(2);
    cltXbarLabelB.textContent = xBar.toFixed(2);
    cltCdfVal.textContent = pLe.toFixed(4);
    cltGtVal.textContent = pGt.toFixed(4);

    const cltNote = n >= 30
      ? "Since n ≥ 30, the Normal approximation is reliable even if individual order times are skewed."
      : "Note: For n < 30, the Normal approximation is exact only if individual order times are already Normal.";
    cltInterpretation.textContent = `For batches of n = ${n} orders (μ = ${mu.toFixed(2)} min, σ = ${sigma.toFixed(2)} min), the batch mean X̄ has standard error SE = ${se.toFixed(4)} min. There is a ${(pLe * 100).toFixed(2)}% probability that the batch average is ≤ ${xBar.toFixed(2)} min, and a ${(pGt * 100).toFixed(2)}% probability it exceeds ${xBar.toFixed(2)} min. ${cltNote}`;

    renderCLTChart(mu, se, xBar);
  }

  function renderCLTChart(mu, se, xBar) {
    const width = 720;
    const height = 380;
    const margin = { top: 28, right: 24, bottom: 48, left: 64 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    cltChartSvg.replaceChildren();

    const xMin = Math.min(mu - 4 * se, xBar - se);
    const xMax = Math.max(mu + 4 * se, xBar + se);
    const yMax = normalPDF(mu, mu, se) * 1.15;

    const toSvgX = (x) => margin.left + ((x - xMin) / (xMax - xMin)) * plotW;
    const toSvgY = (y) => margin.top + plotH - (y / yMax) * plotH;

    for (let i = 0; i <= 4; i += 1) {
      const val = (yMax * i) / 4;
      const y = toSvgY(val);
      cltChartSvg.appendChild(createSvgEl("line", { x1: margin.left, y1: y, x2: width - margin.right, y2: y, stroke: "#cbd5e1", "stroke-opacity": 0.45, "stroke-width": 1 }));
      const label = createSvgEl("text", { x: margin.left - 8, y: y + 4, "text-anchor": "end", "font-size": 11, fill: "#64748b", "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace" });
      label.textContent = val.toFixed(2);
      cltChartSvg.appendChild(label);
    }

    function buildArea(start, end) {
      const steps = 80;
      const pts = [`M ${toSvgX(start)} ${toSvgY(0)}`];
      for (let i = 0; i <= steps; i += 1) {
        const xv = start + ((end - start) * i) / steps;
        pts.push(`L ${toSvgX(xv)} ${toSvgY(normalPDF(xv, mu, se))}`);
      }
      pts.push(`L ${toSvgX(end)} ${toSvgY(0)} Z`);
      return pts.join(" ");
    }

    const clampedX = clamp(xBar, xMin, xMax);
    if (clampedX > xMin) {
      cltChartSvg.appendChild(createSvgEl("path", { d: buildArea(xMin, clampedX), fill: "rgba(52, 211, 153, 0.45)" }));
    }
    if (xMax > clampedX) {
      cltChartSvg.appendChild(createSvgEl("path", { d: buildArea(clampedX, xMax), fill: "rgba(251, 146, 60, 0.45)" }));
    }

    const curvePts = [];
    for (let i = 0; i <= 200; i += 1) {
      const xv = xMin + ((xMax - xMin) * i) / 200;
      curvePts.push(`${i === 0 ? "M" : "L"} ${toSvgX(xv)} ${toSvgY(normalPDF(xv, mu, se))}`);
    }
    cltChartSvg.appendChild(createSvgEl("path", { d: curvePts.join(" "), fill: "none", stroke: "#3b82f6", "stroke-width": 2.2 }));

    cltChartSvg.appendChild(createSvgEl("line", { x1: margin.left, y1: margin.top, x2: margin.left, y2: margin.top + plotH, stroke: "#94a3b8", "stroke-width": 1.2 }));
    cltChartSvg.appendChild(createSvgEl("line", { x1: margin.left, y1: margin.top + plotH, x2: width - margin.right, y2: margin.top + plotH, stroke: "#94a3b8", "stroke-width": 1.2 }));

    for (let i = 0; i <= 6; i += 1) {
      const xv = xMin + ((xMax - xMin) * i) / 6;
      const lbl = createSvgEl("text", { x: toSvgX(xv), y: margin.top + plotH + 18, "text-anchor": "middle", "font-size": 11, fill: "#64748b", "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace" });
      lbl.textContent = xv.toFixed(2);
      cltChartSvg.appendChild(lbl);
    }

    [
      { val: mu, color: "#64748b", label: `μ=${mu.toFixed(2)}` },
      { val: xBar, color: "#ea580c", label: `x̄=${xBar.toFixed(2)}` },
    ].forEach((ref, idx) => {
      const sx = toSvgX(ref.val);
      cltChartSvg.appendChild(createSvgEl("line", { x1: sx, y1: margin.top, x2: sx, y2: margin.top + plotH, stroke: ref.color, "stroke-width": 1.8, "stroke-dasharray": "5 4" }));
      const t = createSvgEl("text", { x: sx + 4, y: margin.top + 14 + idx * 14, "font-size": 10.5, "font-weight": "700", fill: ref.color, "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace" });
      t.textContent = ref.label;
      cltChartSvg.appendChild(t);
    });

    const xTitle = createSvgEl("text", { x: margin.left + plotW / 2, y: height - 8, "text-anchor": "middle", "font-size": 12, fill: "#64748b", "font-weight": "600" });
    xTitle.textContent = "Sample Mean X̄ (min)";
    cltChartSvg.appendChild(xTitle);

    const yTitle = createSvgEl("text", { x: 16, y: margin.top + plotH / 2, "text-anchor": "middle", "font-size": 12, fill: "#64748b", "font-weight": "600", transform: `rotate(-90 16 ${margin.top + plotH / 2})` });
    yTitle.textContent = "Sampling Density f(x̄) (min⁻¹)";
    cltChartSvg.appendChild(yTitle);
  }

  [cltMuInput, cltSigmaInput, cltNInput, cltXbarInput].forEach((el) => {
    el.addEventListener("input", renderCLT);
  });

  // --- Dark Mode Toggle ---
  const themeToggleBtn = document.getElementById("theme-toggle");
  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      themeToggleBtn.textContent = "Light Mode";
    } else {
      document.documentElement.removeAttribute("data-theme");
      themeToggleBtn.textContent = "Dark Mode";
    }
  }
  const savedTheme = localStorage.getItem("prob-dist-theme") || "light";
  applyTheme(savedTheme);
  themeToggleBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem("prob-dist-theme", next);
    applyTheme(next);
  });

  // --- Initialize ---
  const initialRoute = window.location.hash.replace("#", "") || "home";
  setRoute(initialRoute);
  renderBinomial();
  renderPoisson();
  renderGeometric();
  renderNormal();
  renderExponential();
  renderCLT();
})();
