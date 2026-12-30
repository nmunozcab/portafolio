// Cómo entra cada proyecto: título por palabras, demo que se arma en cuadritos y unión entre secciones
(() => {
  if (Base.quieto.matches) return;
  const lista = (s, d = document) => [...d.querySelectorAll(s)], obras = lista(".obra");
  const llega = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { llega.unobserve(e.target); e.target.classList.replace("espera", "llega"); } }), { rootMargin: "0px 0px -14%" });
  const preparar = (e) => { e.classList.add("espera"); llega.observe(e); };
  obras.forEach((o) => {
    const h = o.querySelector("h2");
    h.replaceChildren(...h.textContent.split(" ").flatMap((p, i) => { const s = document.createElement("span"); s.textContent = p; s.style.setProperty("--i", i); return i ? [" ", s] : [s]; }));
    preparar(o.querySelector(".cabeza"));
  });
  lista(".mapa,#mapa-pagos,#g-pregunta,#consulta-sql,.taller,.telefono,.papel,.pizarron,.cortes,.edificio,#g-radar,.hoja").forEach((e) => {
    e.classList.add("arma"); preparar(e);
    e.addEventListener("animationend", (x) => { if (x.target === e && x.animationName.startsWith("armar")) e.classList.remove("arma", "llega"); });
  });

  // Los cuadros de la sección que viene suben a medida que se baja
  const siguientes = [...obras.slice(1), document.querySelector(".despedida")], uniones = obras.map((o, i) => {
    const c = document.createElement("canvas"); c.className = "union"; c.setAttribute("aria-hidden", "true"); o.append(c);
    return { c, g: c.getContext("2d"), color: getComputedStyle(siguientes[i]).backgroundColor, azar: Array.from({ length: 300 }, Base.azar(i + 3)) };
  });
  const unir = () => uniones.forEach(({ c, g, color, azar }) => {
    const r = c.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40) return;
    const d = Math.min(devicePixelRatio || 1, 2), n = Math.ceil(r.width / (r.height / 3)), l = r.width / n;
    if (c.width !== Math.round(r.width * d)) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height); g.fillStyle = color;
    const p = Math.max(0, Math.min(0.85, ((innerHeight - r.top) / innerHeight) * 1.3));
    for (let f = 0; f < 3; f++) for (let k = 0; k < n; k++) {
      const s = Math.max(0, Math.min(1, (p - ((2 - f) * 0.24 + azar[(f * 97 + k * 7) % 300] * 0.36)) * 5)) * (l + 0.6);
      if (s) g.fillRect(k * l + (l - s) / 2, r.height - (3 - f) * l + (l - s) / 2, s, s);
    }
  });
  let pedido = 0; const pedir = () => { pedido ||= requestAnimationFrame(() => { pedido = 0; unir(); }); };
  addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir); unir();
})();
