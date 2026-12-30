// "Escríbeme": abre una ventana con dos opciones, abrir el correo o copiar la dirección.
// El mismo archivo se usa en la tarjeta y en el portafolio. Se activa con cualquier [data-escribeme]
(() => {
  const correo = window.TARJETA?.correo || "nmzcab@gmail.com";
  const estilo = document.createElement("style");
  estilo.textContent = `
#escribeme{width:min(420px,calc(100vw - 32px));max-width:none;margin:auto;padding:28px 24px 24px;border:0;border-radius:0;background:#fff;color:#14204a;font:400 1rem/1.5 Onest,system-ui,sans-serif;text-align:left;box-shadow:0 0 0 2px #14204a,12px 12px 0 #f5c642}
#escribeme::backdrop{background:rgba(12,20,50,.72)}
#escribeme h2{margin:0;padding:0;color:inherit;font-size:2.25rem;line-height:1;font-weight:700;letter-spacing:-.04em}
#escribeme p{margin:12px 0 20px;color:inherit;font-size:1.0625rem;overflow-wrap:anywhere;user-select:all}
#escribeme :is(a,button){display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin:10px 0 0;padding:0 16px;border:2px solid #14204a;border-radius:0;background:#fff;color:#14204a;font:650 1.0625rem/1.2 Onest,system-ui,sans-serif;text-decoration:none;cursor:pointer}
#escribeme a{background:#14204a;color:#fff}
#escribeme :is(a,button):hover{background:#f5c642;color:#14204a}
#escribeme :focus-visible{outline:3px solid #3654c4;outline-offset:3px}
#escribeme form{margin:0}
#escribeme form button{border-color:transparent;text-decoration:underline;text-underline-offset:.25em}
#escribeme[open]{animation:escribeme .35s cubic-bezier(.2,.8,.2,1)}
@keyframes escribeme{from{opacity:0;transform:translateY(24px)}}
@media(prefers-reduced-motion:reduce){#escribeme[open]{animation:none}}`;
  const caja = document.createElement("dialog");
  caja.id = "escribeme";
  caja.setAttribute("aria-labelledby", "t-escribeme");
  caja.innerHTML = '<h2 id="t-escribeme">Escríbeme</h2><p></p><a>Abrir mi correo</a><button type="button" aria-live="polite">Copiar dirección</button><form method="dialog"><button>Cerrar</button></form>';
  document.head.append(estilo);
  document.body.append(caja);
  const copiar = caja.querySelector("button");
  caja.querySelector("p").textContent = correo;
  caja.querySelector("a").href = `mailto:${correo}`;
  copiar.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(correo); copiar.textContent = "Dirección copiada"; }
    catch { getSelection().selectAllChildren(caja.querySelector("p")); copiar.textContent = "Selecciónala arriba y cópiala"; }
  });
  caja.addEventListener("click", (e) => { if (e.target === caja) caja.close(); });
  document.querySelectorAll("[data-escribeme]").forEach((b) => b.addEventListener("click", () => { copiar.textContent = "Copiar dirección"; caja.showModal(); }));
})();
