import { z } from "zod";

export const MODEL = "google/gemma-4-26b-a4b-it:free";
export const MAX_MESSAGE = 2000;
export const MAX_HISTORY = 40;
export const MAX_CONTEXT = 24000;
export const COOLDOWN_MS = 10000;
export const REFERENCES = [
  { title: "HTML · Estructura de la web", url: "https://developer.mozilla.org/es/docs/Web/HTML" },
  { title: "CSS · Estilos y presentación", url: "https://developer.mozilla.org/es/docs/Web/CSS" },
  {
    title: "JavaScript · Guía del lenguaje",
    url: "https://developer.mozilla.org/es/docs/Web/JavaScript/Guide",
  },
] as const;

export function redactPersonalData(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[correo oculto]")
    .replace(
      /\b(?:c[eé]dula|cc|c\.c\.|dni|documento|pasaporte|identificaci[oó]n)\s*(?:n[uú]mero|no\.?|n°)?\s*[:#=]?\s*[A-Z0-9][A-Z0-9. -]{4,22}[A-Z0-9]\b/gi,
      "[documento oculto]",
    )
    .replace(/\+?\d[\d ().-]{5,24}\d/g, (match) => {
      const digits = match.replace(/\D/g, "").length;
      return digits >= 7 && digits <= 16 ? "[número personal oculto]" : match;
    });
}

export const ChatSchema = z
  .object({
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().min(1).max(6000).transform(redactPersonalData),
        }),
      )
      .min(1)
      .max(MAX_HISTORY),
  })
  .superRefine(({ messages }, ctx) => {
    const last = messages.at(-1);
    if (last?.role !== "user")
      ctx.addIssue({ code: "custom", message: "El último mensaje debe ser del estudiante." });
    if (last && last.content.length > MAX_MESSAGE)
      ctx.addIssue({ code: "custom", message: "El mensaje supera el límite." });
    if (messages.reduce((total, m) => total + m.content.length, 0) > MAX_CONTEXT)
      ctx.addIssue({ code: "custom", message: "La conversación supera el límite." });
    messages.forEach((message, index) => {
      if (message.role !== (index % 2 === 0 ? "user" : "assistant"))
        ctx.addIssue({ code: "custom", message: "Historial inválido." });
    });
  });
export type ChatInput = z.infer<typeof ChatSchema>;

export function needsPerson(text: string): boolean {
  return /\b(calificaci[oó]n(?:es)?|notas?|promedio|salud|m[eé]dic[oa]|medicina|depresi[oó]n|ansiedad|suicid\w*|dinero|pago\w*|beca\w*|deuda\w*|inversi[oó]n|finanzas?|permanencia|expulsi[oó]n|retiro|deserci[oó]n|matr[ií]cula)\b/i.test(
    text,
  );
}
export function canSend(lastSent: number, now: number, pending: boolean): boolean {
  return !pending && now - lastSent >= COOLDOWN_MS;
}

// Links are restricted to verified documentation. Images and HTML are never rendered.
export function safeAnswer(text: string): string {
  const allowed = new Set<string>(REFERENCES.map((reference) => reference.url));
  return redactPersonalData(text)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "[imagen omitida]")
    .replace(/(?:https?:\/\/|www\.)[^\s<>\)\]]+/gi, (url) =>
      allowed.has(url) ? url : "[enlace no verificado omitido]",
    )
    .replace(/<[^>]+>/g, "")
    .slice(0, 6000);
}
export const PERSON_REPLY =
  "Este tema requiere acompañamiento de una persona. Habla con tu instructor o con el equipo de RIWI para asuntos de notas, salud, dinero o permanencia. No puedo tomar decisiones ni confirmar información institucional. Puedes usar «Ayuda con mi instructor» para preparar un borrador, sin datos personales.";

export function instructorDraft(question: string): string {
  const topic = redactPersonalData(question).slice(0, 700);
  return `Hola, instructor/a.\n\nMe gustaría pedir orientación${topic ? ` sobre esta duda:\n«${topic}»` : " sobre un tema que estoy estudiando."}\n\nHe intentado revisarlo por mi cuenta, pero necesito ayuda para entender el siguiente paso. ¿Podemos conversarlo?\n\nGracias por tu acompañamiento.\n\n(Borrador para revisar. No se ha enviado.)`;
}
