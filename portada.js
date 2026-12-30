// Portada: miles de cubos sueltos que arman en 3D las ideas del portafolio.
// Al tocarla pasa al siguiente. Con "reducir movimiento" se ve quieta.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const AZUL = "#14204a", CLARO = "#3d4f94", LUZ = "#ffffff"; // sobre la portada amarilla
  // La mitad de atrás de cada figura se pinta más oscura, para dar volumen
  const SOMBRA = { [AZUL]: "#4a5178", [CLARO]: "#6a759f", [LUZ]: "#e2d2a0" };
  const LADO = 240;
  const trazo = (c, d, ancho) => { c.lineWidth = ancho; c.stroke(new Path2D(d)); };
  const punto = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  // Las ideas del portafolio: parte azul y parte blanca, en un cuadro de 100 x 100
  const FIGURAS = [
    [(c) => { c.lineWidth = 5; [[14, 20, 50, 34], [14, 78, 50, 34], [14, 78, 50, 76], [50, 34, 86, 16], [50, 34, 86, 52], [50, 76, 86, 86]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }); [[14, 20], [14, 78], [50, 76], [86, 86]].forEach(([x, y]) => c.fillRect(x - 10, y - 10, 20, 20)); }, (c) => [[50, 34], [86, 16], [86, 52]].forEach(([x, y]) => c.fillRect(x - 11, y - 11, 22, 22))], // una falla que avanza
    [(c) => { c.lineWidth = 8; c.stroke(new Path2D("M8 12H92V70H46L26 90V70H8Z")); }, (c) => [[26, 44, 14], [44, 34, 24], [62, 24, 34]].forEach(([x, y, h]) => c.fillRect(x, y, 13, h))], // pregunta que se vuelve gráfico
    [(c) => [[12, 40], [34, 30], [56, 22], [78, 32]].forEach(([y, w]) => c.fillRect(4, y, w, 11)), (c) => trazo(c, "M36 54L54 80L95 16", 14)], // registros revisados
    [(c) => { c.lineWidth = 11; c.beginPath(); c.arc(50, 50, 42, 0, 7); c.stroke(); }, (c) => { trazo(c, "M66 36C62 24 36 24 36 38C36 52 66 47 66 62C66 77 38 77 34 64", 9); trazo(c, "M50 17V83", 7); }], // pago
    [(c) => c.fill(new Path2D("M6 34H94L60 66V94H40V66Z")), (c) => [[22, 18, 8], [44, 10, 7], [62, 20, 8], [82, 11, 7]].forEach(([x, y, r]) => punto(c, x, y, r))], // filtro
    [(c) => [3, 36, 69].forEach((x) => { c.lineWidth = 4; c.strokeRect(x, 8, 28, 84); }), (c) => [[8, 14], [8, 38], [8, 62], [41, 14], [41, 38], [74, 14]].forEach(([x, y]) => c.fillRect(x, y, 18, 18))] // kanban
  ];

  const muestrear = (dibujar) => {
    if (!dibujar) return [];
    const c = Object.assign(document.createElement("canvas"), { width: LADO, height: LADO }).getContext("2d", { willReadFrequently: true });
    c.scale(LADO / 100, LADO / 100);
    dibujar(c);
    const px = c.getImageData(0, 0, LADO, LADO).data, lista = [];
    for (let i = 3, n = 0; i < px.length; i += 4, n++) if (px[i] > 128) lista.push([(n % LADO) / LADO - 0.5, Math.floor(n / LADO) / LADO - 0.5]);
    return lista;
  };

  // Elige n puntos bien repartidos: de varios al azar, se queda con el de la zona menos ocupada
  const sembrar = (p, n) => {
    const Z = Math.max(8, Math.round(Math.sqrt((n * LADO * LADO) / p.length))), uso = new Uint16Array(Z * Z), salida = new Array(n);
    for (let i = 0; i < n; i++) {
      let mejor = 0, menos = Infinity, zona = 0;
      for (let k = 0; k < 8; k++) {
        const j = Math.floor(Math.random() * p.length);
        const z = Math.floor((p[j][1] + 0.5) * Z) * Z + Math.floor((p[j][0] + 0.5) * Z);
        if (uso[z] < menos) { menos = uso[z]; mejor = j; zona = z; }
      }
      uso[zona]++;
      salida[i] = mejor;
    }
    return salida;
  };

  const crear = (lienzo, figuras, encuadre) => {
    const g = lienzo.getContext("2d");
    const puntos = figuras.map(([a, b]) => [muestrear(a), muestrear(b)]);
    let ancho, alto, cx, cy, tam, total, grande;
    let x, y, z, vx, vy, vz, tx, ty, tz, fuerza, lado, sx, sy, sp; // posición, velocidad, destino y proyección
    let actual = 0, orden = false, corriendo = false, visible = false, antes = 0;
    let giro = 0, ry = 0, rx = 0; // giro: vuelta completa al cambiar; ry y rx: inclinación
    const puntero = { x: -999, y: -999, dentro: false };

    const corte = () => { const [a, b] = puntos[actual]; return b.length ? Math.round((total * a.length) / (a.length + b.length)) : 0; };

    const apuntar = () => {
      const [a, b] = puntos[actual], k = corte(), fondo = tam * 0.17;
      const repartir = (p, de, hasta) => {
        const n = hasta - de, elegidos = sembrar(p, n);
        for (let i = 0; i < n; i++) {
          const q = p[elegidos[i]];
          tx[de + i] = (q[0] + Math.random() / LADO) * tam;
          ty[de + i] = (q[1] + Math.random() / LADO) * tam;
          tz[de + i] = (Math.random() - 0.5) * fondo;
        }
      };
      if (k) { repartir(a, 0, k); repartir(b, k, total); } else repartir(a, 0, total);
    };

    const proyectar = () => {
      const a = ry + giro, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(rx), sb = Math.sin(rx), foco = tam * 2.4;
      for (let i = 0; i < total; i++) {
        const X = x[i] * ca + z[i] * sa, Z0 = z[i] * ca - x[i] * sa;
        const Y = y[i] * cb - Z0 * sb, Z = Z0 * cb + y[i] * sb;
        const s = foco / Math.max(foco * 0.3, foco + Z);
        sx[i] = cx + X * s; sy[i] = cy + Y * s; sp[i] = s;
      }
    };

    const pintar = () => {
      proyectar();
      g.clearRect(0, 0, ancho, alto);
      const acento = figuras[actual][2] || LUZ, k = corte();
      const a = k || Math.floor(total * 0.62), b = k || Math.floor(total * 0.88);
      const grupos = [[0, a, AZUL], [a, b, CLARO], [b, total, acento]];
      for (const atras of [true, false]) for (const [de, hasta, color] of grupos) {
        g.fillStyle = atras ? SOMBRA[color] : color;
        for (let i = de; i < hasta; i++) if (sp[i] < 0.985 === atras) {
          const l = lado[i] * sp[i];
          g.fillRect(sx[i] - l / 2, sy[i] - l / 2, l, l);
        }
      }
    };

    const quieta = () => { if (!total) return; x.set(tx); y.set(ty); z.set(tz); giro = 0; ry = -0.2; rx = 0.08; pintar(); };

    const medir = () => {
      const r = lienzo.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      if (!r.width || (r.width === ancho && r.height === alto)) return;
      ancho = r.width; alto = r.height;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      grande = innerWidth >= 920;
      ({ cx, cy, tam } = encuadre(ancho, alto, grande));
      const n = grande ? 3600 : 1900;
      if (n !== total) {
        total = n;
        [x, y, z, vx, vy, vz, tx, ty, tz, fuerza, lado, sx, sy, sp] = Array.from({ length: 14 }, () => new Float32Array(total));
        for (let i = 0; i < total; i++) {
          x[i] = Math.random() * ancho - cx; y[i] = Math.random() * alto - cy; z[i] = (Math.random() - 0.5) * tam * 1.6;
          vx[i] = (Math.random() - 0.5) * 8; vy[i] = (Math.random() - 0.5) * 8;
          fuerza[i] = 0.018 + Math.random() * 0.05;
          lado[i] = (grande ? 2.6 : 1.9) + Math.random() * (grande ? 3.4 : 2);
        }
      }
      apuntar();
      if (quieto.matches) quieta(); else pintar();
    };

    let bajo = false, previo = scrollY;
    const cuadro = (t) => {
      if (!visible || document.hidden || quieto.matches) { corriendo = false; return; }
      const pasos = Math.min(5, Math.max(1, Math.round((t - antes) / 16.7)));
      antes = t;
      const radio = grande ? 120 : 64;
      if (bajo) { // al bajar, los cuadros se quedan un poco atrás. Una vez por cuadro, no por aviso
        bajo = false;
        const delta = Math.max(-60, Math.min(60, scrollY - previo)); previo = scrollY;
        for (let i = 0; i < total; i++) vy[i] -= delta * 0.05 * Math.random();
      }
      // Se inclina hacia el mouse; sin mouse, se mece sola
      const metaY = puntero.dentro ? Math.max(-0.75, Math.min(0.75, ((puntero.x - cx) / ancho) * 1.5)) : Math.sin(t / 1500) * 0.5;
      const metaX = puntero.dentro ? Math.max(-0.45, Math.min(0.45, (-(puntero.y - cy) / alto) * 0.9)) : Math.sin(t / 2100) * 0.16;
      for (let s = 0; s < pasos; s++) {
        giro *= 0.945;
        ry += ((orden ? metaY : 0) - ry) * 0.07;
        rx += ((orden ? metaX : 0) - rx) * 0.07;
        for (let i = 0; i < total; i++) {
          if (orden) {
            vx[i] = (vx[i] + (tx[i] - x[i]) * fuerza[i]) * 0.86;
            vy[i] = (vy[i] + (ty[i] - y[i]) * fuerza[i]) * 0.86;
            vz[i] = (vz[i] + (tz[i] - z[i]) * fuerza[i]) * 0.86;
          } else {
            vx[i] += Math.sin(y[i] / 90 + t / 600) * 0.12;
            vy[i] += Math.cos(x[i] / 90 + t / 700) * 0.12;
            if ((x[i] < -cx && vx[i] < 0) || (x[i] > ancho - cx && vx[i] > 0)) vx[i] *= -1;
            if ((y[i] < -cy && vy[i] < 0) || (y[i] > alto - cy && vy[i] > 0)) vy[i] *= -1;
          }
          const dx = sx[i] - puntero.x, dy = sy[i] - puntero.y, d = dx * dx + dy * dy;
          if (d < radio * radio) {
            const r = Math.sqrt(d) || 1, f = (1 - r / radio) * 3;
            vx[i] += (dx / r) * f; vy[i] += (dy / r) * f; vz[i] -= f * 1.4;
          }
          x[i] += vx[i]; y[i] += vy[i]; z[i] += vz[i];
        }
      }
      pintar();
      requestAnimationFrame(cuadro);
    };
    const andar = () => {
      if (corriendo || !visible || quieto.matches) return;
      corriendo = true; antes = performance.now(); previo = scrollY;
      requestAnimationFrame(cuadro);
    };

    const estallar = (px, py, potencia) => {
      if (quieto.matches) return;
      for (let i = 0; i < total; i++) {
        const dx = sx[i] - px, dy = sy[i] - py, r = Math.hypot(dx, dy) || 1, f = potencia * (0.4 + Math.random()) * Math.exp(-r / 420);
        vx[i] += (dx / r) * f; vy[i] += (dy / r) * f; vz[i] += (Math.random() - 0.5) * potencia * 1.6;
      }
      andar();
    };
    const celebrar = () => { giro = Math.PI * 2; estallar(cx, cy, grande ? 30 : 18); };

    const mostrar = (n) => {
      if (n === actual) return;
      const sentido = n > actual ? 1 : -1;
      actual = n;
      if (!total) return;
      apuntar();
      if (quieto.matches) { quieta(); return; }
      giro = Math.PI * 2 * sentido;
      estallar(cx, cy, grande ? 30 : 18);
    };

    const mover = (e) => {
      const r = lienzo.getBoundingClientRect();
      puntero.x = e.clientX - r.left; puntero.y = e.clientY - r.top;
      puntero.dentro = puntero.y > 0 && puntero.y < alto;
    };
    const soltar = () => { puntero.x = puntero.y = -999; puntero.dentro = false; };
    addEventListener("pointermove", mover, { passive: true });
    addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") soltar(); });
    addEventListener("pointercancel", soltar);
    document.documentElement.addEventListener("pointerleave", soltar);
    lienzo.addEventListener("pointerdown", (e) => { mover(e); estallar(puntero.x, puntero.y, 30); });

    addEventListener("scroll", () => {
      bajo = visible && !quieto.matches;
    }, { passive: true });

    new ResizeObserver(medir).observe(lienzo);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) return;
      andar();
      if (!orden) setTimeout(() => { if (!orden) { orden = true; giro = -Math.PI * 2; } }, 700);
    }, { threshold: 0.25 }).observe(lienzo);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) andar(); });
    quieto.addEventListener("change", () => { if (quieto.matches) quieta(); else andar(); });

    medir();
    return { mostrar, celebrar };
  };

  const lienzo = document.querySelector(".portada");
  const portada = crear(lienzo, FIGURAS, (w, h, grande) => ({
    cx: w * (grande ? 0.75 : 0.5), cy: h * 0.5, tam: grande ? Math.min(w * 0.34, h * 0.7) : Math.min(w * 0.8, h * 0.8)
  }));
  // Una vuelta de presentación y vuelve a la primera; después, manda quien toca
  let n = 0;
  const ver = (k) => { n = k % FIGURAS.length; portada.mostrar(n); };
  const guion = quieto.matches ? [] : [1, 2, 3, 4, 5, 6].map((k) => setTimeout(ver, 800 + k * 3200, k));
  lienzo.addEventListener("click", () => { guion.forEach(clearTimeout); ver(n + 1); });
})();
