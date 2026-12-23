# Automatización de auditorías

> **Caso ilustrativo:** reconstrucción con datos ficticios, no captura del sistema real.

## Problema

Recorrer un portal autorizado, copiar información y comparar cada registro manualmente consume tiempo y dificulta saber cuándo cambió.

## Solución y enfoque

Capturar una instantánea completa, validar estructura y completitud, comparar con la última captura confirmada y proponer revisión de cambios y ausencias sin borrar registros por defecto.

**Flujo:** Portal autorizado → Captura → Validación → Comparación → Evidencia

**Tecnologías y capacidades:** Python · Selenium · SQLite · historial incremental.

## Ejemplo reproducible

Dos cortes ficticios de 20 datos con cuatro diferencias: un dato que desaparece y tres números alterados. Se generan de nuevo en cada partida.

**Resultado esperado:** la comparación marca las cuatro diferencias. No corrige ni borra nada: indica dónde mirar.

[Probar la demo](https://nmunozcab.github.io/portafolio/#automatizacion-auditorias) · [Ver el código](../cambios.js)

## Alcance y confidencialidad

Portal y registros simulados, sin URLs, credenciales, operadores ni documentos reales. La demo no navega ni extrae datos externos.

[Volver al portafolio](../README.md)
