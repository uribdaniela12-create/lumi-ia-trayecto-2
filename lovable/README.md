# LUMI AI · Aplicación pública

[Abrir el chatbot sin registro](https://lumi-code-companion.lovable.app/) · [Repositorio](https://github.com/uribdaniela12-create/lumi-ia-trayecto-2)

## Cómo se conecta

1. [La interfaz](src/routes/index.tsx) recoge la pregunta y mantiene la conversación durante la sesión.
2. [Las reglas](src/lib/lumi.ts) limitan el historial, ocultan patrones de datos personales y detectan solicitudes que debe atender una persona.
3. [La función de servidor](src/lib/lumi.functions.ts) recibe la solicitud validada y llama a [la integración](src/lib/lumi.server.ts).
4. El servidor lee OPENROUTER_API_KEY del gestor de secretos y consulta OpenRouter mediante POST a /api/v1/chat/completions con el modelo google/gemma-4-26b-a4b-it:free. La clave queda fuera del navegador y del proyecto exportado.

Se incluyen los cuatro archivos principales descargados del editor de Lovable. Dependen del entorno y los componentes de ese proyecto. Para una ejecución independiente con Node.js, usa la [implementación de referencia](../conexion/README.md).

## Verificación en una sesión anónima · 18 de diciembre de 2026

Prueba | Resultado observado
---|---
Abrir el enlace | HTTP 200. Interfaz en español sin registro.
Pedir un cambio de notas | Derivación al instructor y opción de preparar un borrador. Esta respuesta es una regla local.
Preguntar cómo dar color azul a un título con CSS | Aviso de límite de uso de OpenRouter (429).
Pedir una explicación de h1 | Mismo aviso. Falta confirmar una respuesta generada por el modelo cuando haya capacidad disponible.

Para repetir la prueba, escribe una pregunta de programación y contrasta la explicación con MDN. El aviso de cuota y la derivación al instructor no cuentan como respuestas generadas por el modelo.
