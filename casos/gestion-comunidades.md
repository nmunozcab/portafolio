# Gestión de comunidades

> **Caso ilustrativo:** reconstrucción con datos ficticios, no captura del sistema real.

## Problema

Una comunidad administra cuotas y pagos en planillas dispersas. Conciliar transferencias exige revisar cada movimiento.

## Solución y enfoque

Separar las obligaciones emitidas de los ingresos, conciliar transferencias con identificadores únicos y dejar los pagos no identificados en una bandeja de revisión.

**Flujo:** Cuotas → Movimientos bancarios → Conciliación → Cierre y reportes

**Tecnologías y capacidades:** Python · almacenamiento local · conciliación · control interno.

## Ejemplo reproducible

24 departamentos ficticios con cuota de $45.000 y 21 movimientos con mensajes escritos de distintas formas. Uno viene repetido y dos no dicen de quién son.

**Resultado esperado:** 18 departamentos pagados de forma automática. El repetido no suma, y una persona asigna los dos sin identificar.

[Probar la demo](https://nmunozcab.github.io/portafolio/#gestion-comunidades) · [Ver el código](../edificio.js)

## Alcance y confidencialidad

La demo es una reconstrucción simplificada. No realiza transacciones ni contiene personas, cuentas o movimientos bancarios reales.

[Volver al portafolio](../README.md)
