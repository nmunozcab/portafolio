// Gráficos hechos de cubos: llegan sueltos, se arman solos y se reordenan con cada cambio.
// Leen los mismos datos que las demos. Con "reducir movimiento" aparecen ya armados.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  // Amarillo: hay que mirarlo. Celeste: en orden. Apagado: no cuenta.
  const OJO = [245, 197, 66], BIEN = [157, 176, 236], APAGADO = [66, 80, 134], POLVO = [112, 130, 196];
  const TEXTO = "#f4f6fb", SUAVE = "#b4c0e6", GUIA = "#4a5a96", TINTA = "#0c1432";
  const letra = (px, peso = 600) => `${peso} ${px}px Onest, system-ui, sans-serif`;

  const crear = (lienzo, escena) => {
    const g = lienzo.getContext("2d");
    const bloques = new Map(); // id -> cubos que siempre le pertenecen
    const puntero = { x: -999, y: -999 };
    let ancho = 0, alto = 0, e, visible = false, armado = false, corriendo = false, antes = 0;

    const apuntar = () => {
      if (!ancho) return;
      e = escena(ancho, alto);
      for (const b of e.bloques) {
        let cubos = bloques.get(b.id);
        if (!cubos) {
          cubos = Array.from({ length: b.cols * b.filas }, () => ({
            x: Math.random() * ancho, y: Math.random() * alto, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6,
            l: 3 + Math.random() * 4, a: 0.7, c: [...b.color], k: 0.012 + Math.random() * 0.05, tono: 0.84 + Math.random() * 0.16, r: Math.random(), q: Math.random()
          }));
          bloques.set(b.id, cubos);
        }
        const w = b.w / b.cols, h = b.h / b.filas;
        cubos.forEach((p, i) => {
          p.w = w - 1; p.h = h - 1; p.color = b.color; p.suelto = b.suelto;
          p.tx = b.suelto ? b.x + p.r * b.w : b.x + ((i % b.cols) + 0.5) * w;
          p.ty = b.suelto ? b.y + p.q * b.h : b.y + (Math.floor(i / b.cols) + 0.5) * h;
        });
      }
      if (quieto.matches) {
        armado = true;
        bloques.forEach((cubos) => cubos.forEach((p) => { p.x = p.tx; p.y = p.ty; p.c = [...p.color]; p.m = 1; p.a = p.suelto ? 0.75 : 1; }));
        pintar();
      } else andar();
    };

    const texto = ({ t, x, y, px = 13, color = SUAVE, lado = "center", peso = 600 }) => {
      g.font = letra(px, peso); g.fillStyle = color; g.textAlign = lado; g.textBaseline = "middle";
      g.fillText(t, x, y);
    };

    const pintar = () => {
      g.clearRect(0, 0, ancho, alto);
      g.lineWidth = 1.5; g.strokeStyle = GUIA; g.setLineDash([4, 4]);
      for (const m of e.huecos || []) g.strokeRect(m.x, m.y, m.w, m.h);
      g.setLineDash([]);
      for (const l of e.ejes || []) { g.beginPath(); g.moveTo(l.x1, l.y1); g.lineTo(l.x2, l.y2); g.stroke(); }
      const vivos = e.bloques.map((b) => [b, bloques.get(b.id)]);
      // Dos pasadas: primero el costado oscuro del cubo, después el frente
      for (const frente of [false, true]) for (const [, cubos] of vivos) for (const p of cubos) {
        const m = p.m || 0, w = p.l + (p.w - p.l) * m, h = p.l + (p.h - p.l) * m, s = frente ? p.tono : 0.5, d = frente ? 0 : 5;
        g.globalAlpha = p.a;
        g.fillStyle = `rgb(${p.c[0] * s | 0},${p.c[1] * s | 0},${p.c[2] * s | 0})`;
        g.fillRect(p.x - w / 2 + d, p.y - h / 2 - d, w + (frente ? 0 : 1), h + (frente ? 0 : 1));
      }
      g.globalAlpha = 1;
      if (e.corte) { // línea de corte, por encima de los cubos
        g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(e.corte.x1, e.corte.y1); g.lineTo(e.corte.x2, e.corte.y2); g.stroke();
      }
      (e.textos || []).forEach(texto);
      for (const [b, cubos] of vivos) if (b.nombre && !b.suelto && armado) { // el nombre viaja con su bloque
        let x = 0, y = 0;
        for (const p of cubos) { x += p.x; y += p.y; }
        x /= cubos.length; y /= cubos.length;
        g.font = letra(13, 700);
        const w = g.measureText(b.nombre).width + 12;
        g.fillStyle = TINTA; g.beginPath(); g.roundRect(x - w / 2, y - 11, w, 22, 6); g.fill();
        texto({ t: b.nombre, x, y, color: "#fff", peso: 700 });
      }
    };

    const cuadro = (t) => {
      if (!visible || document.hidden || quieto.matches) { corriendo = false; return; }
      const pasos = Math.min(4, Math.max(1, Math.round((t - antes) / 16.7)));
      antes = t;
      for (let s = 0; s < pasos; s++) for (const cubos of bloques.values()) for (const p of cubos) {
        if (armado) {
          const fx = p.suelto ? Math.sin(t / 900 + p.r * 40) * 7 : 0, fy = p.suelto ? Math.cos(t / 1100 + p.q * 40) * 7 : 0;
          p.vx = (p.vx + (p.tx + fx - p.x) * p.k) * 0.84; p.vy = (p.vy + (p.ty + fy - p.y) * p.k) * 0.84;
        } else {
          p.vx += Math.sin(p.y / 60 + t / 600) * 0.1; p.vy += Math.cos(p.x / 60 + t / 700) * 0.1;
          if ((p.x < 0 && p.vx < 0) || (p.x > ancho && p.vx > 0)) p.vx *= -1;
          if ((p.y < 0 && p.vy < 0) || (p.y > alto && p.vy > 0)) p.vy *= -1;
        }
        const dx = p.x - puntero.x, dy = p.y - puntero.y, d = dx * dx + dy * dy;
        if (d < 1600) { const r = Math.sqrt(d) || 1, f = (1 - r / 40) * 2.4; p.vx += dx / r * f; p.vy += dy / r * f; }
        p.x += p.vx; p.y += p.vy;
        const lejos = Math.hypot(p.tx - p.x, p.ty - p.y);
        const meta = armado && !p.suelto ? Math.max(0, 1 - lejos / 60) : 0;
        p.m = (p.m || 0) + (meta - (p.m || 0)) * 0.2;
        p.a += ((p.suelto ? 0.75 : 1) - p.a) * 0.08;
        for (let i = 0; i < 3; i++) p.c[i] += (p.color[i] - p.c[i]) * 0.07;
      }
      pintar();
      requestAnimationFrame(cuadro);
    };
    const andar = () => {
      if (corriendo || !visible || quieto.matches) return;
      corriendo = true; antes = performance.now();
      requestAnimationFrame(cuadro);
    };

    new ResizeObserver(() => {
      const r = lienzo.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      if (!r.width || (r.width === ancho && r.height === alto)) return;
      ancho = r.width; alto = r.height;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      apuntar();
    }).observe(lienzo);
    new IntersectionObserver(([x]) => {
      visible = x.isIntersecting;
      if (!visible) return;
      andar();
      if (!armado) setTimeout(() => { armado = true; }, 450);
    }, { threshold: 0.4 }).observe(lienzo);
    lienzo.addEventListener("pointermove", (x) => { const r = lienzo.getBoundingClientRect(); puntero.x = x.clientX - r.left; puntero.y = x.clientY - r.top; });
    for (const n of ["pointerleave", "pointercancel", "pointerup"]) lienzo.addEventListener(n, () => { puntero.x = puntero.y = -999; });
    lienzo.addEventListener("pointerdown", (x) => { // un toque lo desarma; se vuelve a armar solo
      if (quieto.matches) return;
      const r = lienzo.getBoundingClientRect(), px = x.clientX - r.left, py = x.clientY - r.top;
      bloques.forEach((cubos) => cubos.forEach((p) => {
        const d = Math.hypot(p.x - px, p.y - py) || 1, f = 26 * (0.4 + Math.random()) * Math.exp(-d / 220);
        p.vx += (p.x - px) / d * f; p.vy += (p.y - py) / d * f;
      }));
      andar();
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) andar(); });
    quieto.addEventListener("change", apuntar);
    return apuntar;
  };

  // Columnas con bloques apilados, compartidas por dos gráficos
  const columnas = (w, h, nombres, alturaBloque) => {
    const base = h - 38, paso = (w - 32) / nombres.length, bw = Math.min(paso - 14, 104);
    return {
      base, bw, x: (i) => 16 + paso * i + (paso - bw) / 2, y: (nivel) => base - (nivel + 1) * alturaBloque - nivel * 6,
      ejes: [{ x1: 12, y1: base + 1, x2: w - 12, y2: base + 1 }],
      textos: nombres.map((t, i) => ({ t, x: 16 + paso * (i + 0.5), y: base + 20 }))
    };
  };

  // Auditorías: cada registro cae en la columna de su resultado
  const auditoria = (w, h) => {
    const alto = (h - 74) / 4, nombres = ["Cambió", "Falta", "Nuevo", "Igual"], c = columnas(w, h, nombres, alto), pila = [0, 0, 0, 0];
    const completa = $("completa").checked;
    return {
      ejes: c.ejes, textos: c.textos,
      bloques: registros.map(([id, antes], i) => {
        const r = comparar(antes, $("hoy" + i).value), n = Math.max(0, nombres.indexOf(r === "Sin datos" ? "Igual" : r));
        const b = { id, nombre: id, cols: 14, filas: 6, w: c.bw, h: alto, color: n === 3 ? BIEN : OJO };
        return completa ? { ...b, x: c.x(n), y: c.y(pila[n]++) } : { ...b, color: POLVO, suelto: true, x: 20, y: 20, w: w - 40, h: c.base - 40 };
      })
    };
  };

  // Comunidades: cada transferencia llena la cuota a la que corresponde
  const pagos = (w, h) => {
    const alto = (h - 78) / 2, c = columnas(w, h, [...cuotas, "Sin asignar"], alto), pila = [0, 0, 0, 0];
    return {
      ejes: c.ejes, textos: c.textos,
      huecos: cuotas.map((_, i) => ({ x: c.x(i), y: c.y(0), w: c.bw, h: alto })),
      bloques: ["T-1", "T-2"].map((id) => {
        const v = $(id).value, n = v ? cuotas.indexOf(v) : 3, nivel = pila[n]++;
        return { id, nombre: id, cols: 14, filas: 13, x: c.x(n), y: c.y(nivel), w: c.bw, h: alto, color: n === 3 || nivel ? OJO : BIEN };
      })
    };
  };

  // Radar: largo de la barra = puntaje; la línea blanca es el mínimo
  const radar = (w, h) => {
    const x0 = 16, largo = w - 62, fila = (h - 34) / temas.length, minimo = +$("umbral").value, vistos = new Set(), textos = [];
    const barras = temas.map(([tema, puntos], i) => {
      const repetido = vistos.has(tema); vistos.add(tema);
      const y = 26 + fila * i, fin = x0 + largo * puntos / 100;
      textos.push({ t: repetido ? `${tema} (repetido)` : tema, x: x0, y: y + 8, lado: "left" }, { t: String(puntos), x: x0 + largo + 34, y: y + fila - 20, lado: "right", color: TEXTO, peso: 700, px: 14 });
      return { id: "b" + i, cols: Math.round(puntos / 2), filas: 3, x: x0, y: y + 20, w: fin - x0, h: fila - 32, color: repetido ? APAGADO : puntos >= minimo ? OJO : BIEN };
    });
    const x = x0 + largo * minimo / 100;
    textos.push({ t: `Mínimo ${minimo}`, x: Math.min(x, w - 46), y: 12, color: TEXTO });
    return { bloques: barras, textos, corte: { x1: x, y1: 22, x2: x, y2: h - 8 } };
  };

  // Agentes: cada paso listo se vuelve sólido; el último siempre lo da una persona
  const pasos = (w, h) => {
    const rev = $("revisada").checked, pru = $("probada").checked, c = columnas(w, h, ["Propuesta", "Revisión", "Pruebas", w < 380 ? "Persona" : "Una persona"], 0);
    const listo = [true, rev, pru, rev && pru], cajas = listo.map((_, i) => { const a = (h - 66) * (0.34 + i * 0.22); return { x: c.x(i), y: c.base - a, w: c.bw, h: a }; });
    return {
      ejes: c.ejes, textos: c.textos, huecos: cajas.filter((_, i) => !listo[i]),
      bloques: cajas.map((k, i) => ({ id: "p" + i, cols: 12, filas: 7 + i * 4, ...k, suelto: !listo[i], color: !listo[i] ? POLVO : i === 3 ? OJO : BIEN }))
    };
  };

  const todos = [["g-aud", auditoria], ["g-pagos", pagos], ["g-radar", radar], ["g-mesa", pasos]].map(([id, f]) => crear($(id), f));
  const refrescar = () => todos.forEach((f) => f());
  document.addEventListener("input", refrescar);
  document.fonts?.load(letra(13), "Aá").then(refrescar, () => {});
})();
