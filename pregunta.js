// Pregúntale a tus datos: pasa una frase en español a una consulta y la calcula aquí mismo. Reglas, no IA.
(() => {
  const { quieto, azar, lienzo, pesos, letra, solo, teclear } = Base;
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const LISTAS = { region: ["Norte", "Centro", "Sur"], producto: ["Café", "Té", "Pan", "Queso"], canal: ["Web", "Tienda"], anio: [2025, 2026], mes: MESES };
  const r = azar(21), elegir = (l, p) => { let x = r() * p.reduce((a, b) => a + b); return l[p.findIndex((q) => (x -= q) < 0)]; };
  const VENTAS = Array.from({ length: 1200 }, () => { // ventas ficticias
    const anio = elegir([2025, 2026], [5, 7]), mes = elegir(MESES, [6, 5, 7, 7, 9, 11, 11, 9, 8, 7, 7, 13]), region = elegir(LISTAS.region, [4, 9, 5]);
    const producto = elegir(LISTAS.producto, region === "Sur" ? [3, 6, 5, 4] : [8, 3, 5, 4]), canal = elegir(LISTAS.canal, anio === 2026 ? [6, 5] : [3, 7]), unidades = 1 + Math.floor(r() * 9);
    return { anio, mes, region, producto, canal, unidades, monto: unidades * { Café: 6900, Té: 4200, Pan: 2500, Queso: 8900 }[producto] };
  });
  const plano = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const NOMBRE = { region: "región", producto: "producto", canal: "canal", mes: "mes", anio: "año" };

  const entender = (frase) => {
    const t = plano(frase).replace(/[¿?¡!.,]/g, " ").replace(/\s+/g, " ").trim(), hay = (e) => e.test(t);
    const q = { medida: "suma", campo: "monto", por: null, filtros: [], orden: null };
    let entendio = false;
    if (hay(/\b(promedio|ticket|media)\b/)) { q.medida = "promedio"; entendio = true; }
    else if (hay(/\b(unidades|cantidad|cuant[oa]s)\b/)) { q.campo = "unidades"; entendio = true; }
    else if (hay(/\b(vent|vend|monto|plata|factur|ingres|gan)/)) entendio = true;
    const PALABRAS = { region: /\b(region(es)?|zonas?|donde)\b/, producto: /\b(productos?|que se vend\w+|que vend\w+)\b/, canal: /\b(canal(es)?)\b/, mes: /\b(mes(es)?|mensual\w*|cuando)\b/, anio: /\b(anos?|anual\w*)\b/ };
    for (const [c, e] of Object.entries(PALABRAS)) if (!q.por && hay(e)) q.por = c;
    for (const [c, valores] of Object.entries(LISTAS)) {
      const v = valores.filter((x) => hay(new RegExp(`\\b${plano(x)}s?\\b`)));
      if (v.length > 1) { q.por = c; q.filtros.push([c, v]); } else if (v.length) q.filtros.push([c, v]);
    }
    q.filtros = q.filtros.filter(([c, v]) => !(c === q.por && v.length === 1));
    if (hay(/\b(menos|peor|menor|baj[oa])\b/)) q.orden = "ASC"; else if (hay(/\b(mas|mejor|mayor|top|lider)\b/)) q.orden = "DESC";
    if (q.por || q.filtros.length) entendio = true;
    if (!q.por) q.por = ["producto", "region", "canal", "mes", "anio"].find((c) => !q.filtros.some(([f]) => f === c)), q.total = !q.orden;
    return entendio ? q : null;
  };
  const calcular = (q) => {
    const filas = VENTAS.filter((v) => q.filtros.every(([c, x]) => x.includes(v[c]))), f = q.filtros.find(([c]) => c === q.por);
    const grupos = (f ? f[1] : LISTAS[q.por]).map((n) => { const l = filas.filter((v) => v[q.por] === n), s = l.reduce((a, v) => a + v[q.campo], 0); return { n: String(n), v: q.medida === "promedio" ? (l.length ? s / l.length : 0) : s }; });
    if (q.orden && q.por !== "mes") grupos.sort((a, b) => (q.orden === "ASC" ? a.v - b.v : b.v - a.v));
    const s = filas.reduce((a, v) => a + v[q.campo], 0);
    return { grupos, filas: filas.length, total: q.medida === "promedio" ? (filas.length ? s / filas.length : 0) : s };
  };
  const sql = (q) => {
    const m = `${q.medida === "promedio" ? "AVG" : "SUM"}(${q.campo})`, c = (x) => (x === "anio" ? "año" : x);
    const w = q.filtros.map(([k, v]) => { const l = v.map((x) => (typeof x === "number" ? x : `'${x}'`)); return l.length > 1 ? `${c(k)} IN (${l.join(", ")})` : `${c(k)} = ${l[0]}`; });
    return `SELECT ${c(q.por)}, ${m}\nFROM ventas${w.length ? `\nWHERE ${w.join("\n  AND ")}` : ""}\nGROUP BY ${c(q.por)}${q.orden && q.por !== "mes" ? `\nORDER BY ${m} ${q.orden}` : ""};`;
  };

  const forma = document.querySelector("#preguntar"), campo = document.querySelector("#frase"), codigo = document.querySelector("#consulta-sql"), dice = document.querySelector("#respuesta"), tela = document.querySelector("#g-pregunta");
  const valor = (q, v) => (q.campo === "unidades" && q.medida === "suma" ? Math.round(v).toLocaleString("es-CL") : pesos(v));
  let dato = null, W = 0, H = 0, cubos = [], rotulos = [], reloj;
  const escribir = (texto) => {
    clearInterval(reloj);
    const pinta = (k) => { codigo.innerHTML = texto.slice(0, k).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\b(SELECT|FROM|WHERE|AND|GROUP BY|ORDER BY|SUM|AVG|IN|ASC|DESC)\b/g, "<b>$1</b>"); };
    if (quieto.matches) return pinta(texto.length);
    let k = 0; reloj = setInterval(() => { k += 3; pinta(k); if (k >= texto.length) clearInterval(reloj); }, 16);
  };
  const armar = () => {
    if (!dato || !W) return;
    const { q, res } = dato, n = res.grupos.length, ranura = W / n, base = H - 34, techo = 30, max = Math.max(...res.grupos.map((x) => x.v), 1);
    const l = W < 600 ? 7 : 10, cols = Math.max(1, Math.min(W < 600 ? 10 : 18, Math.floor((ranura * 0.78) / l))), filas = Math.floor((base - techo) / l), unidad = max / (cols * filas);
    const metas = [], mejor = q.orden ? (q.orden === "ASC" ? Math.min : Math.max)(...res.grupos.map((x) => x.v)) : null;
    rotulos = [];
    res.grupos.forEach((x, i) => {
      const c = Math.round(x.v / unidad), x0 = i * ranura + (ranura - cols * l) / 2, gana = x.v === mejor;
      for (let k = 0; k < c; k++) metas.push({ x: x0 + (k % cols) * l, y: base - (Math.floor(k / cols) + 1) * l, gana });
      const alto = Math.ceil(c / cols) * l, corto = ranura < 74;
      rotulos.push({ t: corto ? x.n.slice(0, ranura < 27 ? 1 : 3) : x.n, x: (i + 0.5) * ranura, y: base + 17, peso: gana ? 700 : 400 });
      if (!corto) rotulos.push({ t: valor(q, x.v), x: (i + 0.5) * ranura, y: base - alto - 14, peso: 700 });
      else if (gana) rotulos.push({ t: valor(q, x.v), x: Math.max(40, Math.min(W - 40, (i + 0.5) * ranura)), y: base - alto - 14, peso: 700 });
    });
    // Los cubos se reparten de nuevo: ninguno se pierde, sobran o faltan según la respuesta
    while (cubos.length < metas.length) { const o = cubos[Math.floor(Math.random() * cubos.length)]; cubos.push({ x: o ? o.x : Math.random() * W, y: o ? o.y : Math.random() * H, a: 0, v: 0.05 + Math.random() * 0.09 }); }
    cubos.forEach((c, i) => { const m = metas[i]; c.l = l - 1.5; c.sale = !m; if (m) { c.tx = m.x; c.ty = m.y; c.gana = m.gana; } else c.ty = H + 30; if (quieto.matches) { c.x = c.tx; c.y = c.ty; c.a = 1; } });
    tela.setAttribute("aria-label", res.grupos.map((x) => `${x.n}: ${valor(q, x.v)}`).join(". "));
  };
  const preguntar = (frase) => {
    const q = entender(frase);
    if (!q) { dice.textContent = "Esa no la entendí. Prueba con ventas, unidades o promedio, por región, producto, canal, mes o año."; return; }
    const res = calcular(q); dato = { q, res };
    escribir(sql(q));
    const que = q.medida === "promedio" ? "Venta promedio" : q.campo === "unidades" ? "Unidades" : "Ventas", donde = q.filtros.filter(([c]) => c !== q.por).map(([, v]) => v.join(" y ")).join(", ");
    if (!res.filas) dice.textContent = "No hay ventas con esas condiciones.";
    else if (q.orden) { const g = [...res.grupos].sort((a, b) => (q.orden === "ASC" ? a.v - b.v : b.v - a.v))[0]; dice.textContent = `${g.n[0].toUpperCase() + g.n.slice(1)}: ${valor(q, g.v)}${donde ? ` (${donde})` : ""}.`; }
    else dice.textContent = `${que}${donde ? ` de ${donde}` : ""}: ${valor(q, res.total)}${q.medida === "promedio" ? "" : " en total"}.`;
    armar();
  };
  forma.addEventListener("submit", (e) => { e.preventDefault(); preguntar(campo.value); });
  document.querySelectorAll(".sugerencias button").forEach((b) => b.addEventListener("click", () => { campo.value = b.textContent; preguntar(b.textContent); }));
  lienzo(tela, (w, h) => { W = w; H = h; armar(); }, (g, w, h, t, dt) => {
    cubos.forEach((c) => {
      const k = 1 - (1 - c.v) ** (dt / 16.7);
      c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k; c.a += ((c.sale ? 0 : 1) - c.a) * k;
      g.globalAlpha = c.a; g.fillStyle = c.gana ? "#e2ac10" : "#3654c4"; g.fillRect(c.x, c.y, c.l, c.l);
    });
    if (dt) cubos = cubos.filter((c) => !(c.sale && c.a < 0.03));
    g.globalAlpha = 1; g.fillStyle = "#0c1432"; g.textAlign = "center"; g.textBaseline = "middle";
    rotulos.forEach((x) => { g.font = letra(x.peso, w < 600 ? 13 : 15); g.fillText(x.t, x.x, x.y); });
  });
  const EJEMPLOS = [campo.value, "Café por mes en 2026"];
  if (!quieto.matches) campo.value = "Ventas por región";
  preguntar(campo.value);
  // Al llegar, escribe y consulta sola dos ejemplos
  let actual = "";
  solo(forma, async (espera) => {
    for (actual of EJEMPLOS) { await teclear(campo, actual, espera); await espera(350); preguntar(actual); await espera(3600); }
  }, () => { if (actual && actual.startsWith(campo.value)) campo.value = actual; });
})();
