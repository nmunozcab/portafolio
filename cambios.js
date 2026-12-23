// ¿Encuentras los 4 cambios? Dos cortes de la misma planilla: tú contra la comparación automática.
(() => {
  const { quieto, alLlegar } = Base;
  const FILAS = 5, COLUMNAS = 4, CAMBIOS = 4, $ = (s) => document.querySelector(s);
  const antesEl = $("#corte-antes"), hoyEl = $("#corte-hoy"), dice = $("#cambios-dice"), reloj = $("#cambios-tiempo"), van = $("#cambios-van"), maquina = $("#cambios-maquina");
  const n = (a, b) => a + Math.floor(Math.random() * (b - a)), miles = (v) => (v === null ? "vacío" : v.toLocaleString("es-CL"));
  let antes, hoy, halladas, inicio = 0, fin = true, visto = false, relojes = [];
  const comparar = (a, b) => a.flatMap((v, i) => (v === b[i] ? [] : [i])); // esto es todo el truco
  const seg = () => Math.max(1, Math.round((performance.now() - inicio) / 1000));

  const nueva = () => {
    relojes.forEach(clearTimeout); relojes = [];
    antes = Array.from({ length: FILAS * COLUMNAS }, () => n(12000, 98999)); hoy = [...antes];
    const lugares = antes.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, CAMBIOS);
    lugares.forEach((i, k) => {
      if (k === 0) { hoy[i] = null; return; } // un dato que desapareció
      const d = String(antes[i]).split(""), p = n(1, 4);
      if (k === 1 && d[p] !== d[p + 1]) [d[p], d[p + 1]] = [d[p + 1], d[p]]; else d[p] = (+d[p] + n(1, 9)) % 10; // dígitos cruzados o cambiados
      hoy[i] = +d.join("");
    });
    halladas = new Set(); fin = false; inicio = performance.now(); maquina.disabled = false;
    antesEl.replaceChildren(...antes.map((v) => { const s = document.createElement("span"); s.textContent = miles(v); return s; }));
    hoyEl.replaceChildren(...hoy.map((v, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = miles(v); b.addEventListener("click", () => tocar(b, i)); return b; }));
    dice.textContent = "Toca en la planilla de hoy lo que no calza con la de antes."; pintar();
  };
  const marcar = (i, clase) => { hoyEl.children[i].classList.add(clase); antesEl.children[i].classList.add(clase); };
  const pintar = () => { van.textContent = `${halladas.size} de ${CAMBIOS}`; reloj.textContent = `${visto ? seg() : 0} s`; };
  const tocar = (b, i) => {
    if (fin || halladas.has(i)) return;
    if (antes[i] === hoy[i]) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); dice.textContent = `${miles(hoy[i])} está igual en las dos.`; return; }
    halladas.add(i); marcar(i, "si");
    dice.textContent = hoy[i] === null ? `Bien: el ${miles(antes[i])} desapareció.` : `Bien: decía ${miles(antes[i])} y ahora dice ${miles(hoy[i])}.`;
    pintar();
    if (halladas.size === CAMBIOS) { fin = true; maquina.disabled = true; dice.textContent = `Los encontraste todos en ${seg()} s. Eran 20 números. Imagina 20.000.`; }
  };
  maquina.addEventListener("click", () => {
    if (fin) return;
    const tuyas = halladas.size, s = seg(), lista = comparar(antes, hoy); fin = true; maquina.disabled = true; reloj.textContent = `${s} s`;
    const cerrar = () => { lista.forEach((i) => { if (!halladas.has(i)) marcar(i, "auto"); }); dice.textContent = `Tú encontraste ${tuyas} en ${s} ${s === 1 ? "segundo" : "segundos"}. La máquina, los ${CAMBIOS} de una pasada. No corrige nada: te dice dónde mirar.`; };
    if (quieto.matches) return cerrar();
    for (let i = 0; i < hoy.length; i++) relojes.push(setTimeout(() => { hoyEl.children[i].classList.add("lee"); if (lista.includes(i) && !halladas.has(i)) marcar(i, "auto"); relojes.push(setTimeout(() => hoyEl.children[i]?.classList.remove("lee"), 160)); }, i * 35));
    relojes.push(setTimeout(cerrar, hoy.length * 35 + 100));
  });
  $("#cambios-otra").addEventListener("click", nueva);
  setInterval(() => { if (!fin && visto && !document.hidden) pintar(); }, 500);
  nueva();
  alLlegar(hoyEl, () => { visto = true;
    [antesEl, hoyEl].forEach((c) => { [...c.children].forEach((x, i) => x.style.setProperty("--i", i)); c.classList.add("reparte"); setTimeout(() => c.classList.remove("reparte"), 1300); });
    if (!halladas.size) inicio = performance.now(); pintar(); });
})();
