# Selección del modelo

LUMI ofrece explicaciones cortas en español a estudiantes de programación. Para la demo pública interesa evitar cobros por consulta y conservar una respuesta honesta ante los límites de cuota. Los puntajes son estimaciones de diseño de 1 a 5, no pruebas de rendimiento. Un valor alto indica mayor calidad o privacidad, menor costo o menor espera.

## Alternativas de arquitectura

Se ponderan calidad al 40 %, costo al 20 %, privacidad al 30 % y latencia al 10 %. Se descarta cualquier opción con privacidad menor que 3.

Arquitectura | Calidad | Costo | Privacidad | Latencia | Total
---|---:|---:|---:|---:|---:
API comercial | 5 | 2 | 3 | 4 | 3,70
Servidor propio | 3 | 4 | 5 | 3 | 3,80
Intermediario | 4 | 4 | 3 | 3 | 3,60

Un servidor propio da mayor control sobre datos, pero la entrega exige usar OpenRouter como intermediario. Si el proyecto tratara información reservada y exigiera privacidad 4, se rechazarían las tres rutas externas de la siguiente tabla.

## Selección dentro de OpenRouter

Modelo | Calidad | Costo | Privacidad | Latencia | Total
---|---:|---:|---:|---:|---:
google/gemma-4-26b-a4b-it:free | 4 | 5 | 3 | 3 | 3,80
openai/gpt-oss-120b | 5 | 2 | 3 | 2 | 3,50
openai/gpt-oss-20b | 4 | 3 | 3 | 4 | 3,50

**Elección para LUMI.** Gemma 4 26B en la ruta gratuita. Para el objetivo de explicar conceptos breves, se prioriza acceso sin costo por encima de la capacidad prevista para problemas complejos. La disponibilidad puede fluctuar. Si la cuota se agota, el usuario recibe un aviso y puede pedir ayuda al instructor. No se activa automáticamente una ruta de pago.

**Sensibilidad.** Con pesos de 60 %, 10 %, 20 % y 10 %, la API comercial pasa al primer lugar en arquitectura y GPT-OSS 120B obtiene 4,00 frente a 3,80 de Gemma. La elección depende de los requisitos.

Ejecuta `node seleccion/matriz.js` desde la raíz para repetir el cálculo. La prueba revisa la suma de pesos, el ordenamiento sin mutar la entrada y el resultado nulo cuando ninguna ruta satisface el umbral.

[Catálogo de OpenRouter](https://openrouter.ai/api/v1/models) · [Modelo seleccionado](https://openrouter.ai/google/gemma-4-26b-a4b-it:free)
