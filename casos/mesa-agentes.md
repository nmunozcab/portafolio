# Mesa de agentes de IA

> **Caso ilustrativo:** reconstrucción con datos ficticios, no captura del sistema real.

## Problema

Cuando varios asistentes trabajan sobre una tarea, sus respuestas pueden perder contexto o producir propuestas sin evidencia.

## Solución y enfoque

Separar los roles de coordinación, implementación, revisión y pruebas. Registrar decisiones, evidencias, riesgos y criterios de aceptación; la aprobación humana permanece como control final.

**Flujo:** Solicitud → Plan → Implementación → Revisión → Aprobación

**Tecnologías y capacidades:** Orquestación · roles · evidencias · control de calidad.

## Ejemplo reproducible

Cinco trabajos ficticios. Tres traen un problema: una suma que no cuadra, una cuenta bancaria cambiada por correo y un borrado sin respaldo.

**Resultado esperado:** la persona decide primero y después ve qué encontraron la revisión y la prueba. La aprobación siempre es humana.

[Probar la demo](https://nmunozcab.github.io/portafolio/#mesa-agentes) · [Ver el código](../mesa.js)

## Alcance y confidencialidad

Flujo de estados demostrativo, sin llamadas a modelos o ejecución de agentes reales.

[Volver al portafolio](../README.md)
