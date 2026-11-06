import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { MessageCircle, X, RotateCcw, ArrowUpRight, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { whatsapp } from "@/lib/site-meta";

export default function ProductChat() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), []);
  const { messages, sendMessage, status, error, stop, setMessages, clearError } = useChat({
    transport,
  });
  const busy = status === "submitted" || status === "streaming";
  useEffect(() => {
    if (open && !busy) panelRef.current?.querySelector("textarea")?.focus();
  }, [open, busy]);
  const ask = (question: string) => {
    if (busy || !question.trim()) return;
    clearError();
    setText("");
    void sendMessage({ text: question.trim() });
    panelRef.current?.querySelector("textarea")?.focus();
  };

  return (
    <div className="product-chat">
      {open && (
        <section
          ref={panelRef}
          role="dialog"
          aria-label="Assistente 5maxx"
          className="chat-panel"
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
        >
          <header className="flex items-center gap-3 border-b border-border px-4 py-3">
            <img src="/favicon.png" alt="" className="h-10 w-10 rounded-sm" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-bold uppercase">Assistente 5maxx</h2>
              <p className="text-[10px] text-muted-foreground">Atendimento com IA</p>
            </div>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Nova conversa"
              title="Nova conversa"
              disabled={busy}
              onClick={() => {
                setMessages([]);
                clearError();
                setText("");
              }}
            >
              <RotateCcw />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Fechar chat"
              title="Fechar chat"
              onClick={() => setOpen(false)}
            >
              <X />
            </Button>
          </header>
          <Conversation className="min-h-0 flex-1">
            <ConversationContent className="gap-5 p-4">
              {messages.length === 0 && (
                <div className="py-3">
                  <h3 className="font-display text-2xl uppercase">Qual ferramenta você procura?</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    Olá! Sou o assistente virtual da 5maxx. Em qual aplicação posso ajudar?
                  </p>
                  <div className="mt-5 flex flex-col gap-2">
                    {[
                      "Ferramentas para PPF",
                      "Espátulas para comunicação visual",
                      "Falar com o comercial",
                    ].map((q) => (
                      <Button
                        key={q}
                        variant="line"
                        className="h-auto justify-between whitespace-normal py-3 text-left text-xs"
                        onClick={() => ask(q)}
                      >
                        {q}
                        <ArrowUpRight />
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((message) => (
                <Message key={message.id} from={message.role}>
                  <MessageContent className={message.role === "user" ? "chat-user" : "chat-answer"}>
                    {message.parts.map((part, i) =>
                      part.type === "text" ? (
                        <MessageResponse
                          key={i}
                          isAnimating={busy && message.id === messages.at(-1)?.id}
                        >
                          {part.text}
                        </MessageResponse>
                      ) : null,
                    )}
                  </MessageContent>
                </Message>
              ))}
              {status === "submitted" && (
                <div role="status">
                  <Shimmer>Consultando os produtos…</Shimmer>
                </div>
              )}
              {error && (
                <div
                  role="alert"
                  className="break-words border-l-2 border-destructive pl-3 text-xs leading-6 text-foreground"
                >
                  {error.message}
                </div>
              )}
            </ConversationContent>
            <ConversationScrollButton aria-label="Ir para a última mensagem" />
          </Conversation>
          <div className="border-t border-border p-3">
            <PromptInput onSubmit={({ text: question }) => ask(question)} className="bg-background">
              <PromptInputTextarea
                aria-label="Sua pergunta"
                placeholder="Pergunte sobre um produto…"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={12000}
                className="min-h-16 text-sm"
              />
              <PromptInputFooter className="justify-between">
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-muted-foreground hover:text-primary"
                >
                  Comercial <ArrowUpRight className="inline h-3 w-3" />
                </a>
                <PromptInputSubmit
                  status={status}
                  onStop={stop}
                  disabled={!busy && !text.trim()}
                  aria-label={busy ? "Parar resposta" : "Enviar pergunta"}
                  title={busy ? "Parar resposta" : "Enviar pergunta"}
                >
                  {!busy && <Send />}
                </PromptInputSubmit>
              </PromptInputFooter>
            </PromptInput>
          </div>
        </section>
      )}
      <Button
        variant="brand"
        className="chat-launcher h-12 gap-3 px-4"
        aria-label={open ? "Fechar assistente 5maxx" : "Abrir assistente 5maxx"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X /> : <MessageCircle />}
        <span>Dúvidas sobre produtos?</span>
      </Button>
    </div>
  );
}
