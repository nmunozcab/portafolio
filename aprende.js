// Una máquina que aprende contigo: compara tu dibujo con los ejemplos que ya vio y adivina el más parecido.
(() => {
  const { quieto, azar, alLlegar } = Base, $ = (s) => document.querySelector(s), N = 16, MINIMO = 0.87;
  const pizarra = $("#pizarra"), g = pizarra.getContext("2d"), vista = $("#vista"), v = vista.getContext("2d"), lista = $("#conocidos"), dice = $("#aprende-dice"), nombre = $("#nombre-dibujo"), forma = $("#ensenar");
  // De trazos a una grilla de 16 x 16: centrada, del mismo tamaño y un poco borrosa, para que no importe el pulso
  const mirar = (trazos) => {
    const p = trazos.flat(); if (p.length < 2) return null;
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), an = Math.max(...xs) - x0, al = Math.max(...ys) - y0, l = Math.max(an, al);
    if (l < 0.06) return null;
    const m = new Float32Array(N * N), e = (N - 5) / l, dx = (N - 1 - an * e) / 2, dy = (N - 1 - al * e) / 2;
    trazos.forEach((t) => t.forEach((q, i) => {
      const a = t[Math.max(0, i - 1)], pasos = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) * e * 2));
      for (let k = 0; k <= pasos; k++) { const x = Math.round((a[0] + ((q[0] - a[0]) * k) / pasos - x0) * e + dx), y = Math.round((a[1] + ((q[1] - a[1]) * k) / pasos - y0) * e + dy); m[y * N + x] = 1; }
    }));
    // Además de dónde pasa la línea, mira hacia dónde va (4 direcciones): así una casa no se confunde con un círculo
    const f = new Float32Array(N * N * 4), paso = l / 30;
    trazos.forEach((t) => {
      const s = [t[0]]; t.forEach((q) => { let u = s.at(-1), d = Math.hypot(q[0] - u[0], q[1] - u[1]); while (d >= paso) { u = [u[0] + ((q[0] - u[0]) * paso) / d, u[1] + ((q[1] - u[1]) * paso) / d]; s.push(u); d -= paso; } });
      s.forEach((q, i) => {
        const a = s[Math.max(0, i - 3)], z = s[Math.min(s.length - 1, i + 3)]; if (a === z) return;
        const g4 = (((Math.atan2(z[1] - a[1], z[0] - a[0]) / Math.PI) * 4 + 8) % 4), k = Math.floor(g4), r4 = g4 - k, x = Math.round((q[0] - x0) * e + dx), y = Math.round((q[1] - y0) * e + dy);
        f[(k % 4) * N * N + y * N + x] += 1 - r4; f[((k + 1) % 4) * N * N + y * N + x] += r4;
      });
    });
    let b = f.map((x) => Math.min(1, x));
    for (let r = 0; r < 3; r++) { const s = new Float32Array(b.length); for (let k = 0; k < 4; k++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < N && Y < N) t += b[k * N * N + Y * N + X] * (i ? 1 : 2) * (j ? 1 : 2); } s[k * N * N + y * N + x] = t / 16; } b = s; }
    const n = Math.sqrt(b.reduce((s, x) => s + x * x, 0)) || 1;
    return { m, f: b.map((x) => x / n) };
  };
  const parecido = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const MODELOS = {
    Visto: [[[0.1, 0.55], [0.38, 0.85], [0.92, 0.12]]], Equis: [[[0.12, 0.12], [0.88, 0.88]], [[0.88, 0.12], [0.12, 0.88]]],
    Círculo: [Array.from({ length: 25 }, (_, i) => [0.5 + 0.4 * Math.cos(i * 0.2618), 0.5 + 0.4 * Math.sin(i * 0.2618)])]
  };
  const r = azar(11), torcer = (trazos, k) => { const a = (r() - 0.5) * k, sx = 1 + (r() - 0.5) * k, c = Math.cos(a), s = Math.sin(a); return trazos.map((t) => t.map(([x, y]) => { const X = (x - 0.5) * sx + (r() - 0.5) * k * 0.08, Y = y - 0.5 + (r() - 0.5) * k * 0.08; return [0.5 + X * c - Y * s, 0.5 + X * s + Y * c]; })); };
  const sabe = Object.entries(MODELOS).map(([n, t]) => ({ n, ej: Array.from({ length: 14 }, () => mirar(torcer(t, n === "Visto" ? 1.1 : 0.8)).f) }));
  const adivinar = (d) => sabe.map((c) => ({ c, s: Math.max(...c.ej.map((e) => parecido(e, d.f))) })).sort((a, b) => b.s - a.s);

  let trazos = [], dibujo = null, activo = null, L = 0, demo = 0;
  const pintar = () => {
    g.clearRect(0, 0, L, L); g.lineWidth = L * 0.045; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#f5c542";
    trazos.forEach((t) => { g.beginPath(); t.forEach(([x, y], i) => (i ? g.lineTo(x * L, y * L) : g.moveTo(x * L, y * L))); g.stroke(); });
    v.clearRect(0, 0, 160, 160); for (let i = 0; i < N * N; i++) { v.fillStyle = dibujo?.m[i] ? "#f5c542" : "#22326f"; v.fillRect((i % N) * 10, Math.floor(i / N) * 10, 9, 9); }
  };
  const filas = () => {
    lista.replaceChildren(...sabe.map((c) => {
      const b = document.createElement("button"), t = document.createElement("span"), n = document.createElement("small"), i = document.createElement("i");
      b.type = "button"; t.textContent = c.n; n.textContent = c.ej.length === 1 ? "1 ejemplo" : `${c.ej.length} ejemplos`; b.append(i, t, n); b.setAttribute("aria-label", `Era ${c.n}`); c.b = b; c.i = i;
      b.addEventListener("click", () => ensenar(c.n)); return b;
    }));
  };
  const pensar = () => {
    dibujo = mirar(trazos); pintar();
    sabe.forEach((c) => { c.i.style.scale = "0 1"; c.b.classList.remove("gana"); });
    if (!dibujo) { dice.textContent = "Dibuja un visto, una equis o un círculo. O algo que no conozca."; return; }
    const o = adivinar(dibujo); o.forEach(({ c, s }) => { c.i.style.scale = `${Math.max(0, Math.min(1, s)).toFixed(3)} 1`; });
    const [a, b] = o; if (a.s >= MINIMO) a.c.b.classList.add("gana");
    dice.textContent = a.s < MINIMO ? "Esto no lo conozco. Ponle nombre y lo aprendo." : b && a.s - b.s < 0.05 ? `¿${a.c.n} o ${b.c.n}? Tengo dudas. Toca el correcto.` : `Es ${a.c.n}. Se parece un ${Math.round(a.s * 100)}% a lo que ya vi.`;
  };
  const ensenar = (n) => {
    if (!dibujo) { dice.textContent = "Primero dibuja algo."; return; }
    let c = sabe.find((x) => x.n.toLowerCase() === n.toLowerCase()); const nuevo = !c;
    if (nuevo) { if (sabe.length >= 8) { dice.textContent = "Ya tengo ocho. Empieza de nuevo para enseñarme otros."; return; } c = { n, ej: [] }; sabe.push(c); }
    if (c.ej.length < 40) c.ej.push(dibujo.f); filas(); borrar(); dice.textContent = nuevo ? `Aprendí “${n}” con un solo ejemplo. Dibújalo otra vez y mira.` : `Anotado: ese también era ${c.n}. Dibuja otro.`;
  };
  const borrar = () => { clearInterval(demo); trazos = []; pensar(); };
  const punto = (e) => { const q = pizarra.getBoundingClientRect(); return [(e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height]; };
  let limpio = true;
  pizarra.addEventListener("pointerdown", (e) => { if (activo !== null) return; if (limpio) { borrar(); limpio = false; } activo = e.pointerId; pizarra.setPointerCapture(e.pointerId); trazos.push([punto(e)]); });
  pizarra.addEventListener("pointermove", (e) => { if (e.pointerId !== activo) return; trazos.at(-1).push(punto(e)); pensar(); });
  ["pointerup", "pointercancel"].forEach((n) => pizarra.addEventListener(n, (e) => { if (e.pointerId === activo) activo = null; }));
  $("#borrar").addEventListener("click", borrar);
  $("#olvidar").addEventListener("click", () => { sabe.length = 3; sabe.forEach((c) => { c.ej.length = 14; }); filas(); borrar(); });
  forma.addEventListener("submit", (e) => { e.preventDefault(); const n = nombre.value.trim(); if (!n) { nombre.focus(); return; } if (dibujo) nombre.value = ""; ensenar(n[0].toUpperCase() + n.slice(1)); });
  new ResizeObserver(() => { const q = pizarra.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!q.width) return; L = q.width; pizarra.width = pizarra.height = Math.round(L * d); g.setTransform(d, 0, 0, d, 0, 0); pintar(); }).observe(pizarra);
  filas(); pensar();
  alLlegar(pizarra, () => { // parte sola con un ejemplo
    if (trazos.length) return; const c = [[0.2, 0.55], [0.42, 0.78], [0.82, 0.22]], camino = [];
    for (let s = 0; s < 2; s++) for (let i = 0; i <= 14; i++) camino.push([Base.mezcla(c[s][0], c[s + 1][0], i / 14), Base.mezcla(c[s][1], c[s + 1][1], i / 14)]);
    if (quieto.matches) { trazos = [camino]; pensar(); return; }
    trazos = [[camino.shift()]]; demo = setInterval(() => { trazos[0].push(camino.shift()); pensar(); if (!camino.length) clearInterval(demo); }, 28);
  });
})();
