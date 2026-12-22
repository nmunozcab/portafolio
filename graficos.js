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
      g.fillStyle = "#16224f";
      for (const c of e.carriles || []) { g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, 10); g.fill(); }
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
        const px = ancho < 480 ? 12 : 13;
        g.font = letra(px, 700);
        const w = g.measureText(b.nombre).width + 10;
        g.fillStyle = TINTA; g.beginPath(); g.roundRect(x - w / 2, y - 11, w, 22, 6); g.fill();
        texto({ t: b.nombre, x, y, px, color: "#fff", peso: 700 });
      }
    };

    const cuadro = (t) => {
      if (!visible || document.hidden || quieto.matches) { corriendo = false; return; }
      const pasos = Math.min(4, Math.max(1, Math.round((t - antes) / 16.7)));
      antes = t;
      for (let s = 0; s < pasos; s++) for (const cubos of bloques.values()) for (const p of cubos) {
        if (armado) {
          const fx = p.suelto ? Math.sin(t / 900 + p.r * 40) * 3 : 0, fy = p.suelto ? Math.cos(t / 1100 + p.q * 40) * 3 : 0;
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

  // Auditorías: la foto anterior y la de hoy, registro por registro
  const auditoria = (w, h) => {
    const completa = $("completa").checked, fila = (h - 38) / 4, alto = Math.min(36, fila - 10), bw = Math.min(150, w * 0.25);
    const xa = w < 480 ? 58 : 84, xb = w - bw - 18, medio = (xa + bw + xb) / 2;
    const s = { bloques: [], huecos: [], ejes: [], textos: [{ t: "Antes", x: xa + bw / 2, y: 16 }, { t: "Hoy", x: xb + bw / 2, y: 16 }] };
    registros.forEach(([id, antes], i) => {
      const hoy = $("hoy" + i).value, r = completa ? comparar(antes, hoy) : "En pausa", ojo = ["Cambió", "Falta", "Nuevo"].includes(r), y = 32 + fila * i, cy = y + alto / 2;
      const ficha = (lado, x, estado, color) => {
        const falta = estado === NADA;
        if (falta) s.huecos.push({ x, y, w: bw, h: alto });
        s.bloques.push({ id: id + lado, nombre: estado, cols: 20, filas: 6, x, y, w: bw, h: alto, suelto: falta, color: falta ? POLVO : color });
      };
      ficha("a", xa, antes, BIEN);
      ficha("b", xb, completa ? hoy : NADA, ojo ? OJO : BIEN);
      s.textos.push({ t: id, x: 14, y: cy, lado: "left", color: TEXTO }, { t: r, x: medio, y: cy, color: ojo ? "#f5c542" : SUAVE, peso: ojo ? 700 : 600 });
      s.ejes.push({ x1: xa + bw + 10, y1: cy, x2: medio - 34, y2: cy }, { x1: medio + 34, y1: cy, x2: xb - 6, y2: cy });
    });
    s.ejes = s.ejes.filter((l) => l.x2 > l.x1 + 4);
    return s;
  };

  // Comunidades: conciliación; cada transferencia viaja del banco a la cuota que paga
  const pagos = (w, h) => {
    const fila = (h - 38) / 3, alto = Math.min(52, fila - 14), bw = Math.min(110, w * 0.215), y = (i) => 34 + fila * i;
    const xc = w * (w < 480 ? 0.52 : 0.6), pila = [0, 0, 0], borde = w * (w < 480 ? 0.3 : 0.36);
    const asignada = (id) => cuotas.indexOf($(id).value);
    const bloques = ["T-1", "T-2"].map((id, i) => {
      const n = asignada(id), b = { id, nombre: id, cols: 14, filas: 8, w: bw, h: alto };
      if (n < 0) return { ...b, x: 14, y: y(i), color: OJO };
      const lugar = pila[n]++;
      return { ...b, x: xc + lugar * (bw + 10), y: y(n), color: lugar ? OJO : BIEN };
    });
    bloques.push({ id: "copia", nombre: "Repetida", cols: 14, filas: 8, x: 14, y: y(2), w: bw, h: alto, color: APAGADO });
    return {
      bloques,
      huecos: [...["T-1", "T-2"].flatMap((id, i) => (asignada(id) < 0 ? [] : [{ x: 14, y: y(i), w: bw, h: alto }])), ...cuotas.map((_, i) => ({ x: xc, y: y(i), w: bw, h: alto }))],
      ejes: [{ x1: borde, y1: 12, x2: borde, y2: h - 12 }],
      textos: [{ t: "Banco", x: 14, y: 16, lado: "left" }, { t: "Cuotas", x: xc, y: 16, lado: "left" },
        ...cuotas.flatMap((c, i) => [{ t: c, x: xc - 12, y: y(i) + alto / 2 - 9, lado: "right", color: TEXTO, peso: 700 },
          { t: ["Falta", "Pagada", "De más"][pila[i]], x: xc - 12, y: y(i) + alto / 2 + 9, lado: "right", px: 12, color: pila[i] === 1 ? SUAVE : "#f5c542" }])]
    };
  };

  // Radar: un filtro; cruza solo lo que llega al mínimo y no está repetido
  const radar = (w, h) => {
    const minimo = +$("umbral").value, vistos = new Set(), fila = (h - 38) / 4, alto = Math.min(38, fila - 9), bw = Math.min(180, w * 0.4), medio = w / 2;
    let pasan = 0;
    const bloques = temas.map(([tema, puntos], i) => {
      const repetido = vistos.has(tema), pasa = !repetido && puntos >= minimo; vistos.add(tema);
      return { id: "n" + i, nombre: `${tema.split(" ")[0]} ${puntos}`, cols: 22, filas: 5, w: bw, h: alto,
        x: pasa ? w - bw - 14 : 14, y: 32 + fila * (pasa ? pasan++ : i), color: pasa ? OJO : repetido ? APAGADO : BIEN };
    });
    return { bloques, corte: { x1: medio, y1: 28, x2: medio, y2: h - 10 },
      textos: [{ t: "Llegan", x: 14, y: 16, lado: "left" }, { t: `Mínimo ${minimo}`, x: medio, y: 16, color: TEXTO, peso: 700 }, { t: "Para revisar", x: w - 14, y: 16, lado: "right" }] };
  };

  // Agentes: tablero kanban; cada tarjeta avanza de columna según lo que ya cumplió
  const kanban = (w, h) => {
    const m = w < 480 ? 6 : 10, cw = (w - m * 5) / 4, fila = (h - 48) / 3, alto = Math.min(56, fila - 10), pila = [0, 0, 0, 0];
    const nombres = ["Revisión", "Pruebas", "Por aprobar", "Listo"], x = (i) => m + i * (cw + m);
    return {
      carriles: nombres.map((_, i) => ({ x: x(i), y: 34, w: cw, h: h - 44 })),
      textos: nombres.map((t, i) => ({ t, x: x(i) + cw / 2, y: 18, px: w < 480 ? 12 : 13, color: i === 2 ? "#f5c542" : SUAVE })),
      bloques: tareas.map(([nombre], i) => {
        const n = etapa(i);
        return { id: nombre, nombre, cols: 14, filas: 8, x: x(n) + 6, y: 44 + fila * pila[n]++, w: cw - 14, h: alto, color: n === 2 ? OJO : BIEN };
      })
    };
  };

  const todos = [["g-aud", auditoria], ["g-pagos", pagos], ["g-radar", radar], ["g-mesa", kanban]].map(([id, f]) => crear($(id), f));
  const refrescar = () => todos.forEach((f) => f());
  document.addEventListener("input", refrescar);
  document.fonts?.load(letra(13), "Aá").then(refrescar, () => {});
})();
