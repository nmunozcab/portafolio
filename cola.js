// ¿Dónde se atasca el trabajo? Simula solicitudes que pasan por cuatro etapas y se acumulan donde falta gente.
(() => {
  const { quieto, azar, lienzo } = Base;
  const ancha = matchMedia("(min-width: 920px)");
  const LLEGA = 6, TOTAL = 8, RITMO = 9; // minutos entre solicitudes, personas disponibles, minutos simulados por segundo
  const ETAPAS = [["Ingreso", 5, 1], ["Revisión", 16, 1], ["Aprobación", 9, 2], ["Pago", 5, 1]].map(([nombre, dura, gente]) => ({ nombre, dura, gente, cola: [], en: [], uso: [] }));
  const r = azar(5), lista = document.querySelector(".etapas"), tela = document.querySelector("#g-cola"), dice = document.querySelector("#cola-dice"), libres = document.querySelector("#libres"), auto = document.querySelector("#automatizar"), tiempo = document.querySelector("#espera"), hechas = document.querySelector("#hechas");
  let reloj = 0, proxima = 0, cuantas = 0, salen = [], W, H, l;
  // Con automatización, 7 de cada 10 revisiones son simples y toman un minuto
  const duracion = (e) => (e === ETAPAS[1] && auto.checked ? 0.7 * 1 + 0.3 * e.dura : e.dura);
  const cadaHora = (e) => (e.gente * 60) / duracion(e);

  // Personas que podrían irse sin que se junte trabajo
  const sobran = (e) => (e.cola.length ? 0 : Math.max(0, e.gente - Math.ceil((60 / LLEGA / 60) * duracion(e))));
  const datos = () => ETAPAS.forEach((e) => { const s = sobran(e), t = `${Math.floor(cadaHora(e))} por hora${s ? `, ${s === 1 ? "sobra 1" : `sobran ${s}`}` : ""}`; if (e.dato.textContent !== t) e.dato.textContent = t; });

  ETAPAS.forEach((e) => {
    const li = document.createElement("li");
    li.innerHTML = `<div><b>${e.nombre}</b><span></span></div><div class="mas-menos"><button type="button" aria-label="Quitar una persona de ${e.nombre}">−</button><output aria-label="Personas en ${e.nombre}"></output><button type="button" aria-label="Agregar una persona a ${e.nombre}">+</button></div>`;
    e.li = li; e.dato = li.querySelector("span"); e.sale = li.querySelector("output"); [e.menos, e.mas] = li.querySelectorAll("button");
    e.menos.addEventListener("click", () => { e.gente--; actualizar(); }); e.mas.addEventListener("click", () => { e.gente++; actualizar(); });
    lista.append(li);
  });
  const actualizar = () => {
    const usadas = ETAPAS.reduce((s, e) => s + e.gente, 0), quedan = TOTAL - usadas, entra = 60 / LLEGA;
    ETAPAS.forEach((e) => { e.sale.textContent = e.gente; e.menos.disabled = e.gente < 2; e.mas.disabled = quedan < 1; });
    libres.textContent = quedan;
    datos();
    const lenta = [...ETAPAS].sort((a, b) => cadaHora(a) - cadaHora(b))[0], atasco = cadaHora(lenta) < entra;
    ETAPAS.forEach((e) => e.li.classList.toggle("atasco", atasco && e === lenta));
    const demas = ETAPAS.find((e) => e !== lenta && sobran(e));
    dice.textContent = atasco ? `El atasco está en ${lenta.nombre}: llegan ${entra} por hora y alcanza para ${Math.floor(cadaHora(lenta))}.${demas ? ` En ${demas.nombre} ${sobran(demas) === 1 ? "sobra 1 persona" : `sobran ${sobran(demas)} personas`}: llévalas donde se junta el trabajo.`.replace("persona: llévalas", "persona: llévala") : ""}` : `Ahora fluye: llegan ${entra} por hora y todas las etapas dan abasto.`;
  };
  auto.addEventListener("change", actualizar);
  document.querySelector("#reiniciar").addEventListener("click", () => { [1, 1, 2, 1].forEach((g, i) => { ETAPAS[i].gente = g; ETAPAS[i].cola = []; ETAPAS[i].en = []; }); auto.checked = false; salen = []; cuantas = 0; actualizar(); precalentar(); });

  const avanzar = (m) => {
    reloj += m;
    while (reloj >= proxima) { ETAPAS[0].cola.push({ x: -20, y: null }); proxima += LLEGA * (0.5 + r()); }
    ETAPAS.forEach((e, i) => {
      e.en = e.en.filter((s) => {
        if (s.fin > reloj) return true;
        if (i < 3) ETAPAS[i + 1].cola.push(s); else { cuantas++; salen.push(s); }
        return false;
      });
      while (e.en.length < e.gente && e.cola.length) {
        const s = e.cola.shift(), simple = e === ETAPAS[1] && auto.checked && r() < 0.7;
        // Toma el trabajo quien lleva más rato sin hacer nada
        const libre = Array.from({ length: e.gente }, (_, p) => p).filter((p) => !e.en.some((x) => x.p === p));
        if (!libre.length) { e.cola.unshift(s); break; }
        s.p = libre.sort((a, b) => (e.uso[a] ?? -1) - (e.uso[b] ?? -1))[0]; e.uso[s.p] = reloj;
        s.ini = reloj; s.fin = reloj + (simple ? 1 : e.dura * (0.7 + r() * 0.6)); e.en.push(s);
      }
    });
  };
  const precalentar = () => { for (let i = 0; i < 260; i++) avanzar(1); }; // parte con la jornada ya andando
  // Lo que tardaría una solicitud que llega ahora: atender a las que tiene delante y pasar por las cuatro etapas
  const demora = () => Math.round(ETAPAS.reduce((s, e) => s + (e.cola.length * duracion(e)) / e.gente + duracion(e), 0) / 5) * 5;
  const horas = (m) => (m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`);

  lienzo(tela, (w, h) => { W = w; H = h; l = w < 600 ? 10 : 15; }, (g, w, h, t, dt) => {
    if (dt) avanzar((dt / 1000) * RITMO * (quieto.matches ? 0.4 : 1));
    tiempo.textContent = horas(demora()); datos(); hechas.textContent = cuantas;
    const alto = h / 4, bajo = !ancha.matches && alto < 110, desde = ancha.matches ? 12 : bajo ? 47 : 62, // en pantallas angostas, la cola va debajo de su etapa
      ir = (s, x, y) => { if (s.y === null) { s.y = y; } const k = quieto.matches ? 1 : 1 - 0.86 ** (dt / 16.7); s.x += (x - s.x) * k; s.y += (y - s.y) * k; };
    const puesto = l * 2.1, filas = Math.max(2, Math.floor((alto - desde - 8) / (l + 3)));
    ETAPAS.forEach((e, i) => {
      const y0 = i * alto + desde, atasco = e.li.classList.contains("atasco");
      for (let k = 0; k < Math.max(e.gente, ...e.en.map((x) => x.p + 1)); k++) { // cada puesto es una persona trabajando
        const porFila = bajo ? TOTAL : 3, c = k % porFila, f = Math.floor(k / porFila), x = c * (puesto + 6), y = y0 + f * (puesto + 6), s = e.en.find((x) => x.p === k);
        g.strokeStyle = "#14204a"; g.lineWidth = 2; g.globalAlpha = s ? 1 : 0.5; g.setLineDash(s ? [] : [4, 4]); g.strokeRect(x + 1, y + 1, puesto - 2, puesto - 2); g.setLineDash([]); g.globalAlpha = 1;
        if (s) { const p = Math.min(1, (reloj - s.ini) / (s.fin - s.ini)); g.fillStyle = "#14204a"; g.globalAlpha = 0.25; g.fillRect(x + 2, y + (puesto - 2) * (1 - p) + 1, puesto - 4, (puesto - 4) * p); g.globalAlpha = 1; ir(s, x + (puesto - l) / 2, y + (puesto - l) / 2); g.fillRect(s.x, s.y, l, l); }
      }
      const x1 = bajo ? (puesto + 6) * Math.max(3, e.gente) + 12 : puesto * 3 + 28, caben = Math.floor((w - x1 - 44) / (l + 3)) * filas;
      e.cola.forEach((s, k) => {
        const m = Math.min(k, caben - 1); ir(s, x1 + Math.floor(m / filas) * (l + 3), y0 + (m % filas) * (l + 3));
        g.fillStyle = atasco ? "#fff" : "#3654c4"; if (atasco) { g.fillStyle = "#14204a"; g.fillRect(s.x - 1.5, s.y - 1.5, l + 3, l + 3); g.fillStyle = "#fff"; } g.fillRect(s.x, s.y, l, l);
      });
      if (e.cola.length > caben) { g.fillStyle = "#14204a"; g.font = Base.letra(700, 14); g.textAlign = "right"; g.fillText(`+${e.cola.length - caben}`, w, y0 + 14); }
      if (i && ancha.matches) { g.fillStyle = "#14204a"; g.globalAlpha = 0.25; g.fillRect(0, i * alto, w, 1); g.globalAlpha = 1; }
    });
    salen = salen.filter((s) => { ir(s, w + 30, h - alto / 2); g.fillStyle = "#14204a"; g.fillRect(s.x, s.y, l, l); return s.x < w; });
  });
  actualizar(); precalentar();
})();
