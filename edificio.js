// ¿Quién pagó y quién falta? Lee el mensaje de cada transferencia, reconoce el departamento y prende su luz.
(() => {
  const { quieto, alLlegar, pesos } = Base;
  const CUOTA = 45000, $ = (s) => document.querySelector(s);
  // Transferencias ficticias: número de operación y mensaje, tal como los escribiría la gente
  const PAGOS = [[901, "gasto comun depto 302"], [902, "Pago 1-04"], [903, "dpto 0501 marzo"], [904, "piso 6 depto 2"], [905, "GC 201"], [906, "transferencia 4.03 gracias"], [905, "GC 201"], [907, "gasto común"], [908, "D603 marzo"], [909, "101 y saludos"], [910, "pago depto 5 04"], [911, "cuota mes, depto 402"], [912, "2-02 gastos"], [913, "Dpto.601"], [914, "para la señora de administración"], [915, "piso 3 depto 4"], [916, "marzo 503"], [917, "GGCC 404"], [918, "depto 102 atrasado, perdón"], [919, "6 04"], [920, "pago 203"]];
  const leer = (t) => {
    const s = t.toLowerCase(), p = s.match(/piso\s*(\d).*?(?:depto|dpto)\D*(\d)/);
    const m = p ? [0, `${p[1]}0${p[2]}`] : s.replace(/(\d)[-. ](?=\d)/g, "$1").match(/(?:^|\D)0?([1-6]0[1-4])(?!\d)/);
    return m ? m[1] : null;
  };
  const ADENTRO = ["M8 40V26h14v14M15 26V10M8 10h14", "M30 40V28h12v12M36 28c-9-2-9-12-9-12s9 0 9 9c0-12 9-12 9-12s0 12-9 15", "M22 40c-3-12 2-16 8-16s11 4 8 16M23 24l1-7 4 5h4l4-5 1 7", "M24 40V30c0-6 12-6 12 0v10M30 25a5 5 0 1 0-.1 0"];
  const casa = $("#ventanas"), dice = $("#edificio-dice"), mensaje = $("#mensaje"), lectura = $("#lectura"), pagados = $("#pagados"), falta = $("#falta"), uno = $("#pago-uno"), todos = $("#pago-todos");
  const VENTANAS = {};
  for (let p = 6; p; p--) for (let d = 1; d < 5; d++) {
    const id = `${p}0${d}`, b = document.createElement("button");
    b.type = "button"; b.innerHTML = `<svg viewBox="0 0 50 40" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path d="${ADENTRO[(p * 3 + d) % 4]}"/></svg><span>${id}</span>`;
    b.addEventListener("click", () => tocar(id)); casa.append(b); VENTANAS[id] = b;
  }
  let k, pagaron, vistas, sueltos, reloj;
  const lista = (l) => l.join(", ").replace(/, ([^,]*)$/, " y $1");
  const pintar = () => {
    const deben = Object.keys(VENTANAS).filter((i) => !pagaron.has(i)).sort();
    Object.entries(VENTANAS).forEach(([i, b]) => { b.classList.toggle("luz", pagaron.has(i)); b.setAttribute("aria-label", `Departamento ${i}: ${pagaron.has(i) ? "pagó" : "falta"}`); });
    pagados.textContent = `${pagaron.size} de 24`; falta.textContent = pesos((24 - pagaron.size) * CUOTA);
    const termino = k >= PAGOS.length; uno.disabled = todos.disabled = termino; casa.classList.toggle("asignar", termino && sueltos > 0);
    dice.textContent = !termino ? "Cada luz prendida es un departamento que pagó." : sueltos ? `${sueltos === 1 ? "Queda 1 pago" : `Quedan ${sueltos} pagos`} sin departamento. Toca una ventana apagada para decidir de quién es.` : `Listo. Faltan ${deben.length}: ${lista(deben)}.`;
  };
  const llega = () => {
    if (k >= PAGOS.length) return;
    const [op, texto] = PAGOS[k++], id = leer(texto); mensaje.textContent = `“${texto}”`;
    if (vistas.has(op)) lectura.textContent = `Repetido: la operación ${op} ya estaba. No se cuenta dos veces.`;
    else if (!id) { sueltos++; lectura.textContent = "No dice de quién es. Queda aparte para que alguien decida."; }
    else { pagaron.add(id); lectura.textContent = `Es del ${id}. Se prende su luz.`; }
    vistas.add(op); pintar();
  };
  const tocar = (id) => {
    if (k >= PAGOS.length && sueltos && !pagaron.has(id)) { sueltos--; pagaron.add(id); mensaje.textContent = `Departamento ${id}`; lectura.textContent = "Lo asignaste tú. Queda anotado quién lo decidió."; pintar(); return; }
    dice.textContent = pagaron.has(id) ? `El ${id} pagó ${pesos(CUOTA)}.` : `El ${id} todavía debe ${pesos(CUOTA)}.`;
  };
  const parar = () => clearInterval(reloj);
  const seguir = (ms) => { parar(); if (quieto.matches) { while (k < PAGOS.length) llega(); return; } reloj = setInterval(() => { llega(); if (k >= PAGOS.length) parar(); }, ms); };
  const empezar = () => { parar(); k = 0; pagaron = new Set(); vistas = new Set(); sueltos = 0; mensaje.textContent = "Esperando el primer pago…"; lectura.textContent = ""; pintar(); };
  uno.addEventListener("click", () => { parar(); llega(); }); todos.addEventListener("click", () => seguir(160)); $("#pago-reiniciar").addEventListener("click", empezar);
  empezar(); alLlegar($(".edificio"), () => { if (!k) seguir(1300); });
})();
