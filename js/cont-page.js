// Builds one continuous distribution page (inputs, result cards, density chart)
// from a config. See js/cont-pages.js for the three configs.
const ContPage = (function () {
  const COLORS = { ok: "var(--grid)", hot: "var(--red)" };

  // Curve, shaded regions, optional histogram and labelled reference lines.
  function drawChart(box, { pdf, range, regions, marks, bars, xLabel }) {
    const W = Math.max(300, box.clientWidth || 1100);
    const H = W < 500 ? 240 : 340;
    const m = { top: 40, right: 12, bottom: 46, left: 52 };
    const [lo, hi] = range;
    const points = Array.from({ length: 241 }, (_, i) => lo + ((hi - lo) * i) / 240);
    const peak = Math.max(...points.map(pdf), ...(bars || []).map((b) => b.density)) * 1.08;
    const x = (v) => m.left + ((v - lo) / (hi - lo)) * (W - m.left - m.right);
    const y = (v) => H - m.bottom - (v / peak) * (H - m.top - m.bottom);
    const line = (pts) => pts.map((v) => `${x(v).toFixed(1)},${y(pdf(v)).toFixed(1)}`).join(" ");
    const digits = hi - lo < 1 ? 2 : 1;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Density curve" font-size="12">`;

    for (let i = 0; i <= 4; i++) {
      const v = (peak * i) / 4;
      svg += `<line x1="${m.left}" x2="${W - m.right}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/>
        <text x="${m.left - 8}" y="${y(v) + 4}" text-anchor="end" fill="var(--muted)">${v.toFixed(peak < 1 ? 3 : 1)}</text>`;
    }
    for (const b of bars || []) {
      svg += `<rect x="${x(b.from)}" y="${y(b.density)}" width="${x(b.to) - x(b.from) - 1}" height="${y(0) - y(b.density)}" fill="var(--ink)" opacity="0.75"/>`;
    }
    for (const r of regions || []) {
      const a = Math.max(lo, r.from), b = Math.min(hi, r.to);
      if (b <= a) continue;
      const inside = [a, ...points.filter((v) => v > a && v < b), b];
      svg += `<polygon points="${x(a)},${y(0)} ${line(inside)} ${x(b)},${y(0)}" fill="${COLORS[r.kind]}"/>`;
    }
    svg += `<polyline points="${line(points)}" fill="none" stroke="${bars ? "var(--red)" : "var(--ink)"}" stroke-width="2.5"/>`;
    svg += `<line x1="${m.left}" x2="${W - m.right}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)" stroke-width="1.5"/>`;
    for (let i = 0; i <= 6; i++) {
      const v = lo + ((hi - lo) * i) / 6;
      svg += `<text x="${x(v)}" y="${H - 26}" text-anchor="${i === 6 ? "end" : "middle"}" fill="var(--muted)">${v.toFixed(digits)}</text>`;
    }
    marks.filter((k) => k.at >= lo && k.at <= hi).forEach(function (k, i) {
      svg += `<line x1="${x(k.at)}" x2="${x(k.at)}" y1="${m.top - 8}" y2="${y(0)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text x="${x(k.at)}" y="${i % 2 ? 12 : 26}" text-anchor="middle" fill="var(--ink)">${k.label}</text>`;
    });
    svg += `<text x="${(W + m.left) / 2}" y="${H - 6}" text-anchor="middle" fill="var(--ink)">${xLabel}</text></svg>`;
    box.innerHTML = svg;
  }

  function mount(cfg) {
    const page = document.getElementById("page-" + cfg.id);
    const field = (f) => `
      <div class="field">
        <label for="${cfg.id}-${f.key}">${f.label}, <var>${f.sym}</var></label>
        <input type="number" id="${cfg.id}-${f.key}" step="${f.step}" value="${f.value}" inputmode="decimal">
        <p class="hint">${f.hint}</p>
      </div>`;
    page.innerHTML = `
      <div class="title-row">
        <p class="meta">Unit / ${cfg.unit} &nbsp;/// ${cfg.kind}</p>
        <h1>${cfg.title}</h1>
        <p class="selected" aria-live="polite"></p>
        <p class="subline formula">${cfg.formula}</p>
        <p class="subline">${cfg.problem}</p>
      </div>
      <div class="grid top">
        <form class="panel inputs" novalidate>
          <h2>Parameters</h2>
          ${cfg.params.map(field).join("")}
          <p class="error" role="alert" hidden></p>
        </form>
        <div class="stats" aria-label="Results"></div>
      </div>
      <div class="panel chart-panel cont-chart">
        <div class="panel-head"><h2>${cfg.chartTitle}</h2><p class="legend"><span class="swatch"></span><span>${cfg.legend}</span></p></div>
        <div class="chart"></div>
        <p class="reading"></p>
      </div>`;
    const q = (sel) => page.querySelector(sel);
    const input = (key) => q(`#${cfg.id}-${key}`);

    // First problem found, as { key, message }; null when every input is valid.
    function problem(p) {
      for (const f of cfg.params) {
        if (input(f.key).value.trim() === "" || !Number.isFinite(p[f.key]) || !f.valid(p[f.key], p)) {
          return { key: f.key, message: f.error };
        }
      }
      return null;
    }

    function calculate() {
      const p = {};
      cfg.params.forEach((f) => { p[f.key] = Number(input(f.key).value); });
      const bad = problem(p);
      cfg.params.forEach((f) => input(f.key).removeAttribute("aria-invalid"));
      page.classList.toggle("stale", Boolean(bad));
      q(".error").hidden = !bad;
      if (bad) {
        input(bad.key).setAttribute("aria-invalid", "true");
        q(".error").textContent = bad.message;
        return;
      }
      const r = cfg.compute(p);
      q(".selected").innerHTML = r.selected;
      q(".reading").textContent = r.reading;
      q(".stats").innerHTML = r.cards.map(([label, formula, value, note]) => `
        <div class="stat">
          <span class="stat-label">${label}</span>
          <span class="stat-formula">${formula}</span>
          <span class="stat-value num">${value}</span>
          <span class="stat-note">${note || ""}</span>
        </div>`).join("");
      drawChart(q(".chart"), r.chart);
    }

    page.addEventListener("input", calculate);
    page.addEventListener("submit", (e) => e.preventDefault());
    calculate();
  }

  return { mount };
})();
