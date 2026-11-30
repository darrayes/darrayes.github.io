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
      s += `<text x="${W - 10}" y="18" text-anchor="end" style="font-size:11px;fill:${C.ink2}">dashed = p_data · bars = share of samples</text>`;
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
})();
