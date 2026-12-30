// En el celular, lo que en el computador va lado a lado se ve de a uno, con dos botones para cambiar
(() => {
  const chico = matchMedia("(max-width:719px) and (min-height:520px)"), $ = (s) => document.querySelector(s);
  let listo = false;
  const armar = () => {
    if (listo || !chico.matches) return;
    listo = true;
    [[".conversa", ["Conversa", "Lee la guía"]], [".mesa", ["El trabajo", "Observaciones"]]].forEach(([s, nombres]) => {
      const caja = $(s), fila = document.createElement("div");
      fila.className = "vistas"; fila.setAttribute("role", "group"); fila.setAttribute("aria-label", "Qué ver");
      const botones = nombres.map((n, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = n; b.setAttribute("aria-pressed", !i);
        b.addEventListener("click", () => { caja.classList.toggle("otra", !!i); botones.forEach((x, k) => x.setAttribute("aria-pressed", k === i)); });
        return b;
      });
      fila.append(...botones); caja.before(fila);
      if (s === ".mesa") { // cuántas anotó la IA
        const notas = $("#observaciones"), contar = () => { botones[1].textContent = `Observaciones (${notas.children.length})`; };
        new MutationObserver(contar).observe(notas, { childList: true }); contar();
      }
    });
  };
  armar(); chico.addEventListener("change", armar);
})();
