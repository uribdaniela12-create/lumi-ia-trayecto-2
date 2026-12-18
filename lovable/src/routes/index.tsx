import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import type { UIMessage } from "ai";
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Code2,
  Copy,
  FileText,
  GraduationCap,
  HeartHandshake,
  Info,
  Leaf,
  Menu,
  MessageCircle,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { askLumi } from "@/lib/lumi.functions";
import {
  canSend,
  COOLDOWN_MS,
  instructorDraft,
  MAX_CONTEXT,
  MAX_HISTORY,
  MAX_MESSAGE,
  MODEL,
  redactPersonalData,
  REFERENCES,
} from "@/lib/lumi";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LUMI AI · Tu espacio para aprender" },
      {
        name: "description",
        content:
          "Un poco de curiosidad, muchas posibilidades. Aprende HTML, CSS, JavaScript y técnicas de estudio con LUMI AI, el asistente educativo de RIWI.",
      },
      { property: "og:title", content: "LUMI AI · Tu espacio para aprender" },
      {
        property: "og:description",
        content:
          "Pregunta, comprende y practica. Tu asistente educativo de RIWI, en español y sin registro.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LumiPage,
});

const SUGGESTIONS = [
  {
    title: "Construye tus bases",
    category: "HTML",
    description: "Entiende la estructura de una página web.",
    prompt: "Explícame la estructura básica de una página HTML con un ejemplo sencillo.",
    icon: Code2,
    style: "html",
  },
  {
    title: "Dale vida a tus ideas",
    category: "CSS",
    description: "Explora estilos, diseños y un poco de color.",
    prompt: "¿Cómo funciona Flexbox en CSS? Muéstrame un ejemplo sencillo.",
    icon: FileText,
    style: "css",
  },
  {
    title: "Piensa en código",
    category: "JavaScript",
    description: "Resuelve dudas, paso a paso y sin afán.",
    prompt: "¿Cuál es la diferencia entre let y const en JavaScript?",
    icon: Code2,
    style: "javascript",
  },
  {
    title: "Encuentra tu ritmo",
    category: "Estudio",
    description: "Aprende a aprender, a tu manera.",
    prompt: "Ayúdame a organizar una sesión de estudio para practicar programación.",
    icon: BookOpen,
    style: "study",
  },
];

function LumiMark({ large = false }: { large?: boolean }) {
  return (
    <span className={`lumi-mark ${large ? "lumi-mark-large" : ""}`} aria-hidden="true">
      <span>L</span>
      <i />
    </span>
  );
}
function messageText(message: UIMessage): string {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
}

function LumiPage() {
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [privacyNote, setPrivacyNote] = useState(false);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<"privacy" | "references" | "instructor" | "new" | null>(
    null,
  );
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const lastSent = useRef(0);
  const busy = useRef(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const callLumi = useServerFn(askLumi);
  const mutation = useMutation({ mutationFn: callLumi });

  useEffect(() => {
    setReady(true);
    textarea.current?.focus();
  }, []);
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(
      () =>
        setCooldown(Math.max(0, Math.ceil((lastSent.current + COOLDOWN_MS - Date.now()) / 1000))),
      500,
    );
    return () => window.clearInterval(timer);
  }, [cooldown]);

  function selectPrompt(prompt: string) {
    setInput(prompt);
    setMenuOpen(false);
    textarea.current?.focus();
  }
  function openInstructor() {
    setDraft(
      instructorDraft(
        messageText(
          [...messages].reverse().find((message) => message.role === "user") ?? {
            id: "empty",
            role: "user",
            parts: [],
          },
        ),
      ),
    );
    setCopied(false);
    setMenuOpen(false);
    setDialog("instructor");
  }
  function resetChat() {
    setMessages([]);
    setError(null);
    setInput("");
    setPrivacyNote(false);
    setDialog(null);
    setMenuOpen(false);
    textarea.current?.focus();
  }
  function requestNew() {
    if (messages.length) setDialog("new");
    else resetChat();
  }

  async function send(text: string) {
    const raw = text.trim();
    if (!raw || !canSend(lastSent.current, Date.now(), busy.current)) return;
    if (raw.length > MAX_MESSAGE) {
      setError("Tu pregunta puede tener hasta 2.000 caracteres.");
      return;
    }
    const clean = redactPersonalData(raw);
    if (clean !== raw) setPrivacyNote(true);
    const user: UIMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: clean }],
    };
    // A failed user turn remains visible but is replaced on retry, never sent as two consecutive user turns.
    const previous = messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
    const next = [...previous, user];
    if (
      next.length > MAX_HISTORY ||
      next.reduce((total, m) => total + messageText(m).length, 0) > MAX_CONTEXT
    ) {
      setError("Esta conversación alcanzó su límite. Inicia una nueva para seguir aprendiendo.");
      return;
    }
    busy.current = true;
    lastSent.current = Date.now();
    setCooldown(10);
    setMessages(next);
    setInput("");
    setError(null);
    try {
      const result = await mutation.mutateAsync({
        data: {
          messages: next.map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: redactPersonalData(messageText(m)),
          })),
        },
      });
      if (result.error) {
        setError(result.error);
        setInput(clean);
      } else if (result.answer)
        setMessages([
          ...next,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            parts: [{ type: "text", text: result.answer }],
          },
        ]);
    } catch {
      setError(
        "No pudimos completar la solicitud. Inténtalo de nuevo; no se recibió una respuesta de IA.",
      );
      setInput(clean);
    } finally {
      busy.current = false;
      textarea.current?.focus();
    }
  }

  const Sidebar = (
    <>
      <div className="brand">
        <LumiMark />
        <div>
          <span className="brand-name">
            LUMI <span>AI</span>
          </span>
          <span className="brand-by">
            Un asistente de <strong>RIWI</strong>
          </span>
        </div>
      </div>
      <Button className="new-chat" onClick={requestNew} disabled={mutation.isPending}>
        <Plus size={18} /> Nueva conversación
      </Button>
      <div className="sidebar-section-label">TU ESPACIO</div>
      <button
        className="sidebar-link selected"
        onClick={() => {
          setMenuOpen(false);
          textarea.current?.focus();
        }}
      >
        <MessageCircle size={18} /> Aprendamos juntos <ChevronRight size={14} />
      </button>
      <div className="sidebar-section-label topics-label">EXPLORA UN TEMA</div>
      <nav aria-label="Temas de aprendizaje">
        {SUGGESTIONS.map((suggestion) => (
          <button
            className="sidebar-link"
            key={suggestion.category}
            onClick={() => selectPrompt(suggestion.prompt)}
          >
            <suggestion.icon size={18} />
            <span>{suggestion.category}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="learning-note">
          <span className="note-icon">
            <Leaf size={20} />
          </span>
          <h3>Cada pregunta cuenta.</h3>
          <p>
            No tienes que saberlo todo.
            <br />
            Solo tener ganas de aprender.
          </p>
        </div>
        <button className="sidebar-link" onClick={openInstructor}>
          <HeartHandshake size={18} /> Ayuda con mi instructor
        </button>
        <button
          className="sidebar-link"
          onClick={() => {
            setDialog("references");
            setMenuOpen(false);
          }}
        >
          <BookOpen size={18} /> Recursos verificados <ArrowUpRight size={14} />
        </button>
        <div className="sidebar-footer">
          <span className="riwi-word">
            RIWI<span>®</span>
          </span>
          <span>El conocimiento transforma.</span>
        </div>
      </div>
    </>
  );

  return (
    <div className="lumi-app">
      <aside className="sidebar">{Sidebar}</aside>
      {menuOpen && (
        <div className="mobile-nav">
          <button
            className="mobile-backdrop"
            aria-label="Cerrar menú"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="sidebar mobile-sidebar">
            <Button
              className="mobile-close"
              variant="ghost"
              size="icon"
              aria-label="Cerrar navegación"
              onClick={() => setMenuOpen(false)}
            >
              <X />
            </Button>
            {Sidebar}
          </aside>
        </div>
      )}
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-title">
            <Button
              variant="ghost"
              size="icon"
              className="menu-toggle"
              aria-label="Abrir menú"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </Button>
            <span>Un espacio para tu curiosidad</span>
          </div>
          <button className="privacy-badge" onClick={() => setDialog("privacy")}>
            <ShieldCheck size={15} /> Sin registro. Sin historial guardado.
          </button>
        </header>
        <div className="chat-area">
          {messages.length === 0 ? (
            <section className="welcome">
              <div className="welcome-identity">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <LumiMark large />
                <span className="orbit-dot" />
              </div>
              <div className="eyebrow">HOLA, SOY LUMI</div>
              <h1>
                Tu próxima idea
                <br />
                empieza <span>aquí.</span>
              </h1>
              <p className="welcome-description">
                Una duda, un reto o algo nuevo por descubrir.
                <br />
                Aprendamos juntos, un paso a la vez.
              </p>
              <div className="suggestions-title">
                <span>¿POR DÓNDE EMPEZAMOS?</span>
                <span className="suggestions-line" />
              </div>
              <div className="suggestions-grid">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.category}
                    className="suggestion-card"
                    onClick={() => selectPrompt(suggestion.prompt)}
                  >
                    <div className="suggestion-top">
                      <span className={`topic-icon ${suggestion.style}`}>
                        <suggestion.icon size={20} />
                      </span>
                      <span className="topic-tag">{suggestion.category}</span>
                      <ArrowUpRight className="suggestion-arrow" size={17} />
                    </div>
                    <h2>{suggestion.title}</h2>
                    <p>{suggestion.description}</p>
                  </button>
                ))}
              </div>
              <div className="welcome-footnote">
                <GraduationCap size={16} />
                <span>No hay preguntas pequeñas. Este es tu lugar para aprender.</span>
              </div>
            </section>
          ) : (
            <Conversation className="transcript" aria-label="Conversación con LUMI">
              <ConversationContent className="transcript-content">
                {messages.map((message) => (
                  <Message key={message.id} from={message.role}>
                    <div className={`message-label ${message.role === "user" ? "user-label" : ""}`}>
                      {message.role === "assistant" ? (
                        <>
                          <LumiMark />
                          <span>
                            LUMI <span className="ai-label">AI</span>
                          </span>
                        </>
                      ) : (
                        <span>Tú</span>
                      )}
                    </div>
                    <MessageContent
                      className={message.role === "user" ? "user-bubble" : "assistant-bubble"}
                    >
                      <MessageResponse>{messageText(message)}</MessageResponse>
                    </MessageContent>
                    {message.role === "assistant" && (
                      <button className="message-help" onClick={openInstructor}>
                        <HeartHandshake size={14} /> Revisar con mi instructor
                      </button>
                    )}
                  </Message>
                ))}
                {mutation.isPending && (
                  <Message from="assistant">
                    <div className="message-label">
                      <LumiMark />
                      <span>LUMI AI</span>
                    </div>
                    <Shimmer>Estoy preparando tu respuesta…</Shimmer>
                  </Message>
                )}
              </ConversationContent>
              <ConversationScrollButton aria-label="Ir al último mensaje" />
            </Conversation>
          )}
        </div>
        <div className="composer-zone">
          {error && (
            <div role="alert" className="error-banner">
              <Info size={18} />
              <div>
                <strong>No pudimos continuar</strong>
                <p>{error}</p>
              </div>
              <button aria-label="Cerrar aviso de error" onClick={() => setError(null)}>
                <X size={16} />
              </button>
            </div>
          )}
          {privacyNote && (
            <p className="redaction-note" role="status">
              <ShieldCheck size={14} /> Se ocultaron posibles datos personales antes del envío.
            </p>
          )}
          <PromptInput className="lumi-composer" onSubmit={async ({ text }) => send(text)}>
            <PromptInputTextarea
              ref={textarea}
              value={input}
              aria-label="Tu pregunta para LUMI"
              placeholder="¿Qué te gustaría aprender hoy?"
              maxLength={MAX_MESSAGE}
              disabled={!ready || mutation.isPending}
              onChange={(event) => {
                const clean = redactPersonalData(event.target.value);
                if (clean !== event.target.value) setPrivacyNote(true);
                setInput(clean);
              }}
            />
            <PromptInputFooter>
              <div className="composer-hint">
                <span className="model-dot" />
                <span>LUMI AI</span>
                <span className="hint-separator">·</span>
                <span>
                  {cooldown > 0
                    ? `Próximo envío en ${cooldown}s`
                    : "Pregunta. Comprende. Practica."}
                </span>
              </div>
              <span className="char-count">
                {input.length}/{MAX_MESSAGE}
              </span>
              <PromptInputSubmit
                aria-label="Enviar pregunta"
                status={mutation.isPending ? "submitted" : "ready"}
                disabled={!ready || !input.trim() || mutation.isPending || cooldown > 0}
                className="send-button"
              >
                {mutation.isPending ? undefined : <ArrowUp size={20} />}
              </PromptInputSubmit>
            </PromptInputFooter>
          </PromptInput>
          <div className="permanent-notice">
            <ShieldCheck size={14} />
            <p>Usas IA. Verifica las respuestas y no compartas datos personales</p>
            <button aria-label="Información sobre privacidad" onClick={() => setDialog("privacy")}>
              <Info size={14} />
            </button>
          </div>
          <div className="model-info">
            <span>Modelo: {MODEL}</span>
            <span>
              Con el acompañamiento de <strong>RIWI</strong>
            </span>
          </div>
        </div>
      </main>
      <Dialog
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        <DialogContent className="lumi-dialog">
          <DialogHeader>
            <DialogTitle>
              {dialog === "instructor"
                ? "Una conversación también ayuda"
                : dialog === "references"
                  ? "Aprende con fuentes verificables"
                  : dialog === "new"
                    ? "¿Empezamos de nuevo?"
                    : "Tu privacidad importa"}
            </DialogTitle>
            <DialogDescription>
              {dialog === "instructor"
                ? "Un borrador para pedir orientación a tu instructor. Revísalo y compártelo tú; LUMI no lo envía."
                : dialog === "references"
                  ? "Documentación oficial de MDN para contrastar lo que aprendes. No es una verificación en tiempo real de las respuestas de IA."
                  : dialog === "new"
                    ? "Se borrará la conversación de esta pestaña. No podrás recuperarla."
                    : "Sin cuenta, sin conversaciones guardadas y con cuidado de tus datos."}
            </DialogDescription>
          </DialogHeader>
          {dialog === "instructor" && (
            <>
              <Textarea
                className="draft-textarea"
                aria-label="Borrador para el instructor"
                value={draft}
                onChange={(event) => setDraft(redactPersonalData(event.target.value))}
                maxLength={2000}
              />
              <p className="dialog-note">
                No incluyas correos, celulares, documentos ni información sensible.
              </p>
              <Button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(redactPersonalData(draft));
                    setCopied(true);
                  } catch {
                    setCopied(false);
                    setError("No se pudo copiar. Selecciona el borrador y cópialo manualmente.");
                  }
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Borrador copiado" : "Copiar borrador"}
              </Button>
            </>
          )}
          {dialog === "references" && (
            <div className="reference-list">
              {REFERENCES.map((reference) => (
                <a
                  key={reference.url}
                  href={reference.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <BookOpen size={20} />
                  <div>
                    <strong>{reference.title}</strong>
                    <span>developer.mozilla.org</span>
                  </div>
                  <ArrowUpRight size={18} />
                </a>
              ))}
            </div>
          )}
          {dialog === "new" && (
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialog(null)}>
                Seguir aquí
              </Button>
              <Button onClick={resetChat} disabled={mutation.isPending}>
                Nueva conversación
              </Button>
            </div>
          )}
          {dialog === "privacy" && (
            <div className="privacy-details">
              <p>
                <strong>Solo en esta pestaña.</strong> Al recargar, cerrar la pestaña o iniciar otra
                conversación, se borra el historial de la app. No usamos almacenamiento del
                navegador para guardarlo.
              </p>
              <p>
                <strong>Antes de enviar.</strong> Ocultamos patrones de correos, celulares y
                documentos en la app y de nuevo en el servidor. La detección no es infalible: evita
                compartir datos personales, incluidos nombres e información sensible.
              </p>
              <p>
                <strong>Un servicio externo.</strong> Las preguntas y el historial ya filtrados se
                envían a OpenRouter para generar respuestas. No podemos garantizar ausencia de
                conservación por parte del proveedor.
              </p>
              <p>
                <strong>Un apoyo, no una autoridad.</strong> LUMI ayuda con programación y estudio.
                Notas, salud, dinero y permanencia requieren una persona de RIWI.
              </p>
              <p>
                <strong>Límites.</strong> 2.000 caracteres por pregunta, 40 mensajes y 24.000
                caracteres de contexto. Una solicitud a la vez y 10 segundos entre envíos por
                pestaña; esto no impide abuso fuera de la app.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
