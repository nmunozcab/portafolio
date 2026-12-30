// ¿Qué vale la pena leer hoy? Mientras más te sirve un titular, más cerca del centro queda.
(() => {
  const { quieto, alLlegar, lienzo, letra, mezcla } = Base;
  const TEMAS = { Datos: /\b(datos?|planillas?|tableros?|sql)\b/, IA: /\b(ia|asistentes?|chatbots?)\b/, Auditoría: /\b(auditor\w*|controles|control|revision\w*)\b/, Seguridad: /\b(claves?|fraudes?|estafas?|respaldos?)\b/, Impuestos: /\b(iva|impuestos?|renta|facturas?)\b/, Fútbol: /\b(gol|partidos?|hinchas?|arqueros?)\b/ };
  // Titulares inventados: texto y hace cuántos días salió
  const NOTAS = [["Cómo un asistente de IA ordenó diez mil planillas", 0], ["Asistente de IA ordenó diez mil planillas en una noche", 0], ["Cinco controles simples para detectar fraudes", 1], ["Guía corta: datos limpios antes de usar IA", 2], ["El arquero que estudia los datos de cada penal", 0], ["Facturas repetidas: un control que se hace solo", 1], ["Claves débiles, el problema de siempre", 3], ["Auditores aprenden SQL y ahorran horas", 0], ["Lo que cambia en la declaración de renta", 1], ["Chatbots que inventan: por qué hace falta revisión", 2], ["Hinchas arman tablero con los goles del barrio", 4], ["Respaldos: la prueba que nadie hace", 1], ["Estafas con facturas falsas: tres señales", 0], ["Auditoría continua con datos y asistentes", 5], ["IVA explicado en cuatro dibujos", 6], ["Partido suspendido por un perro muy hábil", 0], ["Tres recetas con zapallo", 0], ["Tableros que nadie mira y cómo arreglarlos", 3]].map(([t, dias], i) => ({ t, dias, a: i * 2.399 + 0.4, r: 1, visto: 0 }));
  const plano = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const palabras = (t) => new Set(plano(t).match(/[a-z]{4,}/g));
  NOTAS.forEach((n, i) => { // temas de cada titular, y si cuenta lo mismo que uno anterior
    n.temas = Object.keys(TEMAS).filter((k) => TEMAS[k].test(plano(n.t)));
    const a = palabras(n.t); n.igual = NOTAS.slice(0, i).find((m) => { const b = palabras(m.t), c = [...a].filter((x) => b.has(x)).length; return c / (a.size + b.size - c) > 0.5; });
  });
  const $ = (s) => document.querySelector(s), tela = $("#g-radar"), lista = $("#lecturas"), dice = $("#radar-dice"), gusta = new Set(["Datos", "IA"]);
  const cuando = (d) => (d === 0 ? "es de hoy" : d === 1 ? "es de ayer" : `es de hace ${d} días`), y = (l) => l.join(", ").replace(/, ([^,]*)$/, (_, u) => (/^i/i.test(u) ? " e " : " y ") + u);
  let orden = [], elegida = null, W, H, R, cx, cy;
  const calcular = () => {
    NOTAS.forEach((n) => { n.si = n.temas.filter((k) => gusta.has(k)); n.p = n.igual || !n.si.length ? 0 : Math.min(99, 45 + n.si.length * 20 - n.dias * 5 + (n.si.length > 1 ? 10 : 0)); n.puesto = 0; });
    orden = NOTAS.filter((n) => n.p).sort((a, b) => b.p - a.p); orden.slice(0, 3).forEach((n, i) => { n.puesto = i + 1; });
    lista.replaceChildren(...orden.slice(0, 3).map((n) => { const li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span"); b.textContent = n.t; s.textContent = `Habla de ${y(n.si.map((k) => (k === "IA" ? k : k.toLowerCase())))} y ${cuando(n.dias)}.`; li.append(b, s); return li; }));
    const rep = NOTAS.filter((n) => n.igual).length; elegida = null;
    dice.textContent = !gusta.size ? "Elige al menos un tema." : `De ${NOTAS.length} titulares, ${orden.length === 1 ? "1 te sirve" : `${orden.length} te sirven`}. ${rep === 1 ? "Uno se descartó por repetido." : ""}`;
    if (quieto.matches) ajustar?.();
  };
  let ajustar;
  Object.keys(TEMAS).forEach((k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = k; b.setAttribute("aria-pressed", gusta.has(k)); b.addEventListener("click", () => { gusta.has(k) ? gusta.delete(k) : gusta.add(k); b.setAttribute("aria-pressed", gusta.has(k)); calcular(); }); $("#gustos").append(b); });
  const meta = (n) => (n.p ? mezcla(0.86, 0.17, (n.p - 30) / 65) : 0.98), lugar = (n) => [cx + Math.cos(n.a) * n.r * R, cy + Math.sin(n.a) * n.r * R];
  tela.addEventListener("click", (e) => {
    const q = tela.getBoundingClientRect(), d = NOTAS.map((n) => { const [a, b] = lugar(n); return [Math.hypot(a - (e.clientX - q.left), b - (e.clientY - q.top)), n]; }).sort((a, b) => a[0] - b[0])[0];
    if (d[0] > 36) return; elegida = d[1];
    dice.textContent = `${elegida.t}: ${elegida.igual ? "repetido, ya está otro que cuenta lo mismo" : elegida.p ? `${elegida.p} puntos de 100` : "no es de tus temas"}.`;
  });
  ajustar = lienzo(tela, (w, h) => { W = w; H = h; R = Math.min(w, h) / 2 - 16; cx = w / 2; cy = h / 2; }, (g, w, h, t, dt) => {
    const giro = quieto.matches ? -0.9 : (t / 1100) % 6.2832;
    g.lineWidth = 1.5; g.strokeStyle = "#42559c";
    g.fillStyle = "#1b2a63"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    if (!quieto.matches) for (let i = 0; i < 26; i++) { g.globalAlpha = 0.2 * (1 - i / 26); g.fillStyle = "#8199ec"; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, giro - (i + 1) * 0.04, giro - i * 0.04); g.fill(); }
    g.globalAlpha = 1; [0.35, 0.67, 1].forEach((k) => { g.beginPath(); g.arc(cx, cy, R * k, 0, 7); g.stroke(); });
    g.fillStyle = "#fff"; g.fillRect(cx - 6, cy - 6, 12, 12);
    g.textAlign = "center"; g.textBaseline = "middle";
    [...NOTAS].sort((a, b) => a.p - b.p).forEach((n) => {
      n.r = quieto.matches || !dt ? meta(n) : n.r + (meta(n) - n.r) * (1 - 0.93 ** (dt / 16.7));
      const [a, b] = lugar(n), d = (((giro - n.a) % 6.2832) + 6.2832) % 6.2832, brillo = quieto.matches ? 0 : Math.max(0, 1 - d / 1.2), top = n.puesto, l = (top ? (R < 130 ? 21 : 30) : n.p ? 15 : 9) + brillo * 4;
      g.fillStyle = top ? "#f5c542" : n.p ? "#a9bbf5" : "#5469b5"; g.fillRect(a - l / 2, b - l / 2, l, l);
      if (n === elegida) { g.strokeStyle = "#fff"; g.lineWidth = 2; g.strokeRect(a - l / 2 - 5, b - l / 2 - 5, l + 10, l + 10); }
      if (top) { g.fillStyle = "#14204a"; g.font = letra(700, R < 130 ? 14 : 18); g.fillText(top, a, b + 1); }
    });
  }).ajustar;
  calcular();
  // Al llegar, los titulares salen del centro y cada uno busca su lugar
  alLlegar(tela, () => { if (!quieto.matches) NOTAS.forEach((n) => { n.r = 0; }); });
})();
