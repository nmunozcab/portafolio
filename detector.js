// ¿Se le escapa un pago raro al control? Mide qué tan lejos queda un pago de sus 8 vecinos más parecidos (k-NN).
(() => {
  const { quieto, azar, lienzo, pesos, letra, solo } = Base;
  const r = azar(7), normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r());
  const MIN = Math.log10(5000), MAX = Math.log10(10000000);
  // Pagos ficticios: cuatro costumbres distintas. x: hora del día, y: monto en escala logarítmica
  const PAGOS = [[110, 10.5, 1.3, 5.45, 0.17], [80, 16, 1.2, 4.9, 0.15], [50, 3, 0.45, 4.2, 0.09], [16, 11.5, 0.7, 6.55, 0.06]]
    .flatMap(([n, h, dh, m, dm]) => Array.from({ length: n }, () => ({ x: (h + normal() * dh) / 24, y: (m + normal() * dm - MIN) / (MAX - MIN) })));
  const K = 8;
  const rareza = (x, y, salta) => {
    const v = [];
    for (const p of PAGOS) if (p !== salta) { const d = Math.hypot((p.x - x) * 1.6, p.y - y); if (v.length < K) { v.push(d); v.sort((a, b) => a - b); } else if (d < v[K - 1]) { v[K - 1] = d; v.sort((a, b) => a - b); } }
    return v.reduce((s, d) => s + d, 0) / K;
  };
  const comunes = PAGOS.map((p) => rareza(p.x, p.y, p)).sort((a, b) => a - b), LIMITE = comunes[Math.floor(comunes.length * 0.97)];
  const META = 3000000;

  const tela = document.querySelector("#mapa-pagos"), hora = document.querySelector("#hora"), monto = document.querySelector("#monto"), dice = document.querySelector("#pago-dice"), vh = document.querySelector("#hora-v"), vm = document.querySelector("#monto-v");
  const yo = { x: 0, y: 0 }, aMonto = (y) => { const v = 10 ** (MIN + y * (MAX - MIN)), e = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / e) * e; };
  const aHora = (x) => { const m = Math.min(1439, Math.round((x * 1440) / 5) * 5); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
  let puntaje = 0, W, H, L, mapa, celda, ganadas = false, cambio = 0;
  const leer = () => {
    yo.x = hora.value / 1000; yo.y = monto.value / 1000;
    vh.textContent = aHora(yo.x); vm.textContent = pesos(aMonto(yo.y));
    hora.setAttribute("aria-valuetext", vh.textContent); monto.setAttribute("aria-valuetext", vm.textContent);
    puntaje = rareza(yo.x, yo.y);
    const visto = puntaje > LIMITE, sobre = aMonto(yo.y) > META, antes = dice.dataset.estado, estado = visto ? "visto" : sobre ? "logrado" : "chico";
    const mas = Math.min(99, Math.floor((comunes.filter((c) => c < puntaje).length / comunes.length) * 100));
    dice.dataset.estado = estado;
    if (antes !== estado) cambio = performance.now();
    dice.textContent = visto ? `Detectado. Es más raro que el ${mas}% de los pagos.` : sobre ? "Se le escapó: pasó como uno más. Por eso un solo control nunca basta." : `No llama la atención, pero es muy chico. Prueba con más de ${pesos(META)}.`;
  };
  [hora, monto].forEach((i) => i.addEventListener("input", leer));
  const px = (x) => L + x * (W - L - 12), py = (y) => H - 34 - y * (H - 50);
  const mover = (e) => {
    const q = tela.getBoundingClientRect(), x = (e.clientX - q.left - L) / (W - L - 12), y = (H - 34 - (e.clientY - q.top)) / (H - 50);
    hora.value = Math.max(0, Math.min(1, x)) * 1000; monto.value = Math.max(0, Math.min(1, y)) * 1000; leer();
  };
  let toma = false;
  tela.addEventListener("pointerdown", (e) => { toma = true; tela.setPointerCapture(e.pointerId); mover(e); });
  tela.addEventListener("pointermove", (e) => { if (toma) mover(e); });
  ["pointerup", "pointercancel"].forEach((e) => tela.addEventListener(e, () => { toma = false; }));

  lienzo(tela, (w, h) => {
    W = w; H = h; L = w < 600 ? 56 : 70; celda = w < 600 ? 12 : 18;
    mapa = []; // el terreno que vigila el detector: más claro, más sospechoso
    for (let y = 16; y < H - 34; y += celda) for (let x = L; x < W - 12; x += celda) {
      const s = rareza((x + celda / 2 - L) / (W - L - 12), (H - 34 - y - celda / 2) / (H - 50)) / LIMITE;
      mapa.push({ x, y, s });
    }
  }, (g, w, h, t) => {
    const mx = px(yo.x), my = py(yo.y);
    mapa.forEach((c) => {
      const raro = Math.min(1, Math.max(0, (c.s - 0.55) / 2.2)), d = Math.hypot(c.x - mx, c.y - my), onda = quieto.matches ? 0 : Math.max(0, 1 - Math.abs(d - (t - cambio) * 0.6) / 60) * Math.max(0, 1 - (t - cambio) / 1200);
      const l = celda * Math.min(1, 0.12 + raro * 0.62 + onda * 0.5);
      g.fillStyle = c.s > 1 ? "#33447f" : "#1c2a60"; if (onda > 0.3) g.fillStyle = dice.dataset.estado === "visto" ? "#f5c542" : "#8199ec";
      g.fillRect(c.x + (celda - l) / 2, c.y + (celda - l) / 2, l, l);
    });
    g.font = letra(400, 13); g.fillStyle = "#c9d2f0"; g.textBaseline = "middle"; g.textAlign = "right";
    [[1e4, "$10 mil"], [1e5, "$100 mil"], [1e6, "$1 millón"], [1e7, "$10 mill."]].forEach(([v, n]) => g.fillText(w < 600 ? n.replace("$100 mil", "100 mil").replace("$10 mil", "10 mil").replace("$1 millón", "1 mill.").replace("$10 mill.", "10 mill.") : n, L - 8, Math.max(20, py((Math.log10(v) - MIN) / (MAX - MIN)))));
    g.textAlign = "center"; [0, 6, 12, 18].forEach((x) => g.fillText(`${x}:00`, Math.max(L + 16, px(x / 24)), h - 14));
    const ym = py((Math.log10(META) - MIN) / (MAX - MIN)); g.setLineDash([6, 6]); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, ym); g.lineTo(w - 12, ym); g.stroke(); g.setLineDash([]);
    const vecinos = [...PAGOS].sort((a, b) => Math.hypot((a.x - yo.x) * 1.6, a.y - yo.y) - Math.hypot((b.x - yo.x) * 1.6, b.y - yo.y)).slice(0, K), visto = dice.dataset.estado === "visto";
    g.strokeStyle = visto ? "#f5c542" : "#a9bbf5"; g.lineWidth = 1.5; vecinos.forEach((v) => { g.beginPath(); g.moveTo(mx, my); g.lineTo(px(v.x), py(v.y)); g.stroke(); });
    PAGOS.forEach((p) => { g.fillStyle = vecinos.includes(p) ? "#fff" : "#8199ec"; g.fillRect(px(p.x) - 3, py(p.y) - 3, 6, 6); });
    const s = 11 + (quieto.matches ? 0 : Math.sin(t / 260) * 1.5);
    g.fillStyle = "#0c1432"; g.fillRect(mx - s - 4, my - s - 4, s * 2 + 8, s * 2 + 8); g.fillStyle = visto ? "#f5c542" : "#fff"; g.fillRect(mx - s, my - s, s * 2, s * 2);
    const izq = mx > w - 90; g.font = letra(700, 15); g.textAlign = izq ? "right" : "left"; const n = "Tu pago", a = g.measureText(n).width, x = mx + (izq ? -1 : 1) * (s + 10);
    g.fillStyle = "#0c1432"; g.fillRect(izq ? x - a - 4 : x - 4, my - 11, a + 8, 22); g.fillStyle = "#fff"; g.fillText(n, x, my + 1);
  });
  leer();
  // Al llegar, el pago pasea solo por el mapa. No muestra dónde falla el control: eso es el juego
  const suave = (k) => k * k * (3 - 2 * k), voz = () => dice.setAttribute("aria-live", "polite");
  solo(tela, async (espera) => {
    dice.setAttribute("aria-live", "off");
    for (const [x, y] of [[660, 330], [420, 640], [130, 760], [900, 880]]) {
      const a = +hora.value, b = +monto.value;
      for (let k = 1; k <= 48; k++) { hora.value = a + (x - a) * suave(k / 48); monto.value = b + (y - b) * suave(k / 48); leer(); await espera(16); }
      await espera(850);
    }
    voz();
  }, voz);
})();
