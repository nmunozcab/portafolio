# Simulador de atascos

> **Proyecto de ejemplo:** funciona de verdad en el navegador, con datos ficticios.

## Problema

Cuando el trabajo se acumula, se suele sumar gente donde se nota el problema y no donde nace.

## Solución y enfoque

Las solicitudes llegan en promedio cada 6 minutos y pasan por cuatro etapas con duración variable. La capacidad de cada etapa es personas × 60 ÷ minutos. Cada solicitud la toma quien lleva más rato libre, y se avisa si en una etapa sobra gente. El atasco está en la de menor capacidad, si no alcanza para lo que llega.

**Tecnologías y capacidades:** Simulación de eventos · teoría de colas · mejora de procesos.

## Ejemplo reproducible

Al inicio, Revisión recibe 10 por hora y alcanza para 3. Con tres personas ahí, o automatizando las revisiones simples, el flujo se recupera.

[Probar el proyecto](https://nmunozcab.github.io/portafolio/#atasco) · [Ver el código](../cola.js)

## Alcance

Tiempos, etapas y porcentaje de revisiones simples (70%) son supuestos.

[Volver al portafolio](../README.md)
