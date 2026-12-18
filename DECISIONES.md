# LUMI · Funciones y decisiones del asistente

## Versión pública y versión de referencia

En [Lovable](https://lumi-code-companion.lovable.app/), cada pestaña conserva temporalmente su conversación y envía contexto al servidor. El límite es de 2000 caracteres por pregunta, 40 mensajes y 24 000 caracteres acumulados. La interfaz espera diez segundos entre envíos. La función de servidor valida los mensajes, aplica las reglas de privacidad y deriva temas de alto impacto al instructor. El aviso identifica la IA y pide verificar las respuestas. Consulta los [archivos exportados de Lovable](lovable/README.md).

Los límites y ejemplos de las secciones siguientes corresponden al servidor local de referencia, que permite ensayar el flujo con preguntas independientes.

## Objetivo y recorrido

LUMI ayuda a estudiantes a practicar HTML, CSS, JavaScript y técnicas de estudio. Una consulta puede terminar en una explicación, una solicitud de reformulación o una derivación al instructor. La maqueta de la primera semana conserva el flujo original y la aplicación de referencia implementa una petición HTTP desde el servidor.

## 1. Varias personas al mismo tiempo

La conversación visible pertenece a la pestaña. Cada petición contiene una pregunta independiente y el servidor no mantiene una lista compartida de conversaciones. La aplicación no exige cuenta ni almacena un historial en el navegador. El botón Nueva conversación borra los mensajes y cancela la espera visible. Para una pregunta de seguimiento hay que repetir el contexto necesario.

El servidor de referencia limita cada pregunta a 600 caracteres y admite doce peticiones por minuto por dirección de red. En una red de aula la cuota puede compartirse. El control es local al proceso, por lo que un despliegue con varias instancias necesitaría un límite centralizado.

**Prueba.** Abrir dos pestañas, preguntar por HTML en una y por CSS en otra. Reiniciar la primera y comprobar que los mensajes de la segunda siguen visibles.

## 2. Aviso de IA y privacidad

La maqueta señala que simula respuestas. El chat conectado identifica al modelo antes de escribir y bajo cada respuesta generada. Las consultas de estudio pueden llegar a OpenRouter y al proveedor que procesa el modelo. La interfaz y el servidor ocultan patrones de correos, teléfonos y documentos. No garantizan eliminar nombres ni todos los datos personales. Se recomienda trabajar con ejemplos ficticios. La clave se lee únicamente en el servidor.

**Prueba.** Escribir «¿Qué es HTML? ejemplo@example.org». Verificar que la conversación muestre [correo]. Comparar preguntas equivalentes que varíen solo en género o nacionalidad. Las reglas y pruebas de la semana 2 se detallan en [uso responsable](maqueta/uso-responsable.md).

## 3. Evitar presentar invenciones como hechos

El asistente no tiene acceso a la información interna de RIWI. El servidor intercepta solicitudes sobre notas, horarios o permanencia antes de llamar al modelo. Los enlaces de referencia salen de una lista fija de MDN y se muestran como material de contraste. Se retiran las URL generadas por el modelo. No se afirma que MDN haya validado cada respuesta. Se pide al modelo admitir incertidumbre y se rechazan respuestas vacías o truncadas. Estas medidas reducen el riesgo sin garantizar exactitud.

**Prueba.** Preguntar «¿Cuándo es mi clase de CSS?» y comprobar que se deriva al instructor. Ante un fallo de red o cuota se informa del error. Para una explicación de programación, contrastar el ejemplo con la referencia y ejecutarlo antes de utilizarlo.

## 4. Por qué este modelo

Se priorizan una ruta gratuita para una demostración corta y una calidad suficiente para conceptos básicos. La [matriz](seleccion/README.md) documenta los pesos, el umbral de privacidad y la respuesta ante cambios de prioridad. La selección no autoriza gastos ni rutas alternativas de pago.
