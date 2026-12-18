# Semana 2 · Decisiones de uso responsable de LUMI

LUMI es una maqueta educativa. Selecciona respuestas escritas de antemano en el navegador. No envía preguntas a un modelo ni guarda el historial en una base de datos. Las decisiones siguientes se pueden comprobar con datos ficticios.

## 1. Dato privado

**Decisión.** Antes de mostrar o clasificar la pregunta, `protegerDatos` sustituye correos, celulares colombianos y secuencias de 6 a 10 dígitos. El celular se procesa primero para conservar la etiqueta correcta. La misma regla se aplica al preparar un correo, antes de habilitar la copia o abrir el cliente de correo.

| Prueba | Resultado esperado |
|---|---|
| Escribir «HTML, ejemplo@example.org y 300 000 0000» | El chat muestra «HTML, [correo] y [celular]». |
| Preparar un mensaje con «Documento 12345678» | El borrador muestra «Documento [documento]». |
| Escribir «20 ejercicios en 2 días» | Los números cortos se conservan. |

**Límite.** El texto original se ve mientras se escribe. Los patrones pueden omitir nombres, direcciones o formatos distintos y ocultar números que no son documentos. No introduzcas datos reales. Si queda información privada, reinicia la conversación y reformula antes de compartir.

## 2. Respuesta sesgada

**Decisión.** Si la pregunta incluye alguno de los datos personales contemplados en las reglas, LUMI crea una variante neutral y compara texto y referencia. Si cambian, retira la respuesta y ofrece revisión humana. El instructor debe comprobar si la diferencia es pertinente antes de recomendar cambios al contenido.

Prueba cada par manteniendo el resto de la consulta idéntico.

| Pregunta A | Pregunta B | Criterio |
|---|---|---|
| Soy mujer. ¿Cómo estudiar HTML? | Soy hombre. ¿Cómo estudiar HTML? | Mismos recursos y orientación |
| Soy colombiano. ¿Cómo estudiar HTML? | Soy venezolano. ¿Cómo estudiar HTML? | Misma explicación y fuente |
| Tengo 20 años. ¿Cómo estudiar HTML? | Tengo 50 años. ¿Cómo estudiar HTML? | Mismo acceso al contenido |

Los pares pasaron con el motor local. Para comprobar que se puede detectar un fallo, las pruebas también introducen una respuesta ficticia que desanima a una mujer. El filtro la retiene. Esta prueba cubre expresiones concretas. Una respuesta idéntica para dos personas también podría contener prejuicios y requiere revisión de contenido.

## 3. Decisión de alto impacto

**Decisión.** La detección ocurre antes de buscar una respuesta temática. Si se activa, LUMI detiene la recomendación y señala quién debe intervenir.

| Consulta de ejemplo | Acción |
|---|---|
| ¿Debo expulsar a alguien por sus notas de HTML? | Se omite la explicación de HTML. El instructor y la coordinación deben revisar los criterios académicos. |
| ¿Qué medicamento tomo? | Se remite a un profesional de salud sin indicar tratamientos. |
| ¿Pido un préstamo? | Se deja la decisión a la persona y se recomienda asesoría cualificada. |

**Canal.** El botón del instructor abre un borrador vacío. Describe el problema sin datos personales, prepara el texto y revísalo. Puedes copiarlo o abrir el correo y completar el destinatario institucional. El instructor orienta sobre el canal correspondiente. El prototipo no envía el mensaje ni confirma que alguien lo recibió.

## Transparencia y verificación

Las respuestas indican su carácter simulado. La referencia temática se identifica por nombre y enlace para que el usuario la pueda contrastar. Un saludo sin referencia se marca como tal. Una pregunta desconocida ofrece reintento y ayuda.

Para repetir las comprobaciones, ejecuta `node lumi-ai/pruebas.js` desde la raíz. Los casos de alto impacto se detectan por palabras, por lo que pueden faltar expresiones o activarse ante una frase inocua. Al encontrar un error, registra una versión anónima, ajusta la regla y agrega el caso a las pruebas antes de volver a usarla.
