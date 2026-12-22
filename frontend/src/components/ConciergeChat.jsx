import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, MessageCircle, ArrowRight, Headphones } from 'lucide-react';
import api from '../services/api';

const QUICK_PROMPTS = [
  'Delivery time & shipping',
  'Refund & return policy',
  'Received damaged product',
  'Coupon codes & offers',
  'Talk to Customer Support',
];

export default function ConciergeChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Welcome to ARRMORA Concierge. Ask me about delivery, refunds, damaged items, offers, or enter an order # (e.g. ARM-...).',
      actions: [],
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const sendMessage = async (text) => {
    const trimmed = String(text || input).trim();
    if (!trimmed || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { from: 'user', text: trimmed }]);
    setLoading(true);
    try {
      const { data } = await api.post('/assistant/chat', { message: trimmed });
      setMessages((prev) => [
        ...prev,
        {
          from: 'bot',
          text: data.reply,
          actions: data.actions || [],
          escalate: data.escalate,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          from: 'bot',
          text: 'I am having trouble connecting right now. Please reach our Customer Support team directly.',
          actions: [{ label: 'Contact Customer Support', to: '/contact' }],
          escalate: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ duration: 0.25 }}
            className="mb-3 w-[340px] sm:w-[380px] rounded-2xl bg-[#FAF8F5] border border-[#1B3022]/15 shadow-2xl overflow-hidden flex flex-col max-h-[520px]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#133824] to-[#1E5638] text-[#FAF8F5] px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-full bg-[#FFE2A6]/20 text-[#FFE2A6]">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-editorial text-lg leading-none">ARRMORA AI Concierge</p>
                  <p className="text-[10px] uppercase tracking-widest text-[#FFE2A6]/90 mt-0.5">
                    Instant Help · Support Escalation
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close concierge chat"
                className="p-1 rounded-full hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs sm:text-[13px]">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                      m.from === 'user'
                        ? 'bg-[#1B3022] text-[#FAF8F5] rounded-br-xs'
                        : 'bg-white border border-[#1B3022]/10 text-[#1B3022] rounded-bl-xs shadow-xs'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.actions?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {m.actions.map((a) => (
                        <Link
                          key={a.to + a.label}
                          to={a.to}
                          onClick={() => setOpen(false)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors ${
                            m.escalate && a.to === '/contact'
                              ? 'bg-[#9c3d17] text-white hover:bg-[#7d2e0f]'
                              : 'bg-[#EFECE6] text-[#1B3022] hover:bg-[#1B3022] hover:text-white'
                          }`}
                        >
                          {a.to === '/contact' && <Headphones className="w-3 h-3" />}
                          {a.label} <ArrowRight className="w-3 h-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="bg-white border border-[#1B3022]/10 text-[#6E6D68] rounded-2xl px-3.5 py-2 w-fit">
                  Thinking...
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Suggestion Chips */}
            <div className="px-3 py-2 border-t border-[#1B3022]/10 bg-white/60 flex gap-1.5 overflow-x-auto scrollbar-none">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-[#EFECE6] text-[#1B3022] text-[11px] hover:bg-[#1B3022] hover:text-white transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-white border-t border-[#1B3022]/10 flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about delivery, refund, damage..."
                className="flex-1 text-xs sm:text-sm px-3 py-2 rounded-full border border-[#1B3022]/20 outline-none focus:border-[#1B3022]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="p-2.5 rounded-full bg-[#1B3022] text-[#FAF8F5] hover:bg-[#2C4735] disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label="Open ARRMORA AI Concierge"
        className="relative flex items-center gap-2 px-4 py-3 rounded-full bg-[#1B3022] text-[#FAF8F5] shadow-2xl border border-[#C5A880]/40 hover:bg-[#2C4735] transition-colors"
      >
        <MessageCircle className="w-5 h-5 text-[#FFE2A6]" />
        <span className="text-xs uppercase tracking-wider font-medium hidden sm:inline">
          {open ? 'Close' : 'Help AI'}
        </span>
      </motion.button>
    </div>
  );
}
