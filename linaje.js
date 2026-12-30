// ¿A quién afecta si esto falla? Recorre las dependencias hacia adelante hasta llegar a las personas.
(() => {
  const { quieto, lienzo, alLlegar } = Base;
  const NODOS = [
    ["contabilidad", "Contabilidad", 0, 0], ["banco", "Banco", 0, 1], ["web", "Pedidos web", 0, 2], ["personal", "Personal", 0, 3],
    ["conciliacion", "Conciliación", 1, 0, ["contabilidad", "banco"]], ["ventas", "Ventas del día", 1, 1.5, ["banco", "web"]], ["sueldos", "Cálculo de sueldos", 1, 3, ["personal"]],
    ["pagos", "Pago a proveedores", 2, 0, ["conciliacion"]], ["caja", "Saldo de caja", 2, 1, ["conciliacion", "ventas"]], ["despachos", "Despachos", 2, 2, ["ventas"]], ["liquidaciones", "Pago de sueldos", 2, 3, ["sueldos"]],
    ["proveedores", "proveedores", 3, 0, ["pagos"], 35], ["jefaturas", "jefaturas", 3, 1, ["caja"], 8], ["clientes", "clientes", 3, 2, ["despachos"], 240], ["trabajadores", "trabajadores", 3, 3, ["liquidaciones"], 120]
  ].map(([id, nombre, capa, fila, de = [], gente = 0]) => ({ id, nombre, capa, fila, de, gente }));
  const por = Object.fromEntries(NODOS.map((n) => [n.id, n]));
  const LINEAS = NODOS.flatMap((n) => n.de.map((d) => ({ a: por[d], b: n, fase: Math.random() })));
  // A cuántos pasos queda cada parte de la que falló
  const alcance = (id) => {
    const d = new Map([[id, 0]]), cola = [id];
    while (cola.length) { const x = cola.shift(); NODOS.forEach((n) => { if (n.de.includes(x) && !d.has(n.id)) { d.set(n.id, d.get(x) + 1); cola.push(n.id); } }); }
    return d;
  };
  const personas = (d) => NODOS.reduce((s, n) => s + (d.has(n.id) ? n.gente : 0), 0);

  const zona = document.querySelector(".mapa"), tela = zona.querySelector("canvas"), dice = document.querySelector("#linaje-dice");
  const PASO = quieto.matches ? 0 : 420;
  let falla = null, golpe = new Map(), inicio = 0, relojes = [];
  NODOS.forEach((n) => {
    n.el = document.createElement(n.gente ? "span" : "button");
    if (n.gente) { const b = document.createElement("b"); b.textContent = n.gente; n.el.append(b, " " + n.nombre); } else n.el.textContent = n.nombre;
    n.el.className = n.gente ? "gente" : "parte";
    if (!n.gente) { n.el.type = "button"; n.el.setAttribute("aria-pressed", "false"); n.el.addEventListener("click", () => { parar(); romper(falla === n.id ? null : n.id); }); }
    zona.append(n.el);
  });
  const parar = () => { relojes.forEach(clearTimeout); relojes = []; };
  const lista = (n, uno, varios) => (n ? `${n} ${n === 1 ? uno : varios}` : "");
  const romper = (id, texto) => {
    falla = id; golpe = id ? alcance(id) : new Map(); inicio = performance.now();
    NODOS.forEach((n) => {
      const d = golpe.get(n.id);
      n.el.classList.toggle("falla", n.id === id);
      n.el.classList.toggle("tocada", d > 0);
      n.el.style.transitionDelay = d ? d * PASO + "ms" : "0ms";
      if (!n.gente) n.el.setAttribute("aria-pressed", n.id === id);
    });
    if (!id) { dice.textContent = "Todo funciona. Toca una parte para hacerla fallar."; return; }
    const partes = [...golpe.keys()].filter((k) => k !== id && !por[k].gente).length;
    const grupos = NODOS.filter((n) => n.gente && golpe.has(n.id)).map((n) => `${n.gente} ${n.nombre}`);
    dice.textContent = texto || `Si falla ${por[id].nombre}, ${partes ? `se ${partes === 1 ? "detiene" : "detienen"} ${lista(partes, "parte más", "partes más")} y ` : ""}lo notan ${personas(golpe)} personas: ${grupos.join(", ").replace(/, ([^,]*)$/, " y $1")}.`;
  };
  // Prueba todas las fallas y se queda con la que afecta a más personas
  document.querySelector("#critico").addEventListener("click", () => {
    parar();
    const pruebas = NODOS.filter((n) => !n.gente), mejor = pruebas.map((n) => [n, personas(alcance(n.id))]).sort((a, b) => b[1] - a[1])[0];
    const fin = () => romper(mejor[0].id, `Probé las ${pruebas.length} fallas posibles. La más delicada es ${mejor[0].nombre}: la notarían ${mejor[1]} personas. Por ahí conviene partir.`);
    if (quieto.matches) return fin();
    pruebas.forEach((n, i) => relojes.push(setTimeout(romper, i * 260, n.id, `Probando: ${n.nombre}…`)));
    relojes.push(setTimeout(fin, pruebas.length * 260 + 200));
  });
  document.querySelector("#reparar").addEventListener("click", () => { parar(); romper(null); });

  let acostado, cuadro, ancho;
  const medir = (w, h) => {
    acostado = w >= 860;
    // En el celular el mapa puede ser bajo: la gente va en cuadros más chicos y las partes se reparten lo que queda
    const bajo = !acostado && h < 420, tramo = (h - 101) / 3, filas = bajo ? [25, 25 + tramo, 25 + tramo * 2, h - 76] : [0.07, 0.31, 0.55, 0.73].map((k) => k * h);
    NODOS.forEach((n) => {
      // En pantallas anchas avanza hacia el lado; en el teléfono, hacia abajo
      const c = acostado ? [0.09, 0.36, 0.62, 0.86][n.capa] * w : ((n.fila + 0.5) / 4) * w;
      const f = acostado ? ((n.fila + 0.5) / 4) * h : filas[n.capa];
      n.x = c; n.y = f - (acostado && n.gente ? 34 : 0);
      n.el.style.left = n.x + "px"; n.el.style.top = n.y + "px";
    });
    // Si el mapa es bajo, la gente va en más columnas para no tapar el nombre siguiente
    [cuadro, ancho] = bajo ? [4, Math.floor((w / 4 - 8) / 4)] : !acostado ? [5.5, Math.floor((w / 4 - 8) / 5.5)] : h < 510 ? [6, 36] : [9, 24];
  };
  const llegada = (n) => (!n.gente ? n : acostado ? { x: n.x - 122, y: n.y } : { x: n.x, y: n.y - 24 }); // la línea termina antes del texto
  const curva = (l, k) => { // punto k (0 a 1) de la línea entre dos partes
    const u = 1 - k, a = l.a, b = llegada(l.b), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const p = acostado ? [[a.x, a.y], [mx, a.y], [mx, b.y], [b.x, b.y]] : [[a.x, a.y], [a.x, my], [b.x, my], [b.x, b.y]];
    const q = [u * u * u, 3 * u * u * k, 3 * u * k * k, k * k * k];
    return [0, 1].map((e) => p.reduce((s, v, i) => s + v[e] * q[i], 0));
  };
  lienzo(tela, medir, (g, w, h, t) => {
    const t1 = t - inicio;
    LINEAS.forEach((l) => {
      const d = golpe.get(l.a.id), rota = d !== undefined, k = rota ? (PASO ? Math.max(0, Math.min(1, t1 / PASO - d)) : 1) : 0;
      const trazo = (de, a, color, ancho) => { g.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = curva(l, de + ((a - de) * i) / 24); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = color; g.lineWidth = ancho; g.stroke(); };
      trazo(0, 1, "#33447f", 2);
      if (k > 0) trazo(0, k, "#f5c542", 4);
      if (!quieto.matches && k < 1) for (let i = 0; i < 5; i++) { // los datos que van pasando
        const q = (t / 2600 + l.fase + i / 5) % 1;
        if (q < k) continue;
        const [x, y] = curva(l, q); g.fillStyle = "#a9bbf5"; g.fillRect(x - 3, y - 3, 6, 6);
      }
    });
    NODOS.filter((n) => n.gente).forEach((n) => { // cada cuadro es una persona
      const d = golpe.get(n.id), porFila = ancho, x0 = acostado ? n.x - (porFila * cuadro) / 2 : n.x - (porFila * cuadro) / 2, y0 = n.y + 22;
      for (let i = 0; i < n.gente; i++) {
        const c = i % porFila, f = Math.floor(i / porFila), llega = d === undefined ? 0 : PASO ? Math.max(0, Math.min(1, (t1 - d * PASO - (c + f) * 14) / 260)) : 1;
        const s = (cuadro - 2) * (1 + (quieto.matches ? 0 : Math.sin(llega * Math.PI) * 0.7));
        g.fillStyle = llega > 0.5 ? "#f5c542" : "#8199ec";
        g.fillRect(x0 + c * cuadro + (cuadro - 2 - s) / 2, y0 + f * cuadro + (cuadro - 2 - s) / 2, s, s);
      }
    });
  });
  romper(null);
  alLlegar(zona, () => { if (!falla) romper("banco"); });
})();
