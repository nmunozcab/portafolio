# Radar de información

> **Caso ilustrativo:** reconstrucción con datos ficticios, no captura del sistema real.

![Vista ilustrativa: Radar de información](../assets/radar-informacion.svg)

## Problema

Hay muchas fuentes y temas posibles. Seleccionar información relevante y evitar duplicados requiere criterio y revisión.

## Solución y enfoque

Normalizar candidatas, detectar coincidencias, aplicar una puntuación transparente de relevancia y calidad, y dejar una cola de borradores para aprobación editorial.

**Flujo:** Fuentes → Normalización → Ranking → Borrador → Revisión

**Tecnologías y capacidades:** Python · datos estructurados · clasificación · flujos editoriales.

## Ejemplo reproducible

Cuatro noticias de ejemplo: dos versiones de un tema, una guía práctica y un artículo con fuente débil.

**Resultado esperado:** Conserva una versión por tema, ordena las candidatas restantes y marca el contenido con fuente insuficiente para investigación, sin publicar.

[Probar la demo](https://nmunozcab.github.io/portafolio/#radar-informacion)

## Alcance y confidencialidad

Titulares inventados, criterios ilustrativos. No se consultan noticias reales ni se publica automáticamente.

[Volver al portafolio](../README.md)
