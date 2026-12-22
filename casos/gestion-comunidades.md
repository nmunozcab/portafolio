# Gestión de comunidades

> **Caso ilustrativo:** reconstrucción con datos ficticios, no captura del sistema real.

![Vista ilustrativa: Gestión de comunidades](../assets/gestion-comunidades.svg)

## Problema

Una comunidad administra cuotas y pagos en planillas dispersas. Conciliar transferencias exige revisar cada movimiento.

## Solución y enfoque

Separar las obligaciones emitidas de los ingresos, conciliar transferencias con identificadores únicos y dejar los pagos no identificados en una bandeja de revisión.

**Flujo:** Cuotas → Movimientos bancarios → Conciliación → Cierre y reportes

**Tecnologías y capacidades:** Python · almacenamiento local · conciliación · control interno.

## Ejemplo reproducible

Tres cuotas ficticias de $10.000; dos transferencias distintas de $10.000 y una fila bancaria duplicada. Una transferencia se identifica y la otra queda por clasificar. El duplicado no suma ingresos.

**Resultado esperado:** 1 cuota saldada; $20.000 pendientes; $10.000 sin clasificar; $0 añadido por la fila duplicada.

[Probar la demo](https://nmunozcab.github.io/portafolio/#gestion-comunidades)

## Alcance y confidencialidad

La demo es una reconstrucción simplificada. No realiza transacciones ni contiene personas, cuentas o movimientos bancarios reales.

[Volver al portafolio](../README.md)
