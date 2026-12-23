# Mapa de impacto

> **Proyecto de ejemplo:** funciona de verdad en el navegador, con datos ficticios.

## Problema

Cuando un sistema falla, cuesta saber quién se verá afectado y por dónde partir.

## Solución y enfoque

Se describe cada parte con las que necesita para funcionar. Al fallar una, un recorrido en anchura avanza por las dependencias hasta llegar a las personas. **Buscar lo más delicado** repite el cálculo con cada parte y elige la que afecta a más gente.

**Tecnologías y capacidades:** Linaje de datos · grafos · análisis de impacto.

## Ejemplo reproducible

Con los datos del ejemplo, la falla del Banco llega a 283 personas: proveedores, jefaturas y clientes.

[Probar el proyecto](https://nmunozcab.github.io/portafolio/#linaje) · [Ver el código](../linaje.js)

## Alcance

El mapa, los sistemas y las cantidades son inventados.

[Volver al portafolio](../README.md)
