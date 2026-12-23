# Chatbot que no inventa

> **Proyecto de ejemplo:** funciona de verdad en el navegador, con datos ficticios.

## Problema

Un asistente que responde con seguridad algo que no está escrito es peor que uno que no responde.

## Solución y enfoque

La pregunta se separa en palabras y se compara con las que identifican cada regla de la guía, aceptando un error de tipeo. La respuesta es siempre la frase del documento, con su número. Mientras la persona escribe, sugiere preguntas que sí puede responder. Si duda, ofrece las más cercanas. Si aparece un tema que la guía no trata, lo dice y muestra lo que sí sabe.

**Tecnologías y capacidades:** Búsqueda por palabras clave · respuestas con cita · control de calidad.

## Ejemplo reproducible

"¿Puedo llevar a mi perro?" responde que la guía no lo trata. Si cambias el tope del hotel en la guía, la respuesta usa el monto nuevo.

[Probar el proyecto](https://nmunozcab.github.io/portafolio/#chat-preciso) · [Ver el código](../chat.js)

## Alcance

Guía inventada. No usa IA generativa: entiende preguntas cercanas a los temas de la guía, no cualquier conversación. Un caso real sumaría búsqueda por significado y permisos por documento.

[Volver al portafolio](../README.md)
