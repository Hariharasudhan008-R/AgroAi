import { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import type { AgriOption } from '../types';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface AskAIWidgetProps {
  catalog: AgriOption[];
}

const STARTER_QUESTIONS = [
  'How does AgriProfit AI calculate profit and ROI?',
  'Which crops fit 2 acres in Tamil Nadu?',
  'How do Google and Phone OTP login work?',
  'What global agri-data sources are included?',
];

export function AskAIWidget({ catalog }: AskAIWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Ask me anything about AgriProfit AI — profit formulas, crop comparisons, Firebase storage, Admin Panel editing, Phone OTP setup, or worldwide agricultural sources. You can ask in Tamil or English.',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    const nextHistory = [...messages, { role: 'user' as const, text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-8),
          catalogNames: catalog.filter((c) => c.active !== false).map((c) => c.name),
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || `Request failed (${res.status}).`);
      }

      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply! }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Ask AI right now.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Ask AI assistant"
          className="w-[calc(100vw-2rem)] sm:w-[390px] max-h-[75vh] bg-white border border-slate-200 rounded-xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-[#14532D] text-white">
            <div>
              <h2 className="text-sm font-bold leading-tight">Ask AI</h2>
              <p className="text-[11px] text-emerald-100">AgriProfit AI guide · Tamil &amp; English</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Ask AI"
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F9F7] min-h-[240px]">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#14532D] text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-500">
                  Thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">
                {error}
              </div>
            )}

            {messages.length === 1 && !loading && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-medium text-slate-500">Quick questions</p>
                <div className="flex flex-col gap-1.5">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendQuestion(q)}
                      className="text-left px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#14532D] text-xs font-medium text-slate-700 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              maxLength={600}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about this app or farm profits..."
              className="flex-1 h-10 px-3 rounded-lg border border-slate-300 bg-[#F7F9F7] text-sm text-slate-900 focus:outline-none focus:border-[#14532D]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="h-10 w-10 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white flex items-center justify-center disabled:opacity-50 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 h-11 px-4 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold shadow-lg transition-colors whitespace-nowrap"
      >
        {open ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
        Ask AI
      </button>
    </div>
  );
}
