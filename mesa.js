// La IA revisa primero: controla cada trabajo línea por línea, anota lo que no calza y a la persona le llega solo eso.
// Aquí el papel de la IA lo hacen reglas que de verdad calculan sobre cada trabajo.
(() => {
  const { quieto, alLlegar, pesos } = Base, $ = (s) => document.querySelector(s);
  const n = (a, b) => a + Math.floor(Math.random() * (b - a)), miles = (a, b) => n(a, b) * 1000, mezclar = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = n(0, i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  // Cada tipo sabe crear un trabajo ficticio (con o sin error) y revisarlo. La revisión no sabe si trae error.
  const TIPOS = {
    "Reporte de ventas": [(mal) => { const m = [n(20, 60), n(20, 60), n(20, 60)], s = m[0] + m[1] + m[2]; return { m, total: mal ? s + n(1, 3) * 10 : s }; },
      (d) => { const s = d.m.reduce((a, b) => a + b); return [["Enero", d.m[0]], ["Febrero", d.m[1]], ["Marzo", d.m[2]], ["Total", d.total, s !== d.total && `La suma da ${s}, no ${d.total}.`]]; }],
    "Pago a proveedor": [(mal) => { const o = miles(80, 900); return { o, f: mal ? o + miles(20, 90) : o }; },
      (d) => [["Orden de compra", pesos(d.o)], ["Factura", pesos(d.f), d.f !== d.o && `Se cobra ${pesos(d.f - d.o)} más que lo pedido.`], ["Recepción", "Conforme"]]],
    "Cambio de cuenta": [(mal) => ({ ok: !mal }),
      (d) => [["Proveedor", "Papelería Sur"], ["Pedido por", "Correo"], ["Confirmado por teléfono", d.ok ? "Sí" : "No", !d.ok && "Nadie confirmó la cuenta nueva. Puede ser estafa."]]],
    "Correo a cliente": [(mal) => { const s = miles(20, 300); return { s, c: mal ? s + miles(5, 40) : s }; },
      (d) => [["Dice que debe", pesos(d.c), d.c !== d.s && `El sistema dice ${pesos(d.s)}.`], ["Saldo en el sistema", pesos(d.s)], ["Destinatario", "Correcto"]]],
    "Borrar repetidos": [(mal) => ({ k: n(40, 400), r: !mal }),
      (d) => [["Registros", d.k], ["Criterio", "Mismo RUT"], ["Respaldo", d.r ? "De hoy" : "No hay", !d.r && "Sin respaldo no hay vuelta atrás."]]],
    "Rendición de gastos": [(mal) => { const b = n(3, 9); return { b, a: mal ? b - n(1, 3) : b }; },
      (d) => [["Gastos", d.b], ["Boletas adjuntas", d.a, d.a !== d.b && (d.b - d.a === 1 ? "Falta 1 boleta." : `Faltan ${d.b - d.a} boletas.`)], ["Período", "Marzo"]]]
  };
  const CUANTOS = 12, hoja = $("#hoja"), dice = $("#mesa-dice"), si = $("#aprobar"), no = $("#devolver"), otra = $("#mesa-otra"), avance = $("#avance"), notas = $("#observaciones"), rev = $("#mesa-revisados"), listos = $("#mesa-listos"), para = $("#mesa-para");
  const el = (tag, texto, clase) => { const e = document.createElement(tag); if (texto !== undefined) e.textContent = texto; if (clase) e.className = clase; return e; };
  let tanda = [], turno = 0, pendientes = [], actual = null;
  const espera = (ms) => new Promise((r) => setTimeout(r, quieto.matches ? 0 : ms));
  const nueva = () => { const tipos = Object.keys(TIPOS), malos = mezclar([...Array(CUANTOS).keys()]).slice(0, 3); tanda = mezclar([...tipos, ...tipos]).map((t, i) => ({ t, d: TIPOS[t][0](malos.includes(i)), malo: malos.includes(i) })); };
  const cuadros = (k) => { avance.replaceChildren(...tanda.map((x, i) => el("i", undefined, x.obs === undefined ? (i === k ? "va" : "") : x.obs ? (x.fin ? "mal fin" : "mal") : "bien"))); };
  const contar = () => { const r = tanda.filter((x) => x.obs !== undefined); rev.textContent = `${r.length} de ${CUANTOS}`; listos.textContent = r.filter((x) => !x.obs).length; para.textContent = r.filter((x) => x.obs && !x.fin).length; };
  const dibujar = (x, k) => {
    const dl = el("dl"); hoja.className = "hoja"; hoja.replaceChildren(el("small", `Trabajo ${k + 1}`), el("h3", x.t), dl);
    return TIPOS[x.t][1](x.d).map(([a, b, o]) => { const d = el("div"); d.append(el("dt", a), el("dd", b)); dl.append(d); return [d, o]; });
  };
  const anotar = (x) => { const li = el("li"); li.append(el("b", x.t), el("span", x.obs)); x.li = li; notas.append(li); };
  const revisar = async () => {
    const yo = ++turno; nueva(); pendientes = []; actual = null; notas.replaceChildren(); si.hidden = no.hidden = true; otra.hidden = false; otra.textContent = "Otra tanda";
    dice.textContent = "La IA está revisando. Tú no haces nada todavía."; contar(); const t0 = performance.now();
    for (let k = 0; k < CUANTOS; k++) {
      const x = tanda[k], filas = dibujar(x, k); cuadros(k); hoja.classList.add("entra"); await espera(110); if (yo !== turno) return;
      let obs = "";
      for (const [d, o] of filas) { d.className = o ? "ojo" : "ok"; if (o) { obs = o; d.after(el("p", o, "nota")); } await espera(o ? 520 : 60); if (yo !== turno) return; }
      x.obs = obs; if (obs) { anotar(x); pendientes.push(x); } else hoja.append(el("strong", "Sin observaciones", "timbre"));
      cuadros(k); contar(); await espera(obs ? 200 : 130); if (yo !== turno) return;
    }
    const s = Math.max(1, Math.round((performance.now() - t0) / 1000)), b = CUANTOS - pendientes.length;
    siguiente(`${CUANTOS} trabajos en ${s} ${s === 1 ? "segundo" : "segundos"}: ${b} sin observaciones. Decide solo estos ${pendientes.length}.`);
  };
  const siguiente = (texto) => {
    actual = pendientes.shift();
    if (!actual) {
      const k = tanda.filter((x) => x.obs).length; si.hidden = no.hidden = true; hoja.className = "hoja final"; cuadros(-1); contar();
      hoja.replaceChildren(el("h3", `Miraste ${k} en vez de ${CUANTOS}`), el("p", "La IA hizo la revisión pesada y te mostró dónde estaba el problema. La decisión siguió siendo tuya."));
      dice.textContent = "Tanda terminada."; return;
    }
    dibujar(actual, tanda.indexOf(actual)).forEach(([d, o]) => { d.className = o ? "ojo" : "ok"; if (o) d.after(el("p", o, "nota")); });
    tanda.forEach((x) => x.li?.classList.toggle("va", x === actual)); si.hidden = no.hidden = false; dice.textContent = texto || "Siguiente observación. ¿Qué haces?"; cuadros(-1); contar();
  };
  const decidir = (que) => { if (!actual) return; actual.fin = que; actual.li.classList.remove("va"); actual.li.classList.add("fin"); actual.li.append(el("em", que)); siguiente(); };
  no.addEventListener("click", () => decidir("Devuelto")); si.addEventListener("click", () => decidir("Aprobado igual")); otra.addEventListener("click", revisar);
  nueva(); dibujar(tanda[0], 0); cuadros(0); contar(); alLlegar(hoja, revisar);
})();
