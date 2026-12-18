# Conexión por servidor

## Aplicación de referencia

Usa Node.js 22. Inicia el servicio con `node conexion/servidor.js` desde la raíz y abre http://127.0.0.1:3000. La aplicación espera que el entorno del servidor proporcione OPENROUTER_API_KEY. Sin ella muestra un aviso de configuración. No escribas el valor en los archivos, en el cliente ni en el historial de comandos.

El navegador envía una pregunta a /consulta. El servidor aplica los controles de privacidad y alcance antes de llamar al [servicio de chat de OpenRouter](https://openrouter.ai/docs/api-reference/chat-completion). Solo se devuelve el texto de la respuesta, su origen, el modelo configurado y una referencia por tema. La aplicación no registra el contenido de las conversaciones.

## Publicación en Lovable

1. Crear el proyecto con la especificación [Lovable.txt](Lovable.txt). Verificar que se utiliza una función de servidor y el identificador de modelo de la matriz.
2. En el gestor de secretos del proyecto, configurar OPENROUTER_API_KEY con una clave de uso limitado. No usar variables públicas del cliente.
3. Revisar que «¿Qué es HTML?» genere una explicación y que «¿Cuándo es mi clase?» se derive al instructor. Comprobar en el panel de actividad del proveedor el modelo y la petición.
4. Publicar y abrir la URL de producción en una ventana privada. Verificar que permite enviar preguntas sin iniciar sesión. Usar la URL de producción en el README y en el ZIP.

El código Node permite reproducir el flujo en local. El despliegue en Lovable requiere la conexión de la cuenta y el secreto de servidor.
