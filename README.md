# LUMI AI · Asistente de programación para RIWI

Trayecto 2 · Experiencia de usuario, uso responsable y selección de modelos.

## Enlaces y estado

- [Repositorio del proyecto](https://github.com/uribdaniela12-create/lumi-ia-trayecto-2)
- [Maqueta interactiva en GitHub Pages](https://uribdaniela12-create.github.io/lumi-ia-trayecto-2/maqueta/). Funciona con respuestas locales.
- [Probar LUMI en Lovable](https://lumi-code-companion.lovable.app/) · acceso sin registro. La derivación al instructor funciona. Durante la verificación, OpenRouter indicó límite de solicitudes (429) para las preguntas de programación.
- [Implementación publicada y pruebas](lovable/README.md) · interfaz, reglas y conexión con OpenRouter.

## Qué revisar

1. Extraer el ZIP y abrir [maqueta/index.html](maqueta/index.html) en un navegador. Probar «¿Qué es HTML?», escribir una pregunta desconocida y abrir la ayuda humana. [Diagrama](maqueta/diagrama.md).
2. Leer [funciones y decisiones](DECISIONES.md) y [casos de uso responsable](maqueta/uso-responsable.md).
3. Revisar la [selección de modelos](seleccion/README.md). Se eligió `google/gemma-4-26b-a4b-it:free`.
4. Consultar el [código del servidor de referencia](conexion/motor.js) y las [instrucciones para conectar](conexion/README.md).

## Pruebas

Con Node.js 22 desde la raíz, sin instalar dependencias:

~~~sh
node maqueta/pruebas.js
node seleccion/matriz.js
node conexion/pruebas.js
~~~

Estas pruebas verifican el comportamiento local y el formato de la solicitud. La respuesta del proveedor se simula en las pruebas para evitar consumir cuota. Las pruebas públicas se describen en la carpeta lovable.
