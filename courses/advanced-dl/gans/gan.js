/* gan.js — interactive figures for the GAN notes (Part VII). Uses FIG, C, svg, fmt from lib.js. */
(() => {
  /* §132 sampling from three generators in the two-pixel world */
  FIG.sampler = el => {
    const names = ["□□", "□■", "■□", "■■"], pdata = [0.2, 0.4, 0.4, 0];
    const models = { A: [0, 1, 0, 0], B: [.25, .25, .25, .25], C: [.2, .4, .4, 0] };
    const label = { A: "A: always □■", B: "B: all equal", C: "C: copies data" };
    el.innerHTML = `<div class="ctrl"><span>model</span>${Object.keys(models).map(k => `<button type="button" data-m="${k}">${label[k]}</button>`).join("")}</div>
      <div class="ctrl"><button type="button" data-n="1">draw 1</button><button type="button" data-n="10">draw 10</button><button type="button" data-n="100">draw 100</button><button type="button" data-n="0">reset</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const viz = el.querySelector(".viz"), ro = el.querySelector(".readout");
    let m = "A", counts = [0, 0, 0, 0], recent = [];
    const pix = (k, x, y, s) => { const b = names[k]; return [0, 1].map(i => `<rect x="${x + i * s}" y="${y}" width="${s}" height="${s}" fill="${b[i] === "■" ? C.ink : "#fff"}" stroke="${C.ink2}" stroke-width="1"/>`).join(""); };
    function draw1() { let u = Math.random(), k = 0; while (k < 3 && u >= models[m][k]) { u -= models[m][k]; k++; } counts[k]++; recent.unshift(k); recent = recent.slice(0, 24); }
    function render() {
      const n = counts.reduce((a, b) => a + b, 0), W = 340, H = 230, bw = 50, gap = 30, x0 = 30, base = 170, sc = 140;
      let s = `<rect width="${W}" height="${H}" fill="${C.soft}" rx="8"/>`;
      for (let k = 0; k < 4; k++) {
        const x = x0 + k * (bw + gap), f = n ? counts[k] / n : 0;
        s += `<rect x="${x}" y="${base - f * sc}" width="${bw}" height="${f * sc}" fill="${k === 3 ? C.k : C.q}" opacity=".85"/>`;
        s += `<rect x="${x - 3}" y="${base - pdata[k] * sc}" width="${bw + 6}" height="${pdata[k] * sc}" fill="none" stroke="${C.ink}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
        s += pix(k, x + 7, base + 10, 18) + `<text x="${x + bw / 2}" y="${base + 48}" text-anchor="middle" style="font-size:11px;fill:${C.ink2}">${n ? fmt(f, 2) : "–"}</text>`;
      }
      s += `<text x="${W - 10}" y="18" text-anchor="end" style="font-size:11px;fill:${C.ink2}">dashed = <tspan font-style="italic">p</tspan><tspan dy="3" style="font-size:0.75em">data</tspan><tspan dy="-3"> · bars = share of samples</tspan></text>`;
      viz.innerHTML = svg(W, H, s);
      const real = n ? (n - counts[3]) / n : 0, kinds = [0, 1, 2].filter(k => counts[k] > 0).length;
      let strip = recent.map((k, i) => `<svg viewBox="0 0 26 13" width="26" style="margin:1px;display:inline-block;vertical-align:middle">${pix(k, 0, 0, 13)}</svg>`).join("");
      ro.innerHTML = `<b>${label[m]}</b><br>samples drawn: <b>${n}</b><br>possible real images: <b>${n ? fmt(100 * real, 1) + "%" : "–"}</b><br>kinds of real image seen: <b>${kinds} of 3</b><br><span style="color:var(--muted)">latest samples, newest first:</span><br><div style="max-width:230px">${strip || "–"}</div>`;
      el.querySelectorAll("button[data-m]").forEach(b => b.classList.toggle("on", b.dataset.m === m));
    }
    el.querySelectorAll("button[data-m]").forEach(b => b.onclick = () => { m = b.dataset.m; counts = [0, 0, 0, 0]; recent = []; render(); });
    el.querySelectorAll("button[data-n]").forEach(b => b.onclick = () => { const k = +b.dataset.n; if (!k) { counts = [0, 0, 0, 0]; recent = []; } for (let i = 0; i < k; i++) draw1(); render(); });
    render();
  };
  /* §133 the ruler: one uniform number u picks one image */
  FIG.ruler = el => {
    const names = ["□□", "□■", "■□", "■■"], p = [0.2, 0.4, 0.4, 0], cols = [C.q, C.v, C.k, C.dec];
    const cuts = [0]; p.forEach(v => cuts.push(cuts[cuts.length - 1] + v));
    el.innerHTML = `<div class="ctrl"><button type="button" data-n="1">draw 1</button><button type="button" data-n="10">draw 10</button><button type="button" data-n="1000">draw 1000</button><button type="button" data-n="0">reset</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const viz = el.querySelector(".viz"), ro = el.querySelector(".readout");
    let counts = [0, 0, 0, 0], last = null;
    const pick = u => { let k = 0; while (k < 3 && u >= cuts[k + 1]) k++; return k; };
    function render() {
      const W = 380, H = 130, x0 = 20, L = 340, y = 50;
      let s = `<rect width="${W}" height="${H}" fill="${C.soft}" rx="8"/>`;
      for (let k = 0; k < 4; k++) if (p[k] > 0) {
        s += `<rect x="${x0 + cuts[k] * L}" y="${y}" width="${p[k] * L}" height="26" fill="${cols[k]}" opacity=".28" stroke="${cols[k]}"/>`;
        s += `<text x="${x0 + (cuts[k] + p[k] / 2) * L}" y="${y + 18}" text-anchor="middle" style="font-size:14px">${names[k]}</text>`;
      }
      [0, .2, .6, 1].forEach(c => s += `<text x="${x0 + c * L}" y="${y + 44}" text-anchor="middle" style="font-size:11px;fill:${C.ink2}">${c}</text>`);
      s += `<text x="${x0 + L}" y="${y + 60}" text-anchor="end" style="font-size:10.5px;fill:${C.mut}">■■ has a piece of length 0</text>`;
      if (last !== null) { const x = x0 + last * L; s += `<path d="M${x},${y - 2} l-7,-14 h14 z" fill="${C.ink}"/><text x="${x}" y="${y - 22}" text-anchor="middle" style="font-size:12px;font-weight:700">u = ${fmt(last, 3)}</text>`; }
      viz.innerHTML = svg(W, H, s);
      const n = counts.reduce((a, b) => a + b, 0);
      ro.innerHTML = (last !== null ? `last draw: u = <b>${fmt(last, 3)}</b> → <b>${names[pick(last)]}</b><br>` : "press draw<br>") +
        `draws: <b>${n}</b><br>` + names.map((nm, k) => `${nm}: ${counts[k]} (${n ? fmt(100 * counts[k] / n, 1) : "–"}%, piece ${p[k]})`).join("<br>");
    }
    el.querySelectorAll("button[data-n]").forEach(b => b.onclick = () => { const k = +b.dataset.n; if (!k) { counts = [0, 0, 0, 0]; last = null; } for (let i = 0; i < k; i++) { last = Math.random(); counts[pick(last)]++; } render(); });
    render();
  };
  /* §134 Gaussian curve explorer + Box–Muller sample histogram */
  FIG.gauss = el => {
    el.innerHTML = `<div class="ctrl"><label>μ <input type="range" class="mu" min="-3" max="3" step="0.1" value="0"><output></output></label>
      <label>σ <input type="range" class="sd" min="0.2" max="2.5" step="0.05" value="1"><output></output></label></div>
      <div class="ctrl"><span>samples of 𝒩(0, 1)</span><button type="button" data-n="1">draw 1</button><button type="button" data-n="100">draw 100</button><button type="button" data-n="5000">draw 5000</button><button type="button" data-n="0">reset</button></div>
      <div class="panel"><div class="viz1"></div><div class="viz2"></div><div class="readout"></div></div>`;
    const mu = el.querySelector(".mu"), sd = el.querySelector(".sd"), v1 = el.querySelector(".viz1"), v2 = el.querySelector(".viz2"), ro = el.querySelector(".readout");
    const pdf = (z, m, s) => Math.exp(-((z - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
    const W = 300, H = 190, xl = -5, xr = 5, base = 160, X = z => 15 + (z - xl) / (xr - xl) * (W - 30);
    const bins = 40, bw = (xr - xl) / bins; let hist = new Array(bins).fill(0), n = 0, out = 0, last = null;
    function axis(ymax) {
      let s = `<rect width="${W}" height="${H}" fill="${C.soft}" rx="8"/><line x1="15" x2="${W - 15}" y1="${base}" y2="${base}" stroke="${C.ink2}"/>`;
      for (let t = -4; t <= 4; t += 2) s += `<text x="${X(t)}" y="${base + 16}" text-anchor="middle" style="font-size:11px;fill:${C.ink2}">${String(t).replace("-", "−")}</text>`;
      return s;
    }
    function curve(m, s, ymax, col) {
      let d = ""; for (let i = 0; i <= 200; i++) { const z = xl + i * (xr - xl) / 200; d += (i ? "L" : "M") + X(z).toFixed(1) + "," + (base - pdf(z, m, s) / ymax * 130).toFixed(1); }
      return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2"/>`;
    }
    function render() {
      const m = +mu.value, s = +sd.value, ymax = Math.max(0.45, pdf(m, m, s));
      mu.nextElementSibling.textContent = fmt(m, 1); sd.nextElementSibling.textContent = fmt(s, 2);
      let a = axis(ymax);
      let band = ""; for (let i = 0; i <= 60; i++) { const z = m - s + 2 * s * i / 60; band += (i ? "L" : "M") + X(z).toFixed(1) + "," + (base - pdf(z, m, s) / ymax * 130).toFixed(1); }
      a += `<path d="${band}L${X(m + s)},${base}L${X(m - s)},${base}Z" fill="${C.q}" opacity=".22"/>` + curve(m, s, ymax, C.q);
      a += `<text x="${W - 12}" y="18" text-anchor="end" style="font-size:11px;fill:${C.ink2}">peak = ${fmt(pdf(m, m, s), 4)}</text>`;
      v1.innerHTML = svg(W, H, a);
      let b = axis(0.45);
      if (n) for (let i = 0; i < bins; i++) { const h = hist[i] / (n * bw) / 0.45 * 130; b += `<rect x="${X(xl + i * bw)}" y="${base - h}" width="${(W - 30) / bins - 1}" height="${h}" fill="${C.k}" opacity=".7"/>`; }
      b += curve(0, 1, 0.45, C.ink);
      if (last !== null) b += `<path d="M${X(last)},${base + 2} l-5,10 h10 z" fill="${C.ink}"/>`;
      b += `<text x="${W - 12}" y="18" text-anchor="end" style="font-size:11px;fill:${C.ink2}">bars: samples · line: 𝒩(0, 1)</text>`;
      v2.innerHTML = svg(W, H, b);
      let in1 = 0, in2 = 0; for (let i = 0; i < bins; i++) { const c = xl + (i + .5) * bw; if (Math.abs(c) < 1) in1 += hist[i]; if (Math.abs(c) < 2) in2 += hist[i]; }
      ro.innerHTML = `<b>curve</b>: 𝒩(${fmt(m, 1)}, ${fmt(s * s, 3)})<br>area in μ ± σ: <b>0.6827</b> (always)<br><br><b>samples</b>: ${n}` +
        (last !== null ? `<br>last z = <b>${fmt(last, 3)}</b>` : "") +
        (n ? `<br>inside ±1: ${fmt(in1 / n, 3)} (exact 0.683)<br>inside ±2: ${fmt(in2 / n, 3)} (exact 0.954)` : "");
    }
    const bm = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    el.querySelectorAll("button[data-n]").forEach(btn => btn.onclick = () => { const k = +btn.dataset.n; if (!k) { hist.fill(0); n = 0; last = null; } for (let i = 0; i < k; i++) { const z = bm(); last = z; n++; const j = Math.floor((z - xl) / bw); if (j >= 0 && j < bins) hist[j]++; } render(); });
    mu.oninput = sd.oninput = render; render();
  };
  /* §135 a generator warps noise into data */
  FIG.warp = el => {
    el.innerHTML = `<div class="ctrl"><span>generator</span><button type="button" data-g="ss">shift and scale</button><button type="button" data-g="relu">ReLU ramp</button></div>
      <div class="ctrl ss"><label>μ <input type="range" class="mu" min="0" max="8" step="0.1" value="4"><output></output></label><label>σ <input type="range" class="sd" min="0.2" max="3" step="0.05" value="2.06"><output></output></label></div>
      <div class="ctrl rl"><label>steepness k <input type="range" class="k" min="0.5" max="20" step="0.5" value="5"><output></output></label></div>
      <div class="panel"><div class="viz1"></div><div class="viz2"></div><div class="readout"></div></div>`;
    const q = c => el.querySelector(c), mu = q(".mu"), sd = q(".sd"), kk = q(".k");
    const relu = a => Math.max(0, a);
    let g = "relu";
    const G = z => g === "ss" ? +mu.value + +sd.value * z : 2 + 0.5 * z + 2 * (relu(+kk.value * z + 1) - relu(+kk.value * z - 1));
    const npdf = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
    const pdata = x => 0.5 * npdf(x, 2, 0.5) + 0.5 * npdf(x, 6, 0.5);
    const bm = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    const Z = Array.from({ length: 20000 }, bm);
    function render() {
      q(".ss").style.display = g === "ss" ? "" : "none"; q(".rl").style.display = g === "relu" ? "" : "none";
      mu.nextElementSibling.textContent = fmt(+mu.value, 1); sd.nextElementSibling.textContent = fmt(+sd.value, 2); kk.nextElementSibling.textContent = fmt(+kk.value, 1);
      el.querySelectorAll("button[data-g]").forEach(b => b.classList.toggle("on", b.dataset.g === g));
      const W = 260, H = 230, x0 = 34, y0 = 200, xmin = -1, xmax = 9;
      const PX = z => x0 + (z + 3) / 6 * (W - x0 - 10), PY = x => y0 - (x - xmin) / (xmax - xmin) * (y0 - 12);
      let a = `<rect width="${W}" height="${H}" fill="${C.soft}" rx="8"/>`;
      a += `<rect x="${x0}" y="${PY(5)}" width="${W - x0 - 10}" height="${PY(3) - PY(5)}" fill="${C.k}" opacity=".12"/><text x="${W - 14}" y="${PY(4) + 4}" text-anchor="end" style="font-size:10px;fill:${C.k}">gap 3–5</text>`;
      [0, 2, 4, 6, 8].forEach(t => a += `<text x="${x0 - 6}" y="${PY(t) + 4}" text-anchor="end" style="font-size:10.5px;fill:${C.ink2}">${t}</text>`);
      [-2, 0, 2].forEach(t => a += `<text x="${PX(t)}" y="${y0 + 15}" text-anchor="middle" style="font-size:10.5px;fill:${C.ink2}">${String(t).replace("-", "−")}</text>`);
      let d = ""; for (let i = 0; i <= 300; i++) { const z = -3 + 6 * i / 300; d += (i ? "L" : "M") + PX(z).toFixed(1) + "," + Math.max(4, Math.min(y0, PY(G(z)))).toFixed(1); }
      a += `<path d="${d}" fill="none" stroke="${C.dec}" stroke-width="2.2"/><text x="${PX(0)}" y="${H - 2}" text-anchor="middle" style="font-size:11px;fill:${C.ink2}">noise z</text><text x="12" y="16" style="font-size:11px;fill:${C.ink2}">x = G(z)</text>`;
      q(".viz1").innerHTML = svg(W, H, a);
      const bins = 50, bw = (xmax - xmin) / bins, h = new Array(bins).fill(0); let ingap = 0;
      Z.forEach(z => { const x = G(z), j = Math.floor((x - xmin) / bw); if (j >= 0 && j < bins) h[j]++; if (x > 3 && x < 5) ingap++; });
      const W2 = 300, ymax = 1.8, X = x => 12 + (x - xmin) / (xmax - xmin) * (W2 - 24), Y = v => y0 - Math.min(v, ymax) / ymax * (y0 - 20);
      let b = `<rect width="${W2}" height="${H}" fill="${C.soft}" rx="8"/><rect x="${X(3)}" y="14" width="${X(5) - X(3)}" height="${y0 - 14}" fill="${C.k}" opacity=".12"/>`;
      h.forEach((c, i) => { const v = c / (Z.length * bw); b += `<rect x="${X(xmin + i * bw)}" y="${Y(v)}" width="${(W2 - 24) / bins - 0.8}" height="${y0 - Y(v)}" fill="${C.dec}" opacity=".55"/>`; });
      let pd = ""; for (let i = 0; i <= 200; i++) { const x = xmin + (xmax - xmin) * i / 200; pd += (i ? "L" : "M") + X(x).toFixed(1) + "," + Y(pdata(x)).toFixed(1); }
      b += `<path d="${pd}" fill="none" stroke="${C.ink}" stroke-width="1.8"/>`;
      [0, 2, 4, 6, 8].forEach(t => b += `<text x="${X(t)}" y="${y0 + 15}" text-anchor="middle" style="font-size:10.5px;fill:${C.ink2}">${t}</text>`);
      b += `<text x="${W2 - 10}" y="${H - 2}" text-anchor="end" style="font-size:11px;fill:${C.ink2}">bars: x = G(z) · line: <tspan font-style="italic">p</tspan><tspan dy="3" style="font-size:0.75em">data</tspan><tspan dy="-3"></tspan></text>`;
      q(".viz2").innerHTML = svg(W2, H, b);
      q(".readout").innerHTML = `<b>${g === "ss" ? "x = μ + σz" : "x = 2 + 0.5z + 2[ReLU(kz+1) − ReLU(kz−1)]"}</b><br>samples: ${Z.length}<br>share in the gap 3–5: <b>${fmt(ingap / Z.length, 3)}</b><br>data's share: <b>0.023</b><br><span style="color:var(--muted)">${g === "ss" ? "A bell stays one bell, whatever μ and σ." : "Steeper ramp → fewer samples in the gap."}</span>`;
    }
    el.querySelectorAll("button[data-g]").forEach(b => b.onclick = () => { g = b.dataset.g; render(); });
    mu.oninput = sd.oninput = kk.oninput = render; render();
  };
  /* §136 likelihood as a score */
  FIG.ll = el => {
    const xs = [1.5, 2, 2.5, 5.5, 6, 6.5];
    el.innerHTML = `<div class="ctrl"><label>μ <input type="range" class="mu" min="0" max="8" step="0.05" value="6"><output></output></label><label>σ <input type="range" class="sd" min="0.3" max="4" step="0.01" value="0.5"><output></output></label></div>
      <div class="ctrl"><span>load</span><button type="button" data-p="6,0.5">A</button><button type="button" data-p="4,0.5">B</button><button type="button" data-p="4,2.0412">C (best)</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const mu = el.querySelector(".mu"), sd = el.querySelector(".sd");
    const npdf = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
    function render() {
      const m = +mu.value, s = +sd.value; mu.nextElementSibling.textContent = fmt(m, 2); sd.nextElementSibling.textContent = fmt(s, 2);
      const W = 380, H = 220, base = 185, X = x => 20 + (x + 0.5) / 9 * (W - 40), ymax = Math.max(0.5, npdf(m, m, s) * 1.05), Y = v => base - v / ymax * 160;
      let g = `<rect width="${W}" height="${H}" fill="${C.soft}" rx="8"/><line x1="15" x2="${W - 15}" y1="${base}" y2="${base}" stroke="${C.ink2}"/>`;
      let d = ""; for (let i = 0; i <= 300; i++) { const x = -0.5 + 9 * i / 300; d += (i ? "L" : "M") + X(x).toFixed(1) + "," + Y(npdf(x, m, s)).toFixed(1); }
      g += `<path d="${d}" fill="none" stroke="${C.q}" stroke-width="2"/>`;
      let tot = 0, rows = "";
      xs.forEach(x => { const p = npdf(x, m, s), lp = Math.log(p); tot += lp;
        g += `<line x1="${X(x)}" x2="${X(x)}" y1="${base}" y2="${Y(p)}" stroke="${C.k}" stroke-width="2"/><circle cx="${X(x)}" cy="${base}" r="4" fill="${C.k}"/>`;
        rows += `x = ${x}: p = ${fmt(p, 4)}, ln p = ${fmt(lp, 2)}<br>`; });
      [0, 2, 4, 6, 8].forEach(t => g += `<text x="${X(t)}" y="${base + 16}" text-anchor="middle" style="font-size:10.5px;fill:${C.ink2}">${t}</text>`);
      el.querySelector(".viz").innerHTML = svg(W, H, g);
      el.querySelector(".readout").innerHTML = `<b><i>p</i><sub>g</sub> = 𝒩(${fmt(m, 2)}, ${fmt(s, 2)}²)</b><br>${rows}<b>LL = ${fmt(tot / xs.length, 4)}</b><br><span style="color:var(--muted)">best bell: μ = 4, σ = 2.0412, LL = −2.1325</span>`;
    }
    el.querySelectorAll("button[data-p]").forEach(b => b.onclick = () => { const [a, c] = b.dataset.p.split(","); mu.value = a; sd.value = c; render(); });
    mu.oninput = sd.oninput = render; render();
  };
  /* §137 a tiny duel: G = mu + 0.5 z, D = sigmoid(w0 + w1 t + w2 t^2), t = (x - 4) / 2 */
  FIG.duel = el => {
    el.innerHTML = `<div class="ctrl"><button type="button" class="td">Train D</button><button type="button" class="gs">G step</button><button type="button" class="both">5 rounds</button><button type="button" class="rs">reset</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const sg = a => 1 / (1 + Math.exp(-a));
    const bm = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    const real = Array.from({ length: 400 }, () => (Math.random() < .5 ? 2 : 6) + 0.5 * bm());
    const Z = Array.from({ length: 400 }, bm);
    let mu, w, log;
    const Dx = x => { const t = (x - 4) / 2; return sg(w[0] + w[1] * t + w[2] * t * t); };
    function reset() { mu = 7.5; w = [0, -1, 0]; log = "start: G centered at 7.5, D untrained"; }
    function trainD() {
      const fakes = Z.map(z => mu + 0.5 * z);
      for (let it = 0; it < 300; it++) {
        const g = [0, 0, 0];
        const acc = (x, y) => { const t = (x - 4) / 2, e = Dx(x) - y; g[0] += e; g[1] += e * t; g[2] += e * t * t; };
        real.forEach(x => acc(x, 1)); fakes.forEach(x => acc(x, 0));
        const n = real.length + fakes.length; for (let k = 0; k < 3; k++) w[k] -= 1.5 * g[k] / n;
      }
      log = "D retrained on the current real and fake samples";
    }
    function gStep() {           // move mu in the direction that raises the average log D(fake)
      let gr = 0; Z.forEach(z => { const x = mu + 0.5 * z, t = (x - 4) / 2, d = Dx(x); gr += (1 - d) * (w[1] + 2 * w[2] * t) / 2; });
      gr /= Z.length; const step = Math.max(-0.3, Math.min(0.3, 0.5 * gr)); mu += step;
      log = `G moved μ by ${fmt(step, 3)} (uphill on D)`;
    }
    function render() {
      const W = 420, H = 230, base = 180, X = x => 20 + (x + 1) / 11 * (W - 40), Y = v => base - v * 150;
      let s = `<rect width="${W}" height="${H}" fill="${C.soft}" rx="8"/><line x1="15" x2="${W - 15}" y1="${base}" y2="${base}" stroke="${C.ink2}"/>`;
      s += `<line x1="15" x2="${W - 15}" y1="${Y(.5)}" y2="${Y(.5)}" stroke="${C.line}" stroke-dasharray="3 3"/><text x="${W - 18}" y="${Y(.5) - 4}" text-anchor="end" style="font-size:10px;fill:${C.mut}">D = 0.5</text>`;
      const bins = 44, bw = 11 / bins, h = new Array(bins).fill(0);
      Z.forEach(z => { const j = Math.floor((mu + 0.5 * z + 1) / bw); if (j >= 0 && j < bins) h[j]++; });
      h.forEach((c, i) => { const v = c / (Z.length * bw) * 0.55; s += `<rect x="${X(-1 + i * bw)}" y="${Y(v)}" width="${(W - 40) / bins - .8}" height="${base - Y(v)}" fill="${C.dec}" opacity=".45"/>`; });
      real.slice(0, 120).forEach(x => s += `<circle cx="${X(x)}" cy="${base + 8 + Math.random() * 10}" r="1.6" fill="${C.ink}" opacity=".6"/>`);
      let d = ""; for (let i = 0; i <= 300; i++) { const x = -1 + 11 * i / 300; d += (i ? "L" : "M") + X(x).toFixed(1) + "," + Y(Dx(x)).toFixed(1); }
      s += `<path d="${d}" fill="none" stroke="${C.k}" stroke-width="2.4"/>`;
      [0, 2, 4, 6, 8, 10].forEach(t => s += `<text x="${X(t)}" y="${base + 34}" text-anchor="middle" style="font-size:10.5px;fill:${C.ink2}">${t}</text>`);
      s += `<text x="20" y="18" style="font-size:11px;fill:${C.k}">D(x)</text><text x="${W - 18}" y="18" text-anchor="end" style="font-size:11px;fill:${C.dec}">fakes G(z), μ = ${fmt(mu, 2)}</text>`;
      el.querySelector(".viz").innerHTML = svg(W, H, s);
      const dr = real.reduce((a, x) => a + Dx(x), 0) / real.length, df = Z.reduce((a, z) => a + Dx(mu + 0.5 * z), 0) / Z.length;
      el.querySelector(".readout").innerHTML = `<b>${log}</b><br><br>G: μ = <b>${fmt(mu, 3)}</b><br>average D(real) = <b>${fmt(dr, 3)}</b><br>average D(fake) = <b>${fmt(df, 3)}</b><br><span style="color:var(--muted)">D wants these far apart;<br>G wants D(fake) up.</span>`;
    }
    el.querySelector(".td").onclick = () => { trainD(); render(); };
    el.querySelector(".gs").onclick = () => { gStep(); render(); };
    el.querySelector(".both").onclick = () => { for (let i = 0; i < 5; i++) { trainD(); gStep(); } log = "5 rounds of (train D, G step)"; render(); };
    el.querySelector(".rs").onclick = () => { reset(); render(); };
    reset(); render();
  };
  /* §143 saturating vs non-saturating generator loss, as functions of D's logit on a fake */
  FIG.sat = el => {
    el.innerHTML = `<div class="ctrl"><label>D(G(z)) <input type="range" class="a" min="-6" max="6" step="0.05" value="-3"><output></output></label></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const A = el.querySelector(".a"), sg = a => 1 / (1 + Math.exp(-a));
    const f1 = a => Math.log(1 - sg(a)), f2 = a => -Math.log(sg(a));     // G minimizes both
    function render() {
      const a0 = +A.value, d0 = sg(a0); A.nextElementSibling.textContent = fmt(d0, 4);
      const W = 420, H = 240, X = a => 30 + (a + 6) / 12 * (W - 50), ylo = -6.5, yhi = 6.5, Y = v => 20 + (yhi - Math.max(ylo, Math.min(yhi, v))) / (yhi - ylo) * (H - 50);
      let s = `<rect width="${W}" height="${H}" fill="${C.soft}" rx="8"/><line x1="30" x2="${W - 20}" y1="${Y(0)}" y2="${Y(0)}" stroke="${C.ink2}"/>`;
      const path = f => { let d = ""; for (let i = 0; i <= 240; i++) { const a = -6 + 12 * i / 240; d += (i ? "L" : "M") + X(a).toFixed(1) + "," + Y(f(a)).toFixed(1); } return d; };
      s += `<path d="${path(f1)}" fill="none" stroke="${C.k}" stroke-width="2.2"/><path d="${path(f2)}" fill="none" stroke="${C.dec}" stroke-width="2.2"/>`;
      const tan = (f, slope, col) => { const y0 = f(a0), a1 = a0 - 1.5, a2 = a0 + 1.5; return `<line x1="${X(a1)}" y1="${Y(y0 + slope * (a1 - a0))}" x2="${X(a2)}" y2="${Y(y0 + slope * (a2 - a0))}" stroke="${col}" stroke-width="1.4" stroke-dasharray="4 3"/><circle cx="${X(a0)}" cy="${Y(y0)}" r="4.5" fill="${col}"/>`; };
      s += tan(f1, -d0, C.k) + tan(f2, -(1 - d0), C.dec);
      [0.01, 0.1, 0.5, 0.9, 0.99].forEach(d => { const a = Math.log(d / (1 - d)); s += `<text x="${X(a)}" y="${H - 8}" text-anchor="middle" style="font-size:10.5px;fill:${C.ink2}">${d}</text>`; });
      s += `<text x="${W - 20}" y="${H - 22}" text-anchor="end" style="font-size:10.5px;fill:${C.mut}">D(G(z)) (logit scale)</text>`;
      s += `<text x="${W - 26}" y="${Y(2.6)}" text-anchor="end" style="font-size:12px;font-weight:700;fill:${C.dec}">−ln D (non-saturating)</text><text x="40" y="${Y(-3.2)}" style="font-size:12px;font-weight:700;fill:${C.k}">ln(1 − D) (saturating)</text>`;
      el.querySelector(".viz").innerHTML = svg(W, H, s);
      el.querySelector(".readout").innerHTML = `D(G(z)) = <b>${fmt(d0, 4)}</b><br>slope of ln(1 − D): <b style="color:${C.k}">${fmt(-d0, 4)}</b><br>slope of −ln D: <b style="color:${C.dec}">${fmt(-(1 - d0), 4)}</b><br>ratio: <b>${fmt((1 - d0) / d0, 1)}×</b><br><span style="color:var(--muted)">G minimizes both, so both move<br>the logit right (toward “real”).<br>Left side = early training.</span>`;
    }
    A.oninput = render; render();
  };
  /* §151 the best discriminator D* and the JS landscape for a bell-shaped generator */
  FIG.dstar = el => {
    el.innerHTML = `<div class="ctrl"><label>center μ <input type="range" class="mu" min="-2" max="16" step="0.05" value="7.5"><output></output></label><label>spread σ <input type="range" class="sd" min="0.2" max="3" step="0.02" value="0.5"><output></output></label><button type="button" class="rs">reset</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const MU = el.querySelector(".mu"), SD = el.querySelector(".sd"), LN2 = Math.log(2);
    const lnN = (x, m, s) => -(x - m) * (x - m) / (2 * s * s) - Math.log(s * Math.sqrt(2 * Math.PI));
    const lae = (a, b) => { const m = Math.max(a, b); return m === -Infinity ? m : m + Math.log(Math.exp(a - m) + Math.exp(b - m)); };
    const lpd = x => lae(lnN(x, 2, 0.5), lnN(x, 6, 0.5)) + Math.log(0.5);
    const GX = [], N = 2400, lo = -12, hi = 28, h = (hi - lo) / N;
    for (let i = 0; i <= N; i++) GX.push(lo + i * h);
    const LPD = GX.map(lpd);
    function JS(mu, sd) {      // 0.5 KL(p_data || pbar) + 0.5 KL(p_g || pbar), on the grid
      let t = 0;
      for (let i = 0; i <= N; i++) {
        const a = LPD[i], b = lnN(GX[i], mu, sd), m = lae(a, b) - LN2;
        t += 0.5 * Math.exp(a) * (a - m) + 0.5 * Math.exp(b) * (b - m);
      }
      return Math.max(0, Math.min(LN2, t * h));
    }
    function render() {
      const mu = +MU.value, sd = +SD.value;
      MU.nextElementSibling.textContent = fmt(mu, 2); SD.nextElementSibling.textContent = fmt(sd, 2);
      const W = 440, H = 350, x0 = -2, x1 = 16, X = x => 34 + (x - x0) / (x1 - x0) * (W - 50);
      const top = 22, base = 170, Yd = v => base - v / 0.85 * (base - top), Yp = v => base - v * (base - top);
      let s = `<rect width="${W}" height="${H}" fill="${C.soft}" rx="8"/><line x1="30" x2="${W - 12}" y1="${base}" y2="${base}" stroke="${C.ink2}"/>`;
      s += `<line x1="30" x2="${W - 12}" y1="${Yp(.5)}" y2="${Yp(.5)}" stroke="${C.line}" stroke-dasharray="3 3"/><text x="${W - 14}" y="${Yp(.5) - 4}" text-anchor="end" style="font-size:10px;fill:${C.mut}">½</text>`;
      const path = f => { let d = ""; for (let i = 0; i <= 360; i++) { const x = x0 + (x1 - x0) * i / 360; d += (i ? "L" : "M") + X(x).toFixed(1) + "," + f(x).toFixed(1); } return d; };
      s += `<path d="${path(x => Yd(Math.min(0.85, Math.exp(lpd(x)))))}" fill="${C.ink}" fill-opacity=".12" stroke="${C.ink}" stroke-width="1.6"/>`;
      s += `<path d="${path(x => Yd(Math.min(0.85, Math.exp(lnN(x, mu, sd)))))}" fill="${C.dec}" fill-opacity=".14" stroke="${C.dec}" stroke-width="1.6"/>`;
      s += `<path d="${path(x => { const a = lpd(x), b = lnN(x, mu, sd); return Yp(1 / (1 + Math.exp(b - a))); })}" fill="none" stroke="${C.k}" stroke-width="2.6"/>`;
      [0, 2, 4, 6, 8, 10, 12, 14, 16].forEach(t => s += `<text x="${X(t)}" y="${base + 14}" text-anchor="middle" style="font-size:10px;fill:${C.ink2}">${t}</text>`);
      s += `<text x="36" y="16" style="font-size:11px;fill:${C.ink}"><tspan font-style="italic">p</tspan><tspan dy="3" style="font-size:0.75em">data</tspan></text><text x="${W / 2 - 40}" y="16" style="font-size:11px;fill:${C.dec}"><tspan font-style="italic">p</tspan><tspan dy="3" style="font-size:0.75em">g</tspan></text><text x="${W - 14}" y="16" text-anchor="end" style="font-size:11px;font-weight:700;fill:${C.k}"><tspan font-style="italic">D</tspan>*(<tspan font-style="italic">x</tspan>)</text>`;
      // lower panel: JS against mu for the current sd
      const t2 = 226, b2 = 314, Yj = v => b2 - v / LN2 * (b2 - t2);
      s += `<line x1="30" x2="${W - 12}" y1="${b2}" y2="${b2}" stroke="${C.ink2}"/><line x1="30" x2="${W - 12}" y1="${Yj(LN2)}" y2="${Yj(LN2)}" stroke="${C.line}" stroke-dasharray="3 3"/>`;
      s += `<text x="${W - 14}" y="${Yj(LN2) - 4}" text-anchor="end" style="font-size:10px;fill:${C.mut}">ln 2</text><text x="36" y="${t2 - 10}" style="font-size:11px;fill:${C.q}">JS against μ (σ = ${fmt(sd, 2)})</text>`;
      let d = ""; for (let i = 0; i <= 90; i++) { const m = x0 + (x1 - x0) * i / 90; d += (i ? "L" : "M") + X(m).toFixed(1) + "," + Yj(JS(m, sd)).toFixed(1); }
      const js = JS(mu, sd);
      s += `<path d="${d}" fill="none" stroke="${C.q}" stroke-width="2"/><circle cx="${X(mu)}" cy="${Yj(js)}" r="5" fill="${C.q}"/>`;
      [0, 4, 8, 12, 16].forEach(t => s += `<text x="${X(t)}" y="${b2 + 14}" text-anchor="middle" style="font-size:10px;fill:${C.ink2}">${t}</text>`);
      s += `<text x="${W - 14}" y="${b2 + 26}" text-anchor="end" style="font-size:10px;fill:${C.mut}">μ</text>`;
      el.querySelector(".viz").innerHTML = svg(W, H, s);
      const e = 0.01, slope = (JS(mu + e, sd) - JS(mu - e, sd)) / (2 * e);
      el.querySelector(".readout").innerHTML = `generator: <i>N</i>(${fmt(mu, 2)}, ${fmt(sd, 2)}²)<br><br>JS = <b>${fmt(js, 4)}</b><br><i>C</i>(<i>G</i>) = −ln 4 + 2·JS = <b>${fmt(-Math.log(4) + 2 * js, 4)}</b><br>slope of JS in μ: <b>${fmt(slope, 4)}</b><br><br><span style="color:var(--muted)">orange: the best detective.<br>½ where the two densities match,<br>1 on data only, 0 on fakes only.<br>Far from the data the JS curve<br>is flat: no signal for <i>G</i>.</span>`;
    }
    MU.oninput = SD.oninput = render;
    el.querySelector(".rs").onclick = () => { MU.value = 7.5; SD.value = 0.5; render(); };
    render();
  };
})();
