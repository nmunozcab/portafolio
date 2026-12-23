# Radar de información

> **Caso ilustrativo:** reconstrucción con datos ficticios, no captura del sistema real.

## Problema

Hay muchas fuentes y temas posibles. Seleccionar información relevante y evitar duplicados requiere criterio y revisión.

## Solución y enfoque

Normalizar candidatas, detectar coincidencias, aplicar una puntuación transparente de relevancia y calidad, y dejar una cola de borradores para aprobación editorial.

**Flujo:** Fuentes → Normalización → Ranking → Borrador → Revisión

**Tecnologías y capacidades:** Python · datos estructurados · clasificación · flujos editoriales.

## Ejemplo reproducible

18 titulares inventados. Cada uno suma puntos por los temas elegidos y pierde por antigüedad. Si comparte más de la mitad de las palabras con otro, se descarta por repetido.

**Resultado esperado:** los tres con más puntos quedan cerca del centro y en la lista, con la razón a la vista.

[Probar la demo](https://nmunozcab.github.io/portafolio/#radar-informacion) · [Ver el código](../radar.js)

## Alcance y confidencialidad

Titulares inventados, criterios ilustrativos. No se consultan noticias reales ni se publica automáticamente.

[Volver al portafolio](../README.md)
