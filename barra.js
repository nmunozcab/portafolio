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
  const enfocar = () => secciones.forEach((s) => {
    const c = s.querySelector(".cabeza")?.getBoundingClientRect(), r = s.getBoundingClientRect(), final = r.height - regla.offsetHeight;
    const foco = innerWidth >= 920 ? 0 : Math.max(0, Math.min(c ? c.bottom - r.top + 6 : final, final)); // en la portada, la lista
    s.style.setProperty("--foco", -Math.round(foco) + "px");
  });
  new ResizeObserver(enfocar).observe(regla); addEventListener("resize", enfocar); addEventListener("load", enfocar);
  const mira = new ResizeObserver(enfocar); secciones.forEach((s) => mira.observe(s));
})();
