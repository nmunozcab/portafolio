# Mesa de agentes de IA

> **Caso ilustrativo:** reconstrucción con datos ficticios, no captura del sistema real.

## Problema

Cuando varios asistentes trabajan sobre una tarea, sus respuestas pueden perder contexto o producir propuestas sin evidencia.

## Solución y enfoque

Separar los roles de coordinación, implementación, revisión y pruebas. Registrar decisiones, evidencias, riesgos y criterios de aceptación; la aprobación humana permanece como control final.

**Flujo:** Solicitud → Plan → Implementación → Revisión → Aprobación

**Tecnologías y capacidades:** Orquestación · roles · evidencias · control de calidad.

## Ejemplo reproducible

Una tanda de 12 trabajos ficticios, tres con un problema puesto al azar: una suma que no cuadra, una factura mayor que la orden, una cuenta sin confirmar, un saldo distinto, un borrado sin respaldo o boletas que faltan.

**Resultado esperado:** la revisión recorre los 12, deja pasar nueve y anota el motivo en los otros tres. La persona decide solo sobre esos.

[Probar la demo](https://nmunozcab.github.io/portafolio/#mesa-agentes) · [Ver el código](../mesa.js)

## Alcance y confidencialidad

En la demo, reglas de cálculo hacen el papel de la IA: no hay llamadas a modelos ni agentes reales.

[Volver al portafolio](../README.md)
