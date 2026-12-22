# Automatización de auditorías

> **Caso ilustrativo:** reconstrucción con datos ficticios, no captura del sistema real.

![Vista ilustrativa: Automatización de auditorías](../assets/automatizacion-auditorias.svg)

## Problema

Recorrer un portal autorizado, copiar información y comparar cada registro manualmente consume tiempo y dificulta saber cuándo cambió.

## Solución y enfoque

Capturar una instantánea completa, validar estructura y completitud, comparar con la última captura confirmada y proponer revisión de cambios y ausencias sin borrar registros por defecto.

**Flujo:** Portal autorizado → Captura → Validación → Comparación → Evidencia

**Tecnologías y capacidades:** Python · Selenium · SQLite · historial incremental.

## Ejemplo reproducible

Corte anterior: A-001 abierto, A-002 abierto, A-003 cerrado. Corte nuevo completo: A-001 cerrado, A-002 abierto, A-004 abierto.

**Resultado esperado:** 1 alta, 1 modificación, 1 sin cambio y 1 ausencia para revisión; no se elimina nada. Si el corte es incompleto se bloquea la comparación.

[Probar la demo](https://nmunozcab.github.io/portafolio/#automatizacion-auditorias)

## Alcance y confidencialidad

Portal y registros simulados, sin URLs, credenciales, operadores ni documentos reales. La demo no navega ni extrae datos externos.

[Volver al portafolio](../README.md)
