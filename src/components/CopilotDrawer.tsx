import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Send, Loader2, AlertCircle } from 'lucide-react';
import type { CourseModule } from '../data/courseData';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'error';
  text: string;
}

interface CopilotDrawerProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  activeModule: CourseModule;
  prefillText: string;
  onClearPrefill: () => void;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  isOpen,
  onOpen,
  onClose,
  activeModule,
  prefillText,
  onClearPrefill,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Ask me to explain any Playwright TypeScript concept—from strict Page Objects and custom fixtures to parallel CI sharding.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (prefillText) {
        setInput(prefillText);
        onClearPrefill();
      }
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
    }
  }, [isOpen, prefillText, onClearPrefill]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory
            .filter((m) => m.role === 'user' || m.role === 'model')
            .map((m) => ({ role: m.role, text: m.text })),
          activeModule: {
            num: activeModule.num,
            title: activeModule.title,
            level: activeModule.level,
            file: activeModule.file,
            summary: activeModule.summary,
            takeaways: activeModule.takeaways,
            code: activeModule.code,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Request failed with status ${res.status}`);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply,
        },
      ]);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : 'Unable to reach TraceMind AI Tutor.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: errorMsg,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const quickPrompts = [
    `Why does Module ${activeModule.num} avoid waitForTimeout?`,
    `Explain the TypeScript types in ${activeModule.file}`,
  ];

  const renderMessageContent = (text: string) => {
    const segments = text.split(/(```[\s\S]*?```)/g);
    return segments.map((seg, idx) => {
      if (seg.startsWith('```') && seg.endsWith('```')) {
        const inner = seg.replace(/^```(?:ts|typescript|js)?\n?/, '').replace(/\n?```$/, '');
        return (
          <pre
            key={idx}
            className="mt-2 mb-1 p-3 rounded-sm bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto whitespace-pre"
          >
            {inner}
          </pre>
        );
      }
      return (
        <p key={idx} className="font-body text-body-md whitespace-pre-wrap leading-relaxed">
          {seg.trim()}
        </p>
      );
    });
  };

  return (
    <>
      {/* Floating AI Copilot Trigger */}
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open TraceMind AI Copilot"
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-lg bg-light-secondary text-light-on-secondary font-label text-label-lg shadow-lg hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary transition-colors duration-150 cursor-pointer"
      >
        <Sparkles className="w-4 h-4" aria-hidden="true" />
        <span>TraceMind AI</span>
      </button>

      {/* Interactive AI Copilot Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-light-on-surface/25"
          onClick={onClose}
        >
          <aside
            aria-label="TraceMind AI Copilot"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-light-surface-container-lowest border-l border-light-outline-variant shadow-2xl flex flex-col"
          >
            <div className="p-gutter-lg border-b border-light-outline-variant flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <Sparkles className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <h2 className="font-headline text-title-lg text-light-on-surface truncate">
                    TraceMind AI Tutor
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    Active: Module {activeModule.num} · {activeModule.level}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI Copilot"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-md"
            >
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div
                      key={msg.id}
                      className="self-end max-w-[85%] p-gutter-md rounded-md bg-light-primary text-light-on-primary font-body text-body-md"
                    >
                      {msg.text}
                    </div>
                  );
                }

                if (msg.role === 'error') {
                  return (
                    <div
                      key={msg.id}
                      role="alert"
                      className="p-gutter-md rounded-md bg-light-error-container border border-light-error/30 text-light-on-error-container flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-label-md">Tutor Unavailable</span>
                        <p className="font-body text-body-sm">{msg.text}</p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs text-light-on-surface"
                  >
                    <span className="font-label text-label-md text-light-secondary">
                      TraceMind AI
                    </span>
                    {renderMessageContent(msg.text)}
                  </div>
                );
              })}

              {isLoading && (
                <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center gap-2 text-light-on-surface-variant">
                  <Loader2 className="w-4 h-4 animate-spin text-light-secondary" aria-hidden="true" />
                  <span className="font-body text-body-sm">Analyzing lesson context...</span>
                </div>
              )}
            </div>

            <div className="p-gutter-lg border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void sendQuestion(prompt)}
                    className="text-left px-2.5 py-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface hover:border-light-secondary transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="flex items-center gap-gutter-sm">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about this Playwright lesson..."
                  className="flex-1 min-w-0 px-gutter-md py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-lg bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-accent disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
