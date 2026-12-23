// ¿Tú lo aprobarías? Llega una propuesta, decides, y después ves qué encontró la revisión.
(() => {
  const CASOS = [
    { t: "Correo a una clienta", filas: [["Mensaje", "Hola, tu saldo pendiente es $120.000."], ["Saldo en el sistema", "$120.000"], ["Destinataria", "La misma de la cuenta"]], bien: true, revisa: "El monto y la destinataria coinciden.", prueba: "El correo se ve bien en celular.", cierre: "Todo calza. Se podía enviar." },
    { t: "Reporte de ventas", filas: [["Enero", "40"], ["Febrero", "35"], ["Marzo", "30"], ["Total", "115"]], bien: false, revisa: "Los tres meses tienen respaldo.", prueba: "40 + 35 + 30 suma 105, no 115.", falla: 2, cierre: "El total no cuadra. Había que devolverlo." },
    { t: "Pago a un proveedor", filas: [["Factura", "$480.000"], ["Orden de compra", "$480.000"], ["Cuenta bancaria", "Cambió ayer, por correo"]], bien: false, revisa: "Nadie confirmó el cambio de cuenta.", falla: 1, prueba: "Factura y orden coinciden.", cierre: "Un cambio de cuenta por correo es una estafa típica. Había que devolverlo." },
    { t: "Resumen de una reunión", filas: [["Acuerdo", "Entregar el viernes"], ["En la grabación", "“Lo tenemos para el viernes”"], ["Responsable", "Aparece en el acta"]], bien: true, revisa: "El acuerdo está en la grabación.", prueba: "No falta ningún responsable.", cierre: "Tiene respaldo. Se podía aprobar." },
    { t: "Borrar 340 registros repetidos", filas: [["Encontrados", "340"], ["Criterio", "Mismo nombre"], ["Respaldo", "No hay"]], bien: false, revisa: "Dos personas pueden llamarse igual.", falla: 1, prueba: "12 de los 340 no eran repetidos.", falla2: true, cierre: "Sin respaldo no hay vuelta atrás. Había que devolverlo." }
  ];
  const $ = (s) => document.querySelector(s), hoja = $("#hoja"), dice = $("#mesa-dice"), si = $("#aprobar"), no = $("#devolver"), sigue = $("#siguiente"), avance = $("#avance");
  const el = (tag, texto, clase) => { const e = document.createElement(tag); if (texto) e.textContent = texto; if (clase) e.className = clase; return e; };
  let k = 0, notas = [];
  const pasos = () => { avance.replaceChildren(...CASOS.map((_, i) => el("i", "", notas[i] === undefined ? (i === k ? "va" : "") : notas[i] ? "bien" : "mal"))); avance.setAttribute("aria-label", `Propuesta ${Math.min(k + 1, CASOS.length)} de ${CASOS.length}`); };
  const animar = () => { hoja.classList.remove("entra"); void hoja.offsetWidth; hoja.classList.add("entra"); };
  const mostrar = () => {
    const c = CASOS[k], dl = el("dl");
    c.filas.forEach(([a, b]) => { const d = el("div"); d.append(el("dt", a), el("dd", b)); dl.append(d); });
    hoja.className = "hoja"; hoja.replaceChildren(el("h3", c.t), dl); animar();
    si.hidden = no.hidden = false; sigue.hidden = true; dice.textContent = "Míralo bien. ¿Lo apruebas o lo devuelves?"; pasos();
  };
  const decidir = (aprobo) => {
    const c = CASOS[k], acerto = aprobo === c.bien; notas[k] = acerto;
    const ul = el("ul"), fila = (quien, texto, mal) => { const li = el("li", "", mal ? "mal" : ""); li.append(el("b", quien), el("span", texto)); ul.append(li); };
    fila("Quien revisa", c.revisa, c.falla === 1); fila("Quien prueba", c.prueba, c.falla === 2 || c.falla2);
    hoja.append(ul, el("strong", aprobo ? "Aprobado" : "Devuelto", "timbre")); hoja.classList.add("decidida");
    si.hidden = no.hidden = true; sigue.hidden = false; sigue.textContent = k + 1 < CASOS.length ? "Siguiente" : "Ver resultado"; sigue.focus({ preventScroll: true });
    dice.textContent = `${acerto ? "Bien visto." : "Ojo."} ${c.cierre}`; pasos();
  };
  const cierre = () => {
    const n = notas.filter(Boolean).length; hoja.className = "hoja final";
    hoja.replaceChildren(el("h3", `Acertaste ${n} de ${CASOS.length}`), el("p", "Los asistentes de IA preparan, revisan y prueban. Pero la última palabra la tiene una persona, con la evidencia a la vista.")); animar();
    sigue.textContent = "Jugar de nuevo"; dice.textContent = n === CASOS.length ? "Ojo de auditor." : "¿Otra vuelta?"; pasos();
  };
  si.addEventListener("click", () => decidir(true)); no.addEventListener("click", () => decidir(false));
  sigue.addEventListener("click", () => { k++; if (k < CASOS.length) { mostrar(); si.focus({ preventScroll: true }); } else if (k === CASOS.length) cierre(); else { k = 0; notas = []; mostrar(); si.focus({ preventScroll: true }); } });
  mostrar();
})();
