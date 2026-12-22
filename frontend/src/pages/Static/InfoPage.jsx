import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, Clock, Send, Sparkles } from 'lucide-react';
import api from '../../services/api';

const CONTENT = {
  about: {
    title: 'Our Story',
    subtitle: 'ARRMORA ORGANIC ATELIER',
    body: 'Born from a reverence for wild-harvested botanicals and quiet luxury, ARRMORA crafts small-batch skincare, hair rituals, and artisanal fragrances without synthetic fillers.',
  },
  contact: {
    title: 'Contact Concierge',
    subtitle: 'WE ARE AT YOUR SERVICE',
    body: 'Reach our private client concierge at concierge@arrmora.com or +91 91149 56222, Monday through Saturday, 10:00 AM – 7:00 PM IST.',
  },
  faq: {
    title: 'Frequently Asked Questions',
    subtitle: 'CLIENT CARE',
    body: 'All ARRMORA formulations are 100% certified organic, cruelty-free, and cold-pressed in small batches. Orders above ₹1,499 qualify for complimentary express shipping.',
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'LEGAL',
    body: 'ARRMORA respects your privacy. We never sell personal data or store payment card details. All transactions are encrypted and processed securely.',
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'LEGAL',
    body: 'By accessing and placing an order with ARRMORA, you agree to our terms of service, pricing, and authentic single-vendor policies.',
  },
  shipping: {
    title: 'Shipping Policy',
    subtitle: 'DELIVERY',
    body: 'Orders are dispatched within 24–48 hours and delivered within 3–5 business days across India.',
  },
  returns: {
    title: 'Return & Refund Policy',
    subtitle: 'CLIENT CARE',
    body: 'Unopened formulations in original packaging may be returned within 14 days of delivery for a full refund.',
  },
};

export default function InfoPage({ type = 'about' }) {
  const data = CONTENT[type] || CONTENT.about;
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus({ type: '', text: 'Sending...' });
    try {
      const res = await api.post('/contact', form);
      setStatus({ type: 'success', text: res.data.message });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Could not reach server. Please ensure the backend is running and try again.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Animated Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#133824] via-[#1E5638] to-[#0E291B] text-[#FAF8F5] p-8 sm:p-12 shadow-xl"
      >
        <motion.span
          aria-hidden="true"
          animate={{ x: [-30, 50, -30], y: [-20, 30, -20], scale: [1, 1.25, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-12 -top-12 w-64 h-64 rounded-full bg-[#57C284]/25 blur-2xl pointer-events-none"
        />
        <motion.span
          aria-hidden="true"
          animate={{ x: [30, -40, 30], y: [20, -25, 20], scale: [1.15, 0.9, 1.15] }}
          transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-12 -bottom-12 w-72 h-72 rounded-full bg-[#FFE2A6]/20 blur-2xl pointer-events-none"
        />
        <motion.span
          aria-hidden="true"
          animate={{ x: ['-130%', '240%'] }}
          transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 pointer-events-none"
        />
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 180 180"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute right-6 top-1/2 -translate-y-1/2 w-44 h-44 opacity-25 pointer-events-none hidden sm:block"
        >
          <circle cx="90" cy="90" r="80" fill="none" stroke="#FFE2A6" strokeWidth="1.2" strokeDasharray="5 10" />
          <circle cx="170" cy="90" r="3.5" fill="#FFE2A6" />
        </motion.svg>

        <div className="relative z-10 max-w-2xl space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-[#FFE2A6] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '5s' }} /> {data.subtitle}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl">{data.title}</h1>
          <p className="text-sm sm:text-base text-[#FAF8F5]/85 leading-relaxed">{data.body}</p>
        </div>
      </motion.div>

      {type === 'contact' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Concierge Info Cards (stretched to match form height) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            {[
              { icon: Mail, label: 'Private Concierge Email', value: 'concierge@arrmora.com' },
              { icon: Phone, label: 'Telephone Concierge', value: '+91 91149 56222' },
              { icon: Clock, label: 'Atelier Hours', value: 'Mon – Sat, 10:00 AM – 7:00 PM IST' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  className="flex-1 bg-white rounded-2xl border border-[#1B3022]/10 p-5 flex items-center gap-4 shadow-xs hover:shadow-md transition-shadow"
                >
                  <span className="p-3.5 rounded-xl bg-[#EFECE6] text-[#1B3022] shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[#6E6D68]">{item.label}</p>
                    <p className="text-sm font-medium text-[#1B3022] mt-0.5 truncate">{item.value}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right: Animated Contact Form */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-7 bg-white rounded-2xl border border-[#1B3022]/10 p-6 sm:p-8 flex flex-col justify-between space-y-4 shadow-sm"
          >
            <div className="space-y-4">
              <h2 className="font-editorial text-2xl text-[#1B3022]">Send a Message</h2>
              <AnimatePresence mode="wait">
                {status.text && (
                  <motion.p
                    key={status.text}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className={`text-xs px-3.5 py-2.5 rounded-lg border ${
                      status.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : status.type === 'error'
                          ? 'bg-red-50 border-red-200 text-red-700'
                          : 'bg-[#FAF8F5] border-[#1B3022]/10 text-[#5C665E]'
                    }`}
                  >
                    {status.text}
                  </motion.p>
                )}
              </AnimatePresence>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Your Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-[#1B3022]/20 px-4 py-3 text-sm outline-none focus:border-[#1B3022] transition-colors"
                />
                <input
                  required
                  type="email"
                  placeholder="Your Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-[#1B3022]/20 px-4 py-3 text-sm outline-none focus:border-[#1B3022] transition-colors"
                />
              </div>
              <input
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-xl border border-[#1B3022]/20 px-4 py-3 text-sm outline-none focus:border-[#1B3022] transition-colors"
              />
              <textarea
                required
                rows={4}
                placeholder="How can we assist you?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-[#1B3022]/20 px-4 py-3 text-sm outline-none focus:border-[#1B3022] transition-colors resize-none"
              />
            </div>
            <div>
              <motion.button
                type="submit"
                disabled={sending}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C4735] disabled:opacity-60 shadow-md"
              >
                <Send className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Send Message'}
              </motion.button>
            </div>
          </motion.form>
        </div>
      )}
    </div>
  );
}
