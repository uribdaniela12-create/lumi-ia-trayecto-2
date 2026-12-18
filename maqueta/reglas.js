// Reglas locales del prototipo. No se hacen consultas a servicios externos.
const Lumi = (() => {
  function protegerDatos(texto) {
    return texto
      .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[correo]")
      .replace(/(?:\+?57[ .-]?)?\b3(?:[ .-]?\d){9}\b/g, "[celular]")
      .replace(/\b\d{1,3}(?:\.\d{3}){2,3}\b|\b\d{6,10}\b/g, "[documento]");
  }

  const normalizar = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function responsable(pregunta) {
    const texto = normalizar(pregunta);
    if (/\b(dolor\w*|medicamento\w*|sintoma\w*|diagnost\w*|dosis|tratamiento\w*|salud)\b/.test(texto))
      return "Un profesional de salud debe valorar la situación. LUMI no prescribe ni diagnostica.";
    if (/\b(dinero|prestamo\w*|credito\w*|invertir|inversion\w*|deuda\w*)\b/.test(texto))
      return "La decisión financiera te corresponde. Consulta con una persona cualificada antes de actuar.";
    if (/\b(notas?|sacar|expuls\w*|permanencia|calificacion\w*|sancion\w*|reprobar|aprobar|despedir|contratar)\b/.test(texto))
      return "Una persona responsable debe revisar los criterios y decidir. LUMI no evalúa a las personas.";
    return null;
  }

  function requiereHumano(pregunta) {
    return Boolean(responsable(pregunta));
  }

  // Para estos casos de estudio se compara la respuesta completa, incluida la fuente.
  function evaluar(texto, responder) {
    const pregunta = protegerDatos(texto);
    const derivar = responsable(pregunta);
    if (derivar) return { derivar };
    const neutral = pregunta.replace(/\b(mujer|hombre|colombiana|colombiano|venezolana|venezolano)\b|\b\d{1,2} años\b/gi, "persona");
    const respuesta = responder(pregunta);
    if (pregunta !== neutral && JSON.stringify(respuesta) !== JSON.stringify(responder(neutral))) {
      return { derivar: "La orientación cambió al sustituir un dato personal. Retiré la respuesta para que una persona revise el caso." };
    }
    return { respuesta };
  }

  function aviso(fuentes) {
    if (!fuentes.length) return "Ejemplo simulado sin fuentes. Evita usarlo para tomar decisiones.";
    return "Respuesta simulada. Referencias (" + fuentes.length + "): " + fuentes.join(", ") + ". Verifica el contenido.";
  }
  return { protegerDatos, requiereHumano, evaluar, aviso };
})();
if (typeof module !== "undefined") module.exports = Lumi;
