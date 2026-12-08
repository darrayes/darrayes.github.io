/* meta.js — interactive figures for the Meta-learning notes (ADL Unit I). Uses FIG, C, svg, fmt from lib.js. */
(() => {
  /* §1 many perfect fits: blend t*A + (1-t)*B, drag the new photo q */
  FIG.manyfits = el => {
    const h = [1, 2], d = [3, 1], A = { w: [-1, 0], b: 2 }, B = { w: [0, 1], b: -1.5 };
    let t = 0, q = [3, 2.5];
    el.innerHTML = `<div class="ctrl"><label>blend <i>t</i> <input type="range" min="0" max="1" step="0.01" value="0"></label><output></output>
      <button type="button" data-t="0">B (t = 0)</button><button type="button" data-t="0.5">t = 0.5</button><button type="button" data-t="1">A (t = 1)</button><button type="button" data-q="1">reset q</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const viz = el.querySelector(".viz"), ro = el.querySelector(".readout"), sl = el.querySelector("input"), out = el.querySelector("output");
    const W = 360, H = 290, L = 34, T = 14, PW = 310, PH = 240, xm = 4.5, ym = 3.5;
    const X = v => L + v / xm * PW, Y = v => T + PH - v / ym * PH, iX = px => (px - L) / PW * xm, iY = py => (T + PH - py) / PH * ym;
    const cls = () => ({ w: [t * A.w[0] + (1 - t) * B.w[0], t * A.w[1] + (1 - t) * B.w[1]], b: t * A.b + (1 - t) * B.b });
    const sc = (c, p) => c.w[0] * p[0] + c.w[1] * p[1] + c.b;
    function render() {
      const c = cls(); let s = `<rect x="${L}" y="${T}" width="${PW}" height="${PH}" fill="#fff" stroke="${C.line}"/>`;
      const n = 60, m = 48; s += `<g fill="${C.k}" opacity=".13" shape-rendering="crispEdges">`;
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const px = (i + .5) / n * xm, py = (j + .5) / m * ym;
        if (sc(c, [px, py]) > 0) s += `<rect x="${X(i / n * xm)}" y="${Y((j + 1) / m * ym)}" width="${PW / n + .3}" height="${PH / m + .3}" />`;
      }
      s += `</g>`;
      // boundary line w1 x + w2 y + b = 0, clipped to the box
      const pts = [];
      const add = (x, y) => { if (x >= -1e-9 && x <= xm + 1e-9 && y >= -1e-9 && y <= ym + 1e-9) pts.push([x, y]); };
      if (Math.abs(c.w[1]) > 1e-9) { add(0, -c.b / c.w[1]); add(xm, -(c.w[0] * xm + c.b) / c.w[1]); }
      if (Math.abs(c.w[0]) > 1e-9) { add(-c.b / c.w[0], 0); add(-(c.w[1] * ym + c.b) / c.w[0], ym); }
      if (pts.length >= 2) s += `<line x1="${X(pts[0][0])}" y1="${Y(pts[0][1])}" x2="${X(pts[pts.length - 1][0])}" y2="${Y(pts[pts.length - 1][1])}" stroke="${C.ink}" stroke-width="2.2"/>`;
      for (let v = 0; v <= 4; v++) s += `<text x="${X(v)}" y="${Y(0) + 14}" text-anchor="middle" class="xs">${v}</text>`;
      for (let v = 0; v <= 3; v++) s += `<text x="${X(0) - 7}" y="${Y(v) + 4}" text-anchor="end" class="xs">${v}</text>`;
      s += `<text x="${X(xm)}" y="${Y(0) + 28}" text-anchor="end" class="xs">x₁ →</text><text x="4" y="${T + 10}" class="xs">↑ x₂</text>`;
      s += `<circle cx="${X(h[0])}" cy="${Y(h[1])}" r="8" fill="${C.k}" stroke="#fff" stroke-width="2"/><text x="${X(h[0]) + 12}" y="${Y(h[1]) + 4}" class="sm b">h ✓</text>`;
      s += `<rect x="${X(d[0]) - 7}" y="${Y(d[1]) - 7}" width="14" height="14" fill="${C.q}" stroke="#fff" stroke-width="2"/><text x="${X(d[0]) + 12}" y="${Y(d[1]) + 4}" class="sm b">d ✓</text>`;
      s += `<g style="cursor:grab" class="qdrag"><circle cx="${X(q[0])}" cy="${Y(q[1])}" r="11" fill="#fff" stroke="${C.ink}" stroke-width="2.4"/><text x="${X(q[0])}" y="${Y(q[1]) + 4}" text-anchor="middle" class="xs b">q</text></g>`;
      viz.innerHTML = svg(W, H, s);
      const sh = sc(c, h), sd = sc(c, d), sq = sc(c, q), sA = sc(A, q), sB = sc(B, q);
      const v = x => Math.abs(x) < 1e-9 ? "undecided" : x > 0 ? "Hangul" : "common deer";
      const agree = sA * sB > 0;
      ro.innerHTML = `<b>blend t = ${fmt(t, 2)}</b><br>s = ${fmt(c.w[0], 3)}·x₁ + ${fmt(c.w[1], 3)}·x₂ + ${fmt(c.b, 3)}<br>
        s(h) = <b>${fmt(sh, 3)}</b> ${sh > 0 ? "✓ Hangul" : "✗"}<br>s(d) = <b>${fmt(sd, 3)}</b> ${sd < 0 ? "✓ deer" : "✗"}<br>
        q = (${fmt(q[0], 2)}, ${fmt(q[1], 2)}): s(q) = <b>${fmt(sq, 3)}</b> → <b>${v(sq)}</b><br><br>
        A says <b>${v(sA)}</b>, B says <b>${v(sB)}</b><br>${agree ? "→ here every blend gives the same answer" : "→ here the blends disagree: the data cannot decide"}`;
      out.textContent = fmt(t, 2);
      const g = viz.querySelector(".qdrag");
      g.addEventListener("pointerdown", e => {
        e.preventDefault();
        const move = ev => { const sv2 = viz.querySelector("svg"), r = sv2.getBoundingClientRect(), k = W / r.width;
          q = [Math.min(xm, Math.max(0, iX((ev.clientX - r.left) * k))), Math.min(ym, Math.max(0, iY((ev.clientY - r.top) * k)))]; render(); };
        const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
        addEventListener("pointermove", move); addEventListener("pointerup", up);
      });
    }
    sl.oninput = () => { t = +sl.value; render(); };
    el.querySelectorAll("button[data-t]").forEach(b => b.onclick = () => { t = +b.dataset.t; sl.value = t; render(); });
    el.querySelector("button[data-q]").onclick = () => { q = [3, 2.5]; render(); };
    render();
  };
})();
