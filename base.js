// Lo común de los proyectos: lienzo nítido, animación solo cuando se ve y azar repetible
window.Base = (() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const azar = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lienzo = (el, medir, pintar) => {
    const g = el.getContext("2d");
    let w = 0, h = 0, visible = false, corriendo = false, antes = 0;
    const paso = (t) => {
      if (!visible || document.hidden) { corriendo = false; return; }
      const dt = Math.min(50, t - antes); antes = t;
      g.clearRect(0, 0, w, h); pintar(g, w, h, t, dt);
      requestAnimationFrame(paso);
    };
    const andar = () => { if (corriendo || !visible) return; corriendo = true; antes = performance.now(); requestAnimationFrame(paso); };
    const ajustar = () => {
      const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      if (!r.width) return;
      w = r.width; h = r.height; el.width = Math.round(w * d); el.height = Math.round(h * d);
      g.setTransform(d, 0, 0, d, 0, 0); medir(w, h, g); g.clearRect(0, 0, w, h); pintar(g, w, h, performance.now(), 0);
    };
    new ResizeObserver(ajustar).observe(el);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; andar(); }).observe(el);
    document.addEventListener("visibilitychange", andar);
    document.fonts?.ready.then(ajustar);
    return { ajustar };
  };
  // Hace algo una sola vez, cuando la persona llega a esa parte
  const alLlegar = (el, hacer) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); hacer(); } }, { threshold: 0.5 }).observe(el);
  const pesos = (n) => "$" + Math.round(n).toLocaleString("es-CL");
  return { quieto, azar, lienzo, alLlegar, pesos, letra: (p, px) => `${p} ${px}px Onest, system-ui, sans-serif`, mezcla: (a, b, k) => a + (b - a) * k };
})();
