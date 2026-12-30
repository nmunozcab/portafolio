// Barra que te sigue: aparece al pasar la portada y se esconde mientras escribes
(() => {
  const barra = document.querySelector(".barra"), portada = document.querySelector("header");
  let paso = false, escribe = false;
  const ver = () => barra.classList.toggle("visible", paso && !escribe);
  new IntersectionObserver(([e]) => { paso = !e.isIntersecting && e.boundingClientRect.top < 0; ver(); }).observe(portada);
  new IntersectionObserver(([e]) => barra.classList.toggle("sola", e.isIntersecting), { rootMargin: "0px 0px -25%" }).observe(document.querySelector(".destinos")); // al final queda solo el botón de subir
  const esTexto = (e) => e.target.matches?.("input[type=text],[contenteditable=true]");
  addEventListener("focusin", (e) => { escribe = esTexto(e); ver(); });
  addEventListener("focusout", () => { escribe = false; ver(); });
  barra.querySelector("button").addEventListener("click", () => { scrollTo({ top: 0 }); document.querySelector(".accesos a").focus({ preventScroll: true }); });
})();

// El telón: al ir a mis otras páginas se cierra, y ellas abren con el mismo color
(() => {
  const telon = document.querySelector(".telon");
  document.querySelectorAll('a[href^="https://nmunoz.cl/"]').forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    telon.querySelector("b").textContent = (a.querySelector("b") || a).textContent.trim() || "Inicio";
    telon.classList.add("cerrado");
    setTimeout(() => { location.href = a.href; }, 950);
  }));
  addEventListener("pageshow", (e) => { if (e.persisted) telon.classList.remove("cerrado"); });
})();

// Pausa en el celular: el ejemplo no cabe con su título, así que se detiene donde se ve el dibujo
(() => {
  const regla = document.createElement("i"), secciones = [...document.querySelectorAll(".pausa>*")];
  regla.style.cssText = "position:absolute;top:0;width:0;height:100svh;visibility:hidden"; document.body.append(regla);
  const puestos = new Map();
  // Primero mide todo y después escribe solo lo que cambió: mezclarlo trababa el deslizamiento
  const enfocar = () => {
    const alto = regla.offsetHeight, ancho = innerWidth;
    const focos = secciones.map((s) => {
      if (ancho >= 920) return 0;
      const c = s.querySelector(".cabeza")?.getBoundingClientRect(), r = s.getBoundingClientRect(), final = r.height - alto;
      return Math.round(Math.max(0, Math.min(c ? c.bottom - r.top + 6 : final, final))); // en la portada, la lista
    });
    secciones.forEach((s, i) => { if (puestos.get(s) !== focos[i]) { puestos.set(s, focos[i]); s.style.setProperty("--foco", -focos[i] + "px"); } });
  };
  // Sin "resize": en el celular salta cada vez que se esconde la barra del navegador
  new ResizeObserver(enfocar).observe(regla); addEventListener("load", enfocar);
  const mira = new ResizeObserver(enfocar); secciones.forEach((s) => mira.observe(s));
})();

// Llegar a un ejemplo desde un enlace: salta directo y corrige mientras la página termina de armarse.
// El salto suave del navegador a veces se cortaba a medio camino y dejaba a la persona en la portada
(() => {
  let turno = 0;
  const soltar = () => { turno++; };
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach((e) => addEventListener(e, soltar, { capture: true, passive: true }));
  const llegar = (hash) => {
    const caja = hash.length > 1 && document.getElementById(hash.slice(1))?.closest(".pausa");
    if (!caja) return;
    const mio = ++turno, fin = performance.now() + 1500;
    const ajustar = () => {
      if (mio !== turno) return; // la persona ya tomó el control
      const falta = caja.getBoundingClientRect().top;
      if (Math.abs(falta) > 1) scrollTo({ top: scrollY + falta, behavior: "instant" });
      if (performance.now() < fin) setTimeout(ajustar, 50);
    };
    ajustar();
  };
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", () => setTimeout(() => llegar(a.hash))));
  if (performance.getEntriesByType("navigation")[0]?.type === "navigate") { llegar(location.hash); addEventListener("load", () => { if (turno < 2) llegar(location.hash); }); }
})();
