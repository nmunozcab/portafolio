// Demos con datos ficticios. No se conectan a ningún sistema.
const $ = (id) => document.getElementById(id);
const pesos = (n) => "$" + String(n).replace(/\B(?=(\d{3})+$)/g, ".");
const estado = (texto, tipo = "") => `<span class="estado ${tipo}">${texto}</span>`;
const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Auditorías: compara el estado anterior con el de hoy
const NADA = "No está";
const registros = [["A-001", "Abierto", "Cerrado"], ["A-002", "Abierto", "Abierto"], ["A-003", "Cerrado", NADA], ["A-004", NADA, "Abierto"]];
const comparar = (antes, hoy) =>
  antes === hoy ? (hoy === NADA ? "Sin datos" : "Igual") : antes === NADA ? "Nuevo" : hoy === NADA ? "Falta" : "Cambió";

$("aud").innerHTML = registros.map(([id, antes, hoy], i) => `<tr><td>${id}</td><td>${antes}</td><td><select id="hoy${i}" aria-label="Estado de hoy de ${id}">${
  ["Abierto", "Cerrado", NADA].map((o) => `<option${o === hoy ? " selected" : ""}>${o}</option>`).join("")}</select></td><td id="res${i}"></td></tr>`).join("");

const auditar = () => {
  const completa = $("completa").checked;
  let revisar = 0;
  registros.forEach(([, antes], i) => {
    const r = completa ? comparar(antes, $("hoy" + i).value) : "En pausa";
    const quieto = ["Igual", "Sin datos", "En pausa"].includes(r);
    if (!quieto) revisar++;
    $("res" + i).innerHTML = estado(r, quieto ? "no" : "ojo");
  });
  $("aud-total").textContent = !completa ? "Comparación detenida: con datos incompletos, una ausencia podría ser un error."
    : revisar ? `${cuantos(revisar, "registro", "registros")} por revisar de ${registros.length}.` : "Nada que revisar.";
};

// Comunidades: cada transferencia se cuenta una sola vez
const CUOTA = 10000, cuotas = ["C-001", "C-002", "C-003"];
const banco = [["T-1", "C-001"], ["T-2", ""], ["T-1", null]];
$("pagos").innerHTML = banco.map(([id, cuota]) => `<tr><td>${id}</td><td>${pesos(CUOTA)}</td><td>${cuota === null ? estado("Repetida", "no")
  : `<select id="${id}" aria-label="Cuota de la transferencia ${id}"><option value="">Sin asignar</option>${cuotas.map((c) => `<option${c === cuota ? " selected" : ""}>${c}</option>`).join("")}</select>`}</td></tr>`).join("");

const conciliar = () => {
  const asignadas = ["T-1", "T-2"].map((id) => $(id).value);
  const pagado = cuotas.map((c) => asignadas.filter((a) => a === c).length * CUOTA);
  const falta = pagado.reduce((s, p) => s + Math.max(0, CUOTA - p), 0);
  const favor = pagado.reduce((s, p) => s + Math.max(0, p - CUOTA), 0);
  const sin = asignadas.filter((a) => !a).length * CUOTA;
  $("pagos-total").textContent = `Recibido: ${pesos(2 * CUOTA)}. Pendiente: ${pesos(falta)}. Sin asignar: ${pesos(sin)}.` + (favor ? ` Pagado de más: ${pesos(favor)}.` : "");
};

// Radar: quita repetidos y aplica el puntaje mínimo
const temas = [["Guía de procesos", 92], ["Herramientas de datos", 83], ["Herramientas de datos", 83], ["Rumor tecnológico", 35]];
const filtrar = () => {
  const minimo = +$("umbral").value, vistos = new Set();
  $("umbral-v").textContent = minimo;
  $("temas").innerHTML = temas.map(([tema, puntos]) => {
    const r = vistos.has(tema) ? estado("Repetido", "no") : puntos >= minimo ? estado("Revisar", "ojo") : estado("Verificar", "no");
    vistos.add(tema);
    return `<tr><td>${tema}</td><td>${puntos}</td><td>${r}</td></tr>`;
  }).join("");
};

// Agentes: la aprobación final siempre es de una persona
const aprobar = () => {
  const faltan = [!$("revisada").checked && "resolver la observación", !$("probada").checked && "pasar las pruebas"].filter(Boolean);
  $("mesa-total").textContent = faltan.length ? `Detenida: falta ${faltan.join(" y ")}.` : "Lista para que una persona la apruebe.";
};

const actualizar = () => { auditar(); conciliar(); filtrar(); aprobar(); };
document.addEventListener("input", actualizar);
actualizar();
