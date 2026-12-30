// "Escríbeme": abre un formulario corto que le llega a Nicolás por correo (api/contacto.py).
// El mismo archivo se usa en la tarjeta y en el portafolio. Se activa con cualquier [data-escribeme]
(() => {
  const correo = window.TARJETA?.correo || "hola@nmunoz.cl";
  const servidor = window.TARJETA ? "/api/contacto" : "https://nmunoz.cl/api/contacto";
  const estilo = document.createElement("style");
  estilo.textContent = `
#escribeme{width:min(480px,calc(100vw - 32px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:28px 24px 20px;overflow:auto;border:0;border-radius:0;background:#fff;color:#14204a;font:400 1rem/1.5 Onest,system-ui,sans-serif;text-align:left;box-shadow:0 0 0 2px #14204a,12px 12px 0 #f5c642}
#escribeme::backdrop{background:rgba(12,20,50,.72)}
#escribeme h2{margin:0;padding:0;color:inherit;font-size:2.25rem;line-height:1;font-weight:700;letter-spacing:-.04em}
#escribeme p{max-width:none;margin:12px 0 0;padding:0;color:inherit;font-size:1rem;overflow-wrap:anywhere}
#escribeme form{margin:0}
#escribeme label{display:block;margin-top:14px;font-weight:650}
#escribeme :is(input,textarea){display:block;box-sizing:border-box;width:100%;min-height:48px;margin-top:4px;padding:10px 12px;border:2px solid #14204a;border-radius:0;background:#fff;color:#14204a;font:400 1.0625rem/1.4 Onest,system-ui,sans-serif}
#escribeme textarea{height:132px;resize:vertical}
#escribeme .trampa{position:absolute;left:-9999px}
#escribeme button{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin:16px 0 0;padding:0 16px;border:2px solid #14204a;border-radius:0;background:#14204a;color:#fff;font:650 1.0625rem/1.2 Onest,system-ui,sans-serif;cursor:pointer}
#escribeme button:hover{background:#f5c642;color:#14204a}
#escribeme button:disabled{background:#465489;border-color:#465489;color:#fff;cursor:progress}
#escribeme .cerrar{min-height:44px;margin-top:4px;border-color:transparent;background:none;color:#14204a;text-decoration:underline;text-underline-offset:.25em}
#escribeme .falla{padding:12px;background:#f5c642;font-weight:600}
#escribeme .falla a{color:inherit}
#escribeme [hidden]{display:none}
#escribeme :focus-visible{outline:3px solid #3654c4;outline-offset:2px}
#escribeme[open]{animation:escribeme .35s cubic-bezier(.2,.8,.2,1)}
@keyframes escribeme{from{opacity:0;transform:translateY(24px)}}
@media(prefers-reduced-motion:reduce){#escribeme[open]{animation:none}}`;
  const caja = document.createElement("dialog");
  caja.id = "escribeme";
  caja.setAttribute("aria-labelledby", "t-escribeme");
  caja.innerHTML = `<h2 id="t-escribeme" tabindex="-1">Escríbeme</h2><p class="nota-escribeme">Me llega directo al correo y te respondo ahí.</p>
<form><label>Tu nombre<input name="nombre" type="text" autocomplete="name" maxlength="120" required></label>
<label>Tu correo<input name="correo" type="email" autocomplete="email" maxlength="160" required></label>
<label>Tu mensaje<textarea name="mensaje" maxlength="4000" required></textarea></label>
<label class="trampa" aria-hidden="true">No llenar<input name="sitio" type="text" tabindex="-1" autocomplete="off"></label>
<p class="falla" role="alert" hidden></p><button>Enviar</button></form><button type="button" class="cerrar">Cerrar</button>`;
  document.head.append(estilo);
  document.body.append(caja);
  const $ = (s) => caja.querySelector(s);
  const form = $("form"), enviar = $("form button"), falla = $(".falla"), titulo = $("h2"), intro = $(".nota-escribeme");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (enviar.disabled) return;
    const datos = Object.fromEntries(new FormData(form));
    enviar.disabled = true; enviar.textContent = "Enviando…"; falla.hidden = true;
    try {
      const r = await fetch(servidor, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos), signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw r.status;
      form.reset(); form.hidden = true;
      titulo.textContent = "¡Gracias! Tu mensaje va en camino";
      intro.textContent = `Te respondo a ${datos.correo}.`;
      titulo.focus();
    } catch (error) { // lo escrito se queda en el formulario
      const texto = error === 400 ? "Revisa que tu correo esté bien escrito y prueba de nuevo." : error === 429 ? "Llegaron varios mensajes seguidos. Prueba de nuevo en unos minutos." : "No se pudo enviar. Prueba de nuevo o escríbeme a ";
      falla.textContent = texto;
      if (texto.endsWith(" a ")) { const a = document.createElement("a"); a.href = `mailto:${correo}`; a.textContent = correo; falla.append(a, "."); }
      falla.hidden = false;
    }
    enviar.disabled = false; enviar.textContent = "Enviar";
  });
  $(".cerrar").addEventListener("click", () => caja.close());
  document.querySelectorAll("[data-escribeme]").forEach((b) => b.addEventListener("click", () => {
    if (form.hidden) { form.hidden = false; titulo.textContent = "Escríbeme"; intro.textContent = "Me llega directo al correo y te respondo ahí."; }
    falla.hidden = true;
    caja.showModal(); $("input").focus();
  }));
})();
