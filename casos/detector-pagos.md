# Detector de pagos raros

> **Proyecto de ejemplo:** funciona de verdad en el navegador, con datos ficticios.

## Problema

Revisar pagos uno a uno no alcanza, y una regla fija por monto es fácil de esquivar.

## Solución y enfoque

Cada pago se ubica por hora y monto, en escala logarítmica. Su rareza es la distancia promedio a los 8 pagos más parecidos. Se marca si supera al 97% de los pagos conocidos.

**Tecnologías y capacidades:** k vecinos más cercanos · percentiles · auditoría continua.

## Ejemplo reproducible

Un pago de varios millones de noche queda marcado. El mismo monto cerca de las 11:30 se confunde con pagos habituales: un solo control no basta.

[Probar el proyecto](https://nmunozcab.github.io/portafolio/#detector) · [Ver el código](../detector.js)

## Alcance

256 pagos generados al azar con una semilla fija. Mira solo hora y monto; un control real usaría más datos y siempre una revisión humana.

[Volver al portafolio](../README.md)
