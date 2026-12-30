// "Cómo funciona": la explicación corta de cada proyecto, sin salir de la página.
// Se activa con [data-como]. La versión completa vive en casos/
(() => {
  const CASOS = {
    "linaje-impacto": ["Cuando un sistema falla, cuesta saber a quién afecta.", "Cada parte sabe de cuáles depende. Si una falla, el mapa sigue esas conexiones hasta llegar a las personas. \"Buscar lo más delicado\" prueba con todas y elige la que afecta a más gente.", "El mapa, los sistemas y las cantidades son inventados."],
    "detector-pagos": ["Revisar pagos uno a uno no alcanza, y un tope fijo por monto es fácil de esquivar.", "Cada pago se compara con los 8 más parecidos en hora y monto. Mientras más lejos está de ellos, más raro es. Se marca si supera al 97% de los conocidos.", "Los pagos son ficticios. Un control real miraría más datos, y siempre con una persona revisando."],
    "preguntas-sql": ["Quien necesita un dato suele depender de alguien que sepa consultarlo.", "Unas reglas reconocen en tu frase qué quieres medir, cómo agruparlo y qué filtrar. Con eso arman la consulta SQL y calculan el resultado.", "No usa IA ni una base de datos real. Si no entiende una frase, lo dice."],
    "simulador-atascos": ["Cuando el trabajo se acumula, se suele sumar gente donde se nota el problema y no donde nace.", "Llega una solicitud cada 6 minutos en promedio y pasa por cuatro etapas. El atasco está en la etapa con menor capacidad, si no alcanza para lo que llega.", "Los tiempos y las etapas son supuestos."],
    "chat-preciso": ["Un asistente que responde seguro algo que no está escrito es peor que uno que no responde.", "Busca en la guía la regla que más calza con tu pregunta y contesta con esa misma frase y su número. Si el tema no está, lo dice.", "La guía es inventada y no hay IA generativa: entiende preguntas sobre la guía, no cualquier conversación."],
    "maquina-aprende": ["Se habla mucho de máquinas que aprenden, pero cuesta ver qué significa.", "Tu dibujo se convierte en 256 cuadritos y se compara con los ejemplos que ya conoce. Gana el más parecido. Cada vez que la corriges, suma un ejemplo.", "El porcentaje mide parecido, no certeza. Los dibujos se borran al recargar la página."],
    "automatizacion-auditorias": ["Comparar a mano dos versiones de los mismos datos toma tiempo, y es fácil que algo se pase.", "Se guarda una copia completa de cada fecha y se compara dato por dato. Lo que cambió o desapareció queda marcado para que alguien lo revise. No borra nada.", "Es una reconstrucción con datos ficticios. La demo no entra a ningún sistema."],
    "gestion-comunidades": ["Cuadrar las transferencias con las cuotas exige revisar movimiento por movimiento.", "Lee el mensaje de cada transferencia, reconoce el departamento y lo marca como pagado. Lo repetido no suma, y lo que no se entiende queda para una persona.", "Es una reconstrucción: no hay personas, cuentas ni pagos reales."],
    "radar-informacion": ["Hay demasiadas noticias, y muchas dicen lo mismo.", "Cada titular suma puntos por los temas que elegiste y pierde por antigüedad. Si se parece demasiado a otro, se descarta. Quedan los tres mejores, con la razón a la vista.", "Los titulares son inventados y no se publica nada solo."],
    "mesa-agentes": ["Revisar todo a mano cansa, y dejar que la IA decida sola es riesgoso.", "La revisión recorre los 12 trabajos, deja pasar los que cuadran y anota el motivo en los que no. La persona decide solo sobre esos.", "En esta demo, reglas de cálculo hacen el papel de la IA. Los trabajos son ficticios."],
  };
  const estilo = document.createElement("style");
  estilo.textContent = `
#como{width:min(600px,calc(100vw - 32px));max-width:none;max-height:calc(100dvh - 48px);margin:auto;padding:28px 24px 24px;overflow:auto;border:0;background:#fff;color:#14204a;box-shadow:0 0 0 2px #14204a,12px 12px 0 #f5c642}
#como::backdrop{background:rgba(12,20,50,.72)}
#como h2{margin:0;font-size:clamp(1.9rem,1.5rem + 1.6vw,2.6rem);line-height:1;font-weight:700;letter-spacing:-.04em;text-wrap:balance}
#como dl{margin:22px 0 0}
#como dt{padding-top:14px;border-top:2px solid #14204a;font-weight:700}
#como dd{margin:4px 0 16px;font-size:1.0625rem;line-height:1.5;text-wrap:pretty}
#como form{margin:8px 0 0}
#como button{width:100%;min-height:52px;border:0;border-radius:0;background:#14204a;color:#fff;font-family:inherit;font-size:1.0625rem;font-weight:650;cursor:pointer}
#como button:hover{background:#f5c642;color:#14204a}
#como :focus-visible{outline:3px solid #3654c4;outline-offset:3px}
#como[open]{animation:como .35s cubic-bezier(.2,.8,.2,1)}
@keyframes como{from{opacity:0;transform:translateY(24px)}}
@media(prefers-reduced-motion:reduce){#como[open]{animation:none}}`;
  const caja = document.createElement("dialog");
  caja.id = "como";
  caja.setAttribute("aria-labelledby", "t-como");
  caja.innerHTML = '<h2 id="t-como"></h2><dl><dt>El problema</dt><dd></dd><dt>Cómo lo resuelve</dt><dd></dd><dt>Ten en cuenta</dt><dd></dd></dl><form method="dialog"><button>Volver a probarlo</button></form>';
  document.head.append(estilo);
  document.body.append(caja);
  const textos = caja.querySelectorAll("dd");
  caja.addEventListener("click", (e) => { if (e.target === caja) caja.close(); });
  document.querySelectorAll("[data-como]").forEach((b) => {
    const titulo = b.closest("section").querySelector("h2").textContent;
    b.setAttribute("aria-label", `Cómo funciona: ${titulo}`);
    b.addEventListener("click", () => {
      caja.querySelector("h2").textContent = titulo;
      CASOS[b.dataset.como].forEach((texto, i) => { textos[i].textContent = texto; });
      caja.showModal(); caja.scrollTop = 0;
    });
  });
})();
