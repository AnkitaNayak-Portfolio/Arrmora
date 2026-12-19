import { useState } from 'react';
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
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-12 space-y-5">
      <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880]">{data.subtitle}</p>
      <h1 className="font-editorial text-3xl sm:text-4xl text-[#1B3022]">{data.title}</h1>
      <p className="text-sm sm:text-base text-[#5C665E] leading-relaxed">{data.body}</p>

      {type === 'contact' && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#1B3022]/10 p-6 sm:p-8 space-y-4 mt-4">
          <h2 className="font-editorial text-2xl text-[#1B3022]">Send a Message</h2>
          {status.text && (
            <p
              className={`text-xs px-3 py-2 border ${
                status.type === 'success'
                  ? 'bg-[#1B3022]/5 border-[#1B3022]/20 text-[#1B3022]'
                  : status.type === 'error'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-[#FAF8F5] border-[#1B3022]/10 text-[#5C665E]'
              }`}
            >
              {status.text}
            </p>
          )}
          <input required placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border px-4 py-2.5 text-sm outline-none" />
          <input required type="email" placeholder="Your Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border px-4 py-2.5 text-sm outline-none" />
          <input placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full border px-4 py-2.5 text-sm outline-none" />
          <textarea required rows={4} placeholder="How can we assist you?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full border px-4 py-2.5 text-sm outline-none" />
          <button
            type="submit"
            disabled={sending}
            className="px-8 py-3 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C4735] disabled:opacity-60"
          >
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
}
