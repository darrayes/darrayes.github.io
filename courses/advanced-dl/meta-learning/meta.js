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
  /* §2 learning from past tasks: pick a feature, step through tasks, tally mistakes, apply to the Hangul task */
  FIG.pasttasks = el => {
    const SP = {"wild boar": [[0.5, 0.4], [0.7, 0.9]], "red fox": [[1.4, 0.6], [1.6, 2.9]], "black bear": [[2.1, 2.2], [2.3, 3.1]],
                "common deer": [[2.9, 2.4], [3.1, 0.7]], "leopard": [[3.7, 0.8], [3.9, 2.6]]};
    const TK = [["black bear", "leopard"], ["leopard", "red fox"], ["wild boar", "black bear"], ["common deer", "red fox"]];
    let j = 0, step = 0;   // step 0..3 = past task, 4 = Hangul task
    el.innerHTML = `<div class="ctrl"><span>trust feature</span><button type="button" data-j="0">x₁ (shape)</button><button type="button" data-j="1">x₂ (coat color)</button></div>
      <div class="ctrl"><button type="button" data-s="-1">◀ previous</button><span class="stp"></span><button type="button" data-s="1">next ▶</button><button type="button" data-s="9">apply to the Hangul task</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const viz = el.querySelector(".viz"), ro = el.querySelector(".readout"), stp = el.querySelector(".stp");
    const W = 360, H = 290, L = 34, T = 14, PW = 310, PH = 240, xm = 4.5, ym = 3.5;
    const X = v => L + v / xm * PW, Y = v => T + PH - v / ym * PH;
    const learn = (a, b) => { const ta = SP[a][0][j], tb = SP[b][0][j], thr = (ta + tb) / 2; return [thr, ta > thr ? 1 : -1]; };
    const errs = (a, b) => { const [thr, side] = learn(a, b); return [Math.sign(SP[a][1][j] - thr) !== side, Math.sign(SP[b][1][j] - thr) === side]; };
    function render() {
      let s = `<rect x="${L}" y="${T}" width="${PW}" height="${PH}" fill="#fff" stroke="${C.line}"/>`;
      for (let v = 0; v <= 4; v++) s += `<text x="${X(v)}" y="${Y(0) + 14}" text-anchor="middle" class="xs">${v}</text>`;
      for (let v = 0; v <= 3; v++) s += `<text x="${X(0) - 7}" y="${Y(v) + 4}" text-anchor="end" class="xs">${v}</text>`;
      s += `<text x="${X(xm)}" y="${Y(0) + 28}" text-anchor="end" class="xs">x₁ (shape) →</text><text x="4" y="${T + 10}" class="xs">↑ x₂</text>`;
      const line = thr => j === 0 ? `<line x1="${X(thr)}" y1="${Y(0)}" x2="${X(thr)}" y2="${Y(ym)}" stroke="${C.ink}" stroke-width="2.2"/>`
                                   : `<line x1="${X(0)}" y1="${Y(thr)}" x2="${X(xm)}" y2="${Y(thr)}" stroke="${C.ink}" stroke-width="2.2"/>`;
      const mark = (p, col, filled, lab, bad) => (bad ? `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="13" fill="none" stroke="#d62d2d" stroke-width="2.4"/>` : "") +
        `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="${filled ? col : "#fff"}" stroke="${col}" stroke-width="2.4"/>` + (p[0] > 2.8 ? `<text x="${X(p[0]) - 12}" y="${Y(p[1]) + 4}" text-anchor="end" class="xs b">${lab}</text>` : `<text x="${X(p[0]) + 12}" y="${Y(p[1]) + 4}" class="xs b">${lab}</text>`);
      let tally = 0, rows = "";
      TK.forEach(([a, b], i) => { const e = errs(a, b), n = +e[0] + +e[1]; if (i < Math.min(step + 1, 4)) tally += n;
        rows += `<tr style="${i === step ? "font-weight:700" : (i > step ? "opacity:.4" : "")}"><td>${i + 1}. ${a} vs ${b}</td><td style="text-align:right">${i <= step ? n : "–"}</td></tr>`; });
      if (step < 4) {
        const [a, b] = TK[step], [thr] = learn(a, b), e = errs(a, b);
        s += line(thr);
        s += mark(SP[a][0], C.k, true, a, false) + mark(SP[a][1], C.k, false, a, e[0]);
        s += mark(SP[b][0], C.q, true, b, false) + mark(SP[b][1], C.q, false, b, e[1]);
        stp.textContent = `past task ${step + 1} of 4`;
        ro.innerHTML = `<b>trust ${j ? "x₂" : "x₁"}</b>: boundary ${j ? "x₂" : "x₁"} = ${fmt(thr, 3)}<br>mistakes on check photos: <b>${+e[0] + +e[1]}</b><br><span style="color:var(--muted)">● learn photo · ○ check photo · red ring = mistake</span><br><br><table style="font-size:12.5px">${rows}<tr><td><b>total so far</b></td><td style="text-align:right"><b>${tally}</b></td></tr></table>`;
      } else {
        const h = [1, 2], d = [3, 1], q = [3, 2.5], thr = (h[j] + d[j]) / 2, side = h[j] > thr ? 1 : -1, vq = Math.sign(q[j] - thr) === side ? "Hangul" : "common deer";
        s += line(thr) + mark(h, C.k, true, "h Hangul", false) + mark(d, C.q, true, "d deer", false);
        s += `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="10" fill="#fff" stroke="${C.ink}" stroke-width="2.4"/><text x="${X(q[0])}" y="${Y(q[1]) + 4}" text-anchor="middle" class="xs b">q</text><text x="${X(q[0]) + 14}" y="${Y(q[1]) + 4}" class="xs b">→ ${vq}</text>`;
        stp.textContent = "the new task";
        const tot = TK.reduce((t, [a, b]) => { const e = errs(a, b); return t + +e[0] + +e[1]; }, 0);
        ro.innerHTML = `<b>Hangul vs common deer</b>, trusting ${j ? "x₂" : "x₁"}<br>boundary ${j ? "x₂" : "x₁"} = ${fmt(thr, 3)}${j ? " (classifier B of §1)" : " (classifier A of §1)"}<br>q → <b>${vq}</b><br><br>this feature made <b>${tot}</b> of 8 mistakes on past tasks<br>${tot === 0 ? "→ experience supports this choice" : "→ experience warns against this choice"}`;
      }
      viz.innerHTML = svg(W, H, s);
      el.querySelectorAll("button[data-j]").forEach(b => b.classList.toggle("on", +b.dataset.j === j));
    }
    el.querySelectorAll("button[data-j]").forEach(b => b.onclick = () => { j = +b.dataset.j; render(); });
    el.querySelectorAll("button[data-s]").forEach(b => b.onclick = () => { const k = +b.dataset.s; step = k === 9 ? 4 : Math.max(0, Math.min(4, step + k)); render(); });
    render();
  };
  const POOL = {"wild boar": [[0.5, 0.4], [0.7, 0.9], [0.6, 2.7], [0.4, 1.6]], "red fox": [[1.4, 0.6], [1.6, 2.9], [1.5, 1.8], [1.3, 3.2]],
    "black bear": [[2.1, 2.2], [2.3, 3.1], [2.2, 0.6], [2.0, 1.4]], "common deer": [[2.9, 2.4], [3.1, 0.7], [3.0, 1.0], [3.0, 3.1]],
    "leopard": [[3.7, 0.8], [3.9, 2.6], [3.8, 1.7], [3.6, 3.0]]};
  const LABC = [C.k, C.q, C.v, C.dec, C.ffn];
  const plane = (W, H, L, T, PW, PH, xm, ym) => {
    const X = v => L + v / xm * PW, Y = v => T + PH - v / ym * PH;
    let s = `<rect x="${L}" y="${T}" width="${PW}" height="${PH}" fill="#fff" stroke="${C.line}"/>`;
    for (let v = 0; v <= 4; v++) s += `<text x="${X(v)}" y="${Y(0) + 14}" text-anchor="middle" class="xs">${v}</text>`;
    for (let v = 0; v <= 3; v++) s += `<text x="${X(0) - 7}" y="${Y(v) + 4}" text-anchor="end" class="xs">${v}</text>`;
    s += `<text x="${X(xm)}" y="${Y(0) + 28}" text-anchor="end" class="xs">x₁ (shape) →</text><text x="4" y="${T + 10}" class="xs">↑ x₂</text>`;
    return [s, X, Y];
  };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* §4 episode sampler */
  FIG.episodes = el => {
    let N = 3, K = 1, nq = 1, ep = null, count = 0;
    el.innerHTML = `<div class="ctrl sl"><label>N <input type="range" min="2" max="5" value="3" data-k="N"></label><output data-o="N"></output>
      <label>K <input type="range" min="1" max="3" value="1" data-k="K"></label><output data-o="K"></output>
      <label>n<sub>q</sub> <input type="range" min="1" max="3" value="1" data-k="nq"></label><output data-o="nq"></output>
      <button type="button" data-go="1">sample an episode</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const viz = el.querySelector(".viz"), ro = el.querySelector(".readout");
    function sample() {
      const cls = shuffle(Object.keys(POOL)).slice(0, N);
      ep = cls.map(c => { const ph = shuffle([0, 1, 2, 3]); return { c, S: ph.slice(0, K), Q: ph.slice(K, K + nq) }; }); count++;
    }
    function render() {
      if (K + nq > 4) { nq = 4 - K; el.querySelector('[data-k="nq"]').value = nq; }
      el.querySelectorAll("output").forEach(o => o.textContent = { N, K, nq }[o.dataset.o]);
      let [s, X, Y] = plane(360, 290, 34, 14, 310, 240, 4.5, 3.5);
      let leg = "";
      if (ep) ep.forEach((e, i) => {
        const col = LABC[i];
        e.S.forEach(k => { const p = POOL[e.c][k]; s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="${col}" stroke="${col}" stroke-width="2.4"/>`; });
        e.Q.forEach(k => { const p = POOL[e.c][k]; s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="#fff" stroke="${col}" stroke-width="2.4"/>`; });
        leg += `<span style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${col};margin-right:5px"></span><b>${i + 1}</b> = ${e.c}<br>`;
      });
      viz.innerHTML = svg(360, 290, s);
      ro.innerHTML = `<b>${N}-way ${K}-shot</b>, ${nq} quer${nq > 1 ? "ies" : "y"} per class<br>|S| = N·K = <b>${N * K}</b><br>|Q| = N·n<sub>q</sub> = <b>${N * nq}</b><br>photos used: N(K + n<sub>q</sub>) = <b>${N * (K + nq)}</b><br>chance accuracy: 1/N = <b>${fmt(100 / N, 1)}%</b><br><br>` +
        (ep ? `episode #${count}: labels this time<br>${leg}<span style="color:var(--muted)">● support · ○ query</span>` : `press <b>sample an episode</b>`);
    }
    el.querySelectorAll("input").forEach(i => i.oninput = () => { const v = +i.value; if (i.dataset.k === "N") N = v; if (i.dataset.k === "K") K = v; if (i.dataset.k === "nq") nq = v; if (K + nq > 4) { if (i.dataset.k === "K") nq = 4 - K; else { K = 4 - nq; el.querySelector('[data-k="K"]').value = K; } } ep = null; render(); });
    el.querySelector("[data-go]").onclick = () => { sample(); render(); };
    render();
  };

  /* §7 nearest-neighbor lab: 3-way 1-shot Hangul task, embedding weight lambda on x2 */
  FIG.nnlab = el => {
    const sup = [["Hangul", [1, 2]], ["common deer", [3, 1]], ["leopard", [3.7, 0.8]]];
    let lam = 1, q = [3, 2.5];
    el.innerHTML = `<div class="ctrl"><label>λ (trust in coat color) <input type="range" min="0" max="2" step="0.05" value="1"></label><output></output>
      <button type="button" data-l="1">λ = 1</button><button type="button" data-l="0.2">λ = 0.2</button><button type="button" data-q="1">reset query</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const viz = el.querySelector(".viz"), ro = el.querySelector(".readout"), sl = el.querySelector("input"), out = el.querySelector("output");
    const W = 360, H = 290, L = 34, T = 14, PW = 310, PH = 240, xm = 4.5, ym = 3.5;
    const d2 = (a, b) => (a[0] - b[0]) ** 2 + (lam * (a[1] - b[1])) ** 2;
    const lab = p => { let b = 0, bd = Infinity; sup.forEach(([, s], i) => { const v = d2(p, s); if (v < bd) { bd = v; b = i; } }); return b; };
    function render() {
      let [s, X, Y] = plane(W, H, L, T, PW, PH, xm, ym);
      const n = 60, m = 48; let g = "";
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const px = (i + .5) / n * xm, py = (j + .5) / m * ym;
        g += `<rect x="${X(i / n * xm)}" y="${Y((j + 1) / m * ym)}" width="${PW / n + .3}" height="${PH / m + .3}" fill="${LABC[lab([px, py])]}"/>`;
      }
      s = s.replace("</text>", "</text>") + `<g opacity=".15" shape-rendering="crispEdges">${g}</g>`;
      const k = lab(q);
      sup.forEach(([nm, p], i) => { s += `<line x1="${X(q[0])}" y1="${Y(q[1])}" x2="${X(p[0])}" y2="${Y(p[1])}" stroke="${LABC[i]}" stroke-width="${i === k ? 2.4 : 1}" stroke-dasharray="${i === k ? "" : "4 3"}"/>`; });
      sup.forEach(([nm, p], i) => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="8" fill="${LABC[i]}" stroke="#fff" stroke-width="2"/><text x="${X(p[0]) + (i === 1 ? -12 : 12)}" y="${Y(p[1]) + (i === 1 ? 4 : i === 2 ? 14 : 4)}" text-anchor="${i === 1 ? "end" : "start"}" class="xs b">${nm}</text>`; });
      s += `<g style="cursor:grab" class="qdrag"><circle cx="${X(q[0])}" cy="${Y(q[1])}" r="11" fill="#fff" stroke="${C.ink}" stroke-width="2.4"/><text x="${X(q[0])}" y="${Y(q[1]) + 4}" text-anchor="middle" class="xs b">q</text></g>`;
      viz.innerHTML = svg(W, H, s);
      out.textContent = fmt(lam, 2);
      ro.innerHTML = `<b>embedding</b> f(x) = (x₁, ${fmt(lam, 2)}·x₂)<br>query q = (${fmt(q[0], 2)}, ${fmt(q[1], 2)})<br><br>squared distances:<br>` +
        sup.map(([nm, p], i) => `${i === k ? "<b>" : ""}${nm}: ${fmt(d2(q, p), 4)}${i === k ? " ← nearest</b>" : ""}`).join("<br>") + `<br><br>1-NN label: <b>${sup[k][0]}</b>`;
      const gq = viz.querySelector(".qdrag");
      gq.addEventListener("pointerdown", e => { e.preventDefault();
        const move = ev => { const r = viz.querySelector("svg").getBoundingClientRect(), kk = W / r.width;
          q = [Math.min(xm, Math.max(0, ((ev.clientX - r.left) * kk - L) / PW * xm)), Math.min(ym, Math.max(0, (T + PH - (ev.clientY - r.top) * kk) / PH * ym))]; render(); };
        const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
        addEventListener("pointermove", move); addEventListener("pointerup", up); });
    }
    sl.oninput = () => { lam = +sl.value; render(); };
    el.querySelectorAll("button[data-l]").forEach(b => b.onclick = () => { lam = +b.dataset.l; sl.value = lam; render(); });
    el.querySelector("button[data-q]").onclick = () => { q = [3, 2.5]; render(); };
    render();
  };

  /* §8 zero-shot by attributes */
  FIG.attrlab = el => {
    const attr = ["antlers", "spotted coat", "long tail", "black coat"];
    const cls = [["Hangul", [1, 0, 0, 0]], ["snow leopard", [0, 1, 1, 0]], ["golden jackal", [0, 0, 1, 0]]];
    let p = [0.8, 0.3, 0.2, 0.1];
    el.innerHTML = `<div class="ctrl" style="flex-direction:column;align-items:stretch;max-width:420px;margin:0 auto">` +
      attr.map((a, k) => `<label style="display:flex;justify-content:space-between;gap:10px">â(${a}) <input type="range" min="0" max="1" step="0.05" value="${p[k]}" data-k="${k}"><output data-o="${k}"></output></label>`).join("") +
      `<div><button type="button" data-r="1">reset to the worked example</button></div></div><div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const viz = el.querySelector(".viz"), ro = el.querySelector(".readout");
    function render() {
      const sc = cls.map(([, a]) => a.reduce((t, ak, k) => t * (ak ? p[k] : 1 - p[k]), 1)), Z = sc.reduce((a, b) => a + b, 0) || 1;
      const best = sc.indexOf(Math.max(...sc)), W = 360, H = 200, bw = 70;
      let s = `<rect width="${W}" height="${H}" fill="${C.soft}" rx="8"/>`;
      cls.forEach(([nm], i) => { const x = 40 + i * 110, h = sc[i] / Z * 130;
        s += `<rect x="${x}" y="${160 - h}" width="${bw}" height="${h}" fill="${[C.k, C.q, C.v][i]}" opacity="${i === best ? 1 : .55}"/>`;
        s += `<text x="${x + bw / 2}" y="${154 - h}" text-anchor="middle" class="xs b">${fmt(sc[i] / Z, 3)}</text><text x="${x + bw / 2}" y="178" text-anchor="middle" class="xs b">${nm}</text>`; });
      s += `<text x="${W - 10}" y="16" text-anchor="end" class="xs">bars: score ÷ total</text>`;
      viz.innerHTML = svg(W, H, s);
      el.querySelectorAll("output").forEach(o => o.textContent = fmt(p[+o.dataset.o], 2));
      ro.innerHTML = cls.map(([nm, a], i) => `<b>${nm}</b> (${a.join(", ")})<br>` + a.map((ak, k) => fmt(ak ? p[k] : 1 - p[k], 2)).join(" × ") + ` = <b>${fmt(sc[i], 4)}</b>`).join("<br>") +
        `<br><br>prediction: <b>${cls[best][0]}</b>`;
    }
    el.querySelectorAll("input").forEach(i => i.oninput = () => { p[+i.dataset.k] = +i.value; render(); });
    el.querySelector("[data-r]").onclick = () => { p = [0.8, 0.3, 0.2, 0.1]; el.querySelectorAll("input").forEach(i => i.value = p[+i.dataset.k]); render(); };
    render();
  };
  /* drag helper: el = container with an svg; onMove(x, y) in data coordinates */
  const dragger = (viz, W, L, T, PW, PH, xm, ym) => (g, onMove) => g.addEventListener("pointerdown", e => {
    e.preventDefault();
    const move = ev => { const r = viz.querySelector("svg").getBoundingClientRect(), k = W / r.width;
      onMove(Math.min(xm, Math.max(0, ((ev.clientX - r.left) * k - L) / PW * xm)), Math.min(ym, Math.max(0, (T + PH - (ev.clientY - r.top) * k) / PH * ym))); };
    const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  });
  const T2S = [[[1, 2], [1.1, 0.8]], [[3, 1], [2.9, 2.4]], [[3.7, 0.8], [3.9, 2.6]]], T2N = ["Hangul", "common deer", "leopard"];

  /* §14 matching network: attention over the support set (cosine of centred embeddings) */
  FIG.matchlab = el => {
    const M = [2.18, 1.835]; let q = [0.9, 3.0], scale = 1;
    el.innerHTML = `<div class="ctrl"><span>scale on cosines</span><button type="button" data-s="1">1 (as in the paper)</button><button type="button" data-s="4">4</button><button type="button" data-q="1">reset query</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const viz = el.querySelector(".viz"), ro = el.querySelector(".readout");
    const W = 360, H = 290, L = 34, T = 14, PW = 310, PH = 240, xm = 4.5, ym = 3.5, drag = dragger(viz, W, L, T, PW, PH, xm, ym);
    const sup = []; T2S.forEach((ps, k) => ps.forEach(p => sup.push([k, p])));
    const f = p => [p[0] - M[0], p[1] - M[1]], cos = (a, b) => (a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b);
    function render() {
      let [s, X, Y] = plane(W, H, L, T, PW, PH, xm, ym);
      const sims = sup.map(([, p]) => cos(f(q), f(p))), a = softmax(sims.map(v => scale * v)), pr = [0, 0, 0];
      sup.forEach(([k], i) => pr[k] += a[i]);
      s += `<circle cx="${X(M[0])}" cy="${Y(M[1])}" r="4" fill="${C.ink2}"/><text x="${X(M[0]) + 6}" y="${Y(M[1]) + 14}" class="xs">m (center)</text>`;
      sup.forEach(([k, p]) => s += `<line x1="${X(M[0])}" y1="${Y(M[1])}" x2="${X(p[0])}" y2="${Y(p[1])}" stroke="${LABC[k]}" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>`);
      s += `<line x1="${X(M[0])}" y1="${Y(M[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="3 3"/>`;
      sup.forEach(([k, p], i) => s += `<line x1="${X(q[0])}" y1="${Y(q[1])}" x2="${X(p[0])}" y2="${Y(p[1])}" stroke="${LABC[k]}" stroke-width="${(0.5 + 14 * a[i]).toFixed(2)}" opacity=".55"/>`);
      sup.forEach(([k, p], i) => s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="${LABC[k]}" stroke="#fff" stroke-width="2"/>`);
      s += `<g style="cursor:grab" class="qd"><circle cx="${X(q[0])}" cy="${Y(q[1])}" r="11" fill="#fff" stroke="${C.ink}" stroke-width="2.4"/><text x="${X(q[0])}" y="${Y(q[1]) + 4}" text-anchor="middle" class="xs b">q</text></g>`;
      viz.innerHTML = svg(W, H, s);
      const best = pr.indexOf(Math.max(...pr));
      ro.innerHTML = `query (${fmt(q[0], 2)}, ${fmt(q[1], 2)}), scale ${scale}<br><table style="font-size:12.5px"><tr><th>i</th><th>label</th><th>cos</th><th>weight</th></tr>` +
        sup.map(([k], i) => `<tr><td>${i + 1}</td><td style="color:${LABC[k]}">${k + 1}</td><td style="text-align:right">${fmt(sims[i], 3)}</td><td style="text-align:right">${fmt(a[i], 3)}</td></tr>`).join("") + `</table><br>` +
        T2N.map((n, k) => `${k === best ? "<b>" : ""}p(${n}) = ${fmt(pr[k], 3)}${k === best ? "</b>" : ""}`).join("<br>");
      el.querySelectorAll("button[data-s]").forEach(b => b.classList.toggle("on", +b.dataset.s === scale));
      drag(viz.querySelector(".qd"), (x, y) => { q = [x, y]; render(); });
    }
    el.querySelectorAll("button[data-s]").forEach(b => b.onclick = () => { scale = +b.dataset.s; render(); });
    el.querySelector("button[data-q]").onclick = () => { q = [0.9, 3.0]; render(); };
    render();
  };

  /* §17 prototype lab: draggable support photos, prototypes, nearest-prototype regions, query probabilities */
  FIG.protolab = el => {
    let S = T2S.map(ps => ps.map(p => p.slice())), q = [0.9, 3.0], lam = 1;
    el.innerHTML = `<div class="ctrl"><label>λ <input type="range" min="0" max="1.5" step="0.05" value="1"></label><output></output><button type="button" data-r="1">reset</button></div>
      <div class="panel"><div class="viz"></div><div class="readout"></div></div>`;
    const viz = el.querySelector(".viz"), ro = el.querySelector(".readout"), sl = el.querySelector("input"), out = el.querySelector("output");
    const W = 360, H = 290, L = 34, T = 14, PW = 310, PH = 240, xm = 4.5, ym = 3.5, drag = dragger(viz, W, L, T, PW, PH, xm, ym);
    const d2 = (a, b) => (a[0] - b[0]) ** 2 + (lam * (a[1] - b[1])) ** 2;
    function render() {
      let [s, X, Y] = plane(W, H, L, T, PW, PH, xm, ym);
      const C3 = S.map(ps => [(ps[0][0] + ps[1][0]) / 2, (ps[0][1] + ps[1][1]) / 2]);
      const near = p => { let b = 0, bd = Infinity; C3.forEach((c, k) => { const v = d2(p, c); if (v < bd) { bd = v; b = k; } }); return b; };
      const n = 60, m = 48; let g = "";
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) g += `<rect x="${X(i / n * xm)}" y="${Y((j + 1) / m * ym)}" width="${PW / n + .3}" height="${PH / m + .3}" fill="${LABC[near([(i + .5) / n * xm, (j + .5) / m * ym])]}"/>`;
      s += `<g opacity=".14" shape-rendering="crispEdges">${g}</g>`;
      C3.forEach((c, k) => S[k].forEach(p => s += `<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(c[0])}" y2="${Y(c[1])}" stroke="${LABC[k]}" stroke-width="1" stroke-dasharray="3 3"/>`));
      S.forEach((ps, k) => ps.forEach((p, j) => s += `<circle class="sd" data-k="${k}" data-j="${j}" style="cursor:grab" cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="${LABC[k]}" stroke="#fff" stroke-width="2"/>`));
      C3.forEach((c, k) => { const x = X(c[0]), y = Y(c[1]), pts = [...Array(10)].map((_, i) => { const r = i % 2 ? 4.5 : 11, t = Math.PI / 5 * i - Math.PI / 2; return `${(x + r * Math.cos(t)).toFixed(1)},${(y + r * Math.sin(t)).toFixed(1)}`; }).join(" ");
        s += `<polygon points="${pts}" fill="${LABC[k]}" stroke="${C.ink}" stroke-width="1.2"/>`; });
      s += `<g style="cursor:grab" class="qd"><circle cx="${X(q[0])}" cy="${Y(q[1])}" r="11" fill="#fff" stroke="${C.ink}" stroke-width="2.4"/><text x="${X(q[0])}" y="${Y(q[1]) + 4}" text-anchor="middle" class="xs b">q</text></g>`;
      viz.innerHTML = svg(W, H, s); out.textContent = fmt(lam, 2);
      const ds = C3.map(c => d2(q, c)), pr = softmax(ds.map(v => -v)), best = pr.indexOf(Math.max(...pr));
      ro.innerHTML = `embedding (x₁, ${fmt(lam, 2)}·x₂)<br><br>` + T2N.map((nm, k) => `<span style="color:${LABC[k]}">★</span> ${nm}: c = (${fmt(C3[k][0], 3)}, ${fmt(C3[k][1], 3)})<br>&nbsp;&nbsp;d² = ${fmt(ds[k], 3)}, ${k === best ? "<b>" : ""}p = ${fmt(pr[k], 3)}${k === best ? "</b>" : ""}`).join("<br>") +
        `<br><br>loss if q is a Hangul: −ln p₁ = <b>${fmt(-Math.log(pr[0]), 3)}</b>`;
      drag(viz.querySelector(".qd"), (x, y) => { q = [x, y]; render(); });
      viz.querySelectorAll(".sd").forEach(c => drag(c, (x, y) => { S[+c.dataset.k][+c.dataset.j] = [x, y]; render(); }));
    }
    sl.oninput = () => { lam = +sl.value; render(); };
    el.querySelector("[data-r]").onclick = () => { S = T2S.map(ps => ps.map(p => p.slice())); q = [0.9, 3.0]; lam = 1; sl.value = 1; render(); };
    render();
  };
})();
