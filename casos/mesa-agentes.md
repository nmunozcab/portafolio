# Mesa de agentes de IA

> **Caso ilustrativo:** reconstrucción con datos ficticios, no captura del sistema real.

![Vista ilustrativa: Mesa de agentes de IA](../assets/mesa-agentes.svg)

## Problema

Cuando varios asistentes trabajan sobre una tarea, sus respuestas pueden perder contexto o producir propuestas sin evidencia.

## Solución y enfoque

Separar los roles de coordinación, implementación, revisión y pruebas. Registrar decisiones, evidencias, riesgos y criterios de aceptación; la aprobación humana permanece como control final.

**Flujo:** Solicitud → Plan → Implementación → Revisión → Aprobación

**Tecnologías y capacidades:** Orquestación · roles · evidencias · control de calidad.

## Ejemplo reproducible

Simulación de una solicitud para generar un reporte. Se verifica el alcance, se prepara una propuesta, se registra una observación, se prueba con datos ficticios y se presenta para aprobación humana.

**Resultado esperado:** Avanza por etapas. Una observación sin resolver bloquea la aprobación final. No afirma que se ejecuten agentes externos.

[Probar la demo](https://nmunozcab.github.io/portafolio/#mesa-agentes)

## Alcance y confidencialidad

Flujo de estados demostrativo, sin llamadas a modelos o ejecución de agentes reales.

[Volver al portafolio](../README.md)
