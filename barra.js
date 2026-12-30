// Barra que te sigue: aparece al pasar la portada y se esconde mientras escribes
(() => {
  const barra = document.querySelector(".barra"), portada = document.querySelector("header");
  let paso = false, escribe = false;
  const ver = () => barra.classList.toggle("visible", paso && !escribe);
  new IntersectionObserver(([e]) => { paso = !e.isIntersecting && e.boundingClientRect.top < 0; ver(); }).observe(portada);
  const esTexto = (e) => e.target.matches?.("input[type=text],[contenteditable=true]");
  addEventListener("focusin", (e) => { escribe = esTexto(e); ver(); });
  addEventListener("focusout", () => { escribe = false; ver(); });
  barra.querySelector("button").addEventListener("click", () => { scrollTo({ top: 0 }); document.querySelector("header a").focus({ preventScroll: true }); });
})();

// El telón: al ir a mis otras páginas se cierra, y ellas abren con el mismo color
(() => {
  const telon = document.querySelector(".telon");
  document.querySelectorAll('a[href^="https://nicolas-munoz-cabello.vercel.app/"]').forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    telon.querySelector("b").textContent = a.textContent;
    telon.classList.add("cerrado");
    setTimeout(() => { location.href = a.href; }, 950);
  }));
  addEventListener("pageshow", (e) => { if (e.persisted) telon.classList.remove("cerrado"); });
})();
