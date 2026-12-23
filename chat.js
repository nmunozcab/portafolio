// Un chatbot que no inventa y te guía: responde citando una frase del documento.
// Si duda, pregunta a qué te refieres. Si no está, lo dice y muestra lo que sí sabe.
(() => {
  const { quieto } = Base, $ = (s) => document.querySelector(s);
  // Cada regla: tema, texto, palabras que la identifican y palabras que ayudan a elegir entre reglas
  const PREGUNTAS = ["¿Con cuánta anticipación pido un viaje?", "¿Quién compra el pasaje?", "¿Cuánto puedo gastar en hotel?", "¿Cuánto me dan para comer?", "¿Me pagan una cerveza?", "¿Hasta cuándo subo una boleta?", "Perdí la boleta, ¿qué hago?", "¿Cuándo llega mi reembolso?", "¿Cuándo puedo tomar taxi?", "¿Quién aprueba mis gastos?"];
  const REGLAS = [
    ["Viajes", "Los viajes se piden con 10 días de anticipación.", "viaje viajar anticipacion antes", "pedir solicitar dias"],
    ["Pasajes", "El pasaje lo compra la empresa, nunca la persona.", "pasaje avion vuelo bus", "comprar viaje"],
    ["Hotel", "El hotel tiene un tope de $70.000 por noche.", "hotel alojamiento dormir hospedaje alojar", "noche tope maximo"],
    ["Comidas", "Se reembolsan hasta $25.000 diarios en comidas.", "comida almuerzo cena desayuno comer almorzar cenar", "diario dia tope maximo"],
    ["Alcohol", "El alcohol no se reembolsa.", "alcohol cerveza vino trago copete pisco", "comida cena almuerzo comer cenar almorzar"],
    ["Boletas", "Toda boleta se sube dentro de 5 días hábiles.", "boleta comprobante recibo factura", "subir plazo dias entregar"],
    ["Boleta perdida", "Si perdiste la boleta, basta una declaración firmada, hasta $15.000.", "perder perdi perdio perdida extravie declaracion", "boleta comprobante"],
    ["Pago", "El reembolso llega en 7 días hábiles a tu cuenta.", "reembolso devolver devuelven pagan depositan devolucion reembolsan", "demorar plata cuenta dias plazo llegar"],
    ["Taxi", "El taxi se paga solo entre las 22:00 y las 7:00.", "taxi uber auto", "noche hora"],
    ["Aprobación", "La jefatura aprueba los gastos sobre $100.000.", "aprobar aprueba autorizar autoriza jefe jefa jefatura permiso", "gasto"]
  ].map(([tema, texto, clave, ayuda], i) => ({ tema, texto, q: PREGUNTAS[i], clave: clave.split(" "), ayuda: ayuda.split(" ") }));
  const VACIAS = new Set("a al algo alguien ahi aca como con cual cuales cuando cuanta cuantas cuanto cuantos cuesta de debo deben del demora demoran desde donde e el ella ellos en entre era es esa ese eso esta estan este esto estoy fue gasta gastar gasto gastos ha hace hacer hacen hago hasta hay hola buenas gracias favor ir la las le les lo los limite mas max maximo me mi mis mucho muy necesito ni no nos o para pero pasa pasar plata podria por porque poder pueda puede puedo pues que queda quede quien quiero se sea ser si sin sobre son su sus tan te tengo tener tiempo tiene tienen tipo tomar tope tu tus u un una uno unos usar y ya yo dia dias plazo pagar paga pago pagan cobrar valor monto regla dice documento guia empresa saber tomarme tomo mil millon millones pido piden pedir dan dar darme doy corresponde existe quisiera queria puedes decir nuestro nuestra trabajo comprar compro solicito primero luego despues tarda tardan llega llegar noche hoy manana semana llevar llevo voy".split(" "));
  const plano = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const raiz = (p) => (p.length > 4 ? p.replace(/(es|s)$/, "") : p);
  const cerca = (a, b) => { // acepta un error de tipeo en palabras largas
    a = raiz(a); b = raiz(b); if (a === b) return true;
    if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, malas = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++malas > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; } else { i++; j++; } }
    return malas + (a.length - i) + (b.length - j) <= 1;
  };
  const buscar = (pregunta) => {
    const p = plano(pregunta).match(/[a-z0-9]+/g) || [], usadas = new Set();
    const notas = REGLAS.map((r) => {
      const c = p.filter((x) => r.clave.some((k) => cerca(x, k))), a = p.filter((x) => r.ayuda.some((k) => raiz(k) === raiz(x)));
      [...c, ...a].forEach((x) => usadas.add(x)); return { r, c: new Set(c), a: new Set(a), n: c.length * 3 + a.length };
    }).filter((x) => x.c.size).sort((a, b) => b.n - a.n).filter((x, _, l) => x.r.tema !== "Pago" || l.length === 1); // "me pagan" acompaña a casi cualquier pregunta
    const raras = p.filter((x) => !usadas.has(x) && !VACIAS.has(x) && x.length > 2 && !/^\d+$/.test(x));
    // Una segunda regla solo si responde a otra palabra de la pregunta
    const otra = notas.slice(1).find((x) => [...x.c].some((k) => !notas[0].c.has(k) && !notas[0].a.has(k)));
    // Reglas parecidas, para ofrecerlas cuando no está claro
    const cercanas = [...notas.map((x) => x.r), ...REGLAS.map((r) => [r, p.filter((x) => r.ayuda.some((k) => raiz(k) === raiz(x))).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map((x) => x[0])];
    return { cercanas: [...new Set(cercanas)].slice(0, 3), reglas: notas.length ? [notas[0].r, ...(otra ? [otra.r] : [])] : [], raras };
  };

  const doc = $("#guia"), charla = $("#charla"), forma = $("#chatear"), campo = $("#chat-frase");
  REGLAS.forEach((r, i) => {
    const li = document.createElement("li"), b = document.createElement("b"), t = document.createElement("span");
    b.textContent = r.tema; t.textContent = r.texto; t.contentEditable = "true"; t.spellcheck = false; t.setAttribute("role", "textbox"); t.setAttribute("aria-label", `Regla ${i + 1}, ${r.tema}`);
    t.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); t.blur(); } });
    t.addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain").replace(/\s+/g, " ").slice(0, 200)); });
    t.addEventListener("blur", () => { if (!t.textContent.trim()) t.textContent = r.texto; });
    li.append(b, t); doc.append(li); r.el = li; r.t = t; r.n = i + 1;
  });
  const globo = (clase, texto) => { const p = document.createElement("p"); p.className = clase; p.textContent = texto; charla.append(p); while (charla.children.length > 24) charla.firstChild.remove(); charla.scrollTop = charla.scrollHeight; return p; };
  const limpiar = () => charla.querySelectorAll(".opciones").forEach((x) => x.remove());
  const boton = (texto, hacer) => { const b = document.createElement("button"); b.type = "button"; b.textContent = texto; b.addEventListener("click", hacer); return b; };
  const ofrecer = (reglas) => { const d = document.createElement("div"); d.className = "opciones"; d.append(...reglas.map((r) => boton(r.q, () => preguntar(r.q, r)))); charla.append(d); charla.scrollTop = charla.scrollHeight; };
  const vecinas = (r) => [1, 2].map((k) => REGLAS[(REGLAS.indexOf(r) + k) % REGLAS.length]);
  let turno = 0;
  const citar = (reglas) => {
    REGLAS.forEach((r) => r.el.classList.remove("cita")); void doc.offsetWidth;
    if (!reglas.length) return;
    reglas.forEach((r) => r.el.classList.add("cita"));
    // Muestra la frase dentro de la guía sin mover la página
    doc.scrollTo({ top: reglas[0].el.offsetTop - doc.clientHeight / 3, behavior: quieto.matches ? "auto" : "smooth" });
    globo("bot", reglas.map((r) => `${r.t.textContent.trim()} (punto ${r.n})`).join(" "));
  };
  const responder = (q, elegida) => {
    if (elegida) { citar([elegida]); return ofrecer(vecinas(elegida)); }
    const { reglas, raras, cercanas } = buscar(q), saludo = /^\W*(hola|buenas|buenos dias|buen dia)\b/.test(plano(q)), gracias = /\bgracias\b/.test(plano(q));
    if (reglas.length && !raras.length) { citar(reglas); return ofrecer(vecinas(reglas.at(-1)).filter((r) => !reglas.includes(r))); }
    citar([]);
    // La última palabra desconocida suele ser el tema; se muestra tal como la escribió
    const rara = (q.match(/[\p{L}]+/gu) || []).filter((x) => raras.includes(plano(x))).at(-1);
    if (!raras.length && !cercanas.length && (saludo || gracias)) { globo("bot", saludo ? "Hola. ¿Qué quieres saber?" : "De nada. ¿Algo más?"); return ofrecer([REGLAS[2], REGLAS[3], REGLAS[7]]); }
    if (cercanas.length) { globo("no", `${raras.length ? "Eso exacto no está en la guía." : "No estoy seguro de haber entendido."} ${cercanas.length > 1 ? "¿Te sirve alguna de estas?" : "¿Te sirve esta?"}`); return ofrecer(cercanas); }
    globo("no", rara ? `La guía no habla de “${rara}”, y prefiero no inventar. Esto sí lo sé:` : "No te entendí. Esto es lo que sí sé:"); ofrecer([REGLAS[2], REGLAS[3], REGLAS[7]]);
  };
  const preguntar = (q, elegida) => {
    q = q.trim(); if (!q) return; const yo = ++turno; charla.querySelector(".piensa")?.remove(); limpiar(); globo("tu", q); campo.value = ""; sugerir();
    if (quieto.matches) return responder(q, elegida);
    const e = globo("bot piensa", "Buscando en la guía…");
    setTimeout(() => { if (yo !== turno) return; e.remove(); responder(q, elegida); }, 450);
  };
  // Mientras escribe, propone preguntas que sí puede responder
  const ayudas = $("#chat-sugiere");
  const sugerir = () => {
    const p = (plano(campo.value).match(/[a-z]+/g) || []).filter((x) => x.length > 2);
    const l = p.length ? REGLAS.map((r) => { const w = [...r.clave, ...plano(r.tema).split(" ")]; return [r, p.reduce((s, x) => s + (w.some((k) => k.startsWith(x) || cerca(x, k)) ? 3 : r.ayuda.some((k) => k.startsWith(x)) ? 1 : 0), 0)]; }).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 2) : [];
    ayudas.replaceChildren(...l.map(([r]) => boton(r.q, () => { preguntar(r.q, r); campo.focus({ preventScroll: true }); }))); charla.scrollTop = charla.scrollHeight;
  };
  campo.addEventListener("input", sugerir);
  forma.addEventListener("submit", (e) => { e.preventDefault(); preguntar(campo.value); });
  $("#chat-temas").append(...REGLAS.map((r) => boton(r.tema, () => preguntar(r.q, r))));
  globo("bot", "Hola. Sé de la guía de viajes y gastos. Elige un tema o escríbeme."); globo("tu", REGLAS[2].q); citar([REGLAS[2]]); ofrecer(vecinas(REGLAS[2]));
  // Al llegar, conversa sola: una que sabe y una que no
  let ejemplo = "";
  Base.solo($(".telefono"), async (espera) => {
    for (ejemplo of ["Perdí la boleta", "¿Puedo llevar a mi perro?"]) { await Base.teclear(campo, ejemplo, espera, sugerir); await espera(500); preguntar(ejemplo); await espera(2600); }
  }, () => { if (campo.value && ejemplo.startsWith(campo.value)) { campo.value = ""; sugerir(); } });
})();
