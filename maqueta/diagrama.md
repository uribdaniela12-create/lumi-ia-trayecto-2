# Semana 1 · Flujo de LUMI

~~~mermaid
flowchart TD
 A[Inicio sin mensajes] --> B[Escribir una consulta o elegir ejemplo]
 B --> C{¿Hay texto?}
 C -->|No| B
 C -->|Sí| J[Ocultar datos sensibles] --> D[Mostrar consulta protegida y estado de carga]
 D --> K{¿Alto impacto o posible sesgo?}
 K -->|Sí| H
 K -->|No| E{¿Hay respuesta preparada?}
 E -->|Sí| F[Leer respuesta y verificar referencia si existe]
 E -->|No| G[Explicar el límite y ofrecer reintento]
 G --> B
 G --> H[Preparar consulta para el instructor]
 F --> H
 H --> I[Revisar y copiar o abrir el correo]
 D -->|Reiniciar| A
~~~

## Prueba de navegación

1. Al abrir la maqueta aparece el saludo sin historial.
2. Selecciona «¿Qué es HTML?». Durante la espera se bloquea un segundo envío. Al terminar se puede abrir la referencia.
3. Escribe «¿Cuál es la clave del aula Z9?». LUMI reconoce que carece de información. Prueba otra pregunta o elige al instructor.
4. Prepara el mensaje. Abrir el correo requiere completar el destinatario. El prototipo no lo envía.
5. Reinicia durante la espera. El chat vuelve al saludo y descarta la respuesta pendiente.

## Cambios de la revisión técnica

La respuesta instantánea ocultaba la espera. Ahora hay un estado de carga. La ayuda antes mencionaba varios posibles destinatarios. Ahora identifica al instructor de RIWI y se mantiene junto al campo de consulta.

## Prueba con otro equipo

Pendiente de realizar. Pedir al equipo que encuentre una fuente y solicite ayuda tras una pregunta desconocida sin darle indicaciones. Registrar únicamente lo observado.

Equipo y fecha | Tarea | Dificultad observada | Cambio realizado | Resultado al repetir
---|---|---|---|---
Pendiente | Buscar fuente y solicitar ayuda | — | — | —

## Review de la sesión – LUMI AI

Durante esta actividad desarrollamos LUMI AI, un prototipo de asistente virtual utilizando HTML, CSS y JavaScript.

Creamos una interfaz sencilla, moderna e interactiva que permite a los usuarios realizar preguntas sobre diferentes temas y recibir respuestas simuladas.

También implementamos un flujo de interacción que incluye consultas, respuestas, fuentes de información, manejo de errores, aviso de limitaciones y la opción de solicitar ayuda humana.

**¿Qué aprendimos?**

Aprendimos la importancia de diseñar una interfaz clara y fácil de utilizar, además de mostrar las limitaciones de una herramienta de inteligencia artificial.

**¿Qué podemos mejorar?**

En el futuro nos gustaría conectar LUMI AI con un modelo de inteligencia artificial real para generar respuestas más completas y personalizadas.

**Conclusión**

Esta actividad nos permitió comprender cómo diseñar un asistente virtual, teniendo en cuenta tanto su funcionamiento como la experiencia del usuario.