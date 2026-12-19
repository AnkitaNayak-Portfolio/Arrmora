import { useState, useEffect } from 'react';

export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const choice = localStorage.getItem('arrmora_consent');
    if (!choice) setVisible(true);
    else if (choice === 'accepted' && import.meta.env.VITE_GA_MEASUREMENT_ID) {
      loadGa(import.meta.env.VITE_GA_MEASUREMENT_ID);
    }
  }, []);

  const loadGa = (id) => {
    if (document.getElementById('ga-script')) return;
    const s = document.createElement('script');
    s.id = 'ga-script';
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(['js', new Date()]);
    window.dataLayer.push(['config', id]);
  };

  const decide = (status) => {
    localStorage.setItem('arrmora_consent', status);
    setVisible(false);
    if (status === 'accepted' && import.meta.env.VITE_GA_MEASUREMENT_ID) {
      loadGa(import.meta.env.VITE_GA_MEASUREMENT_ID);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-[#1B3022] text-[#FAF8F5] p-5 shadow-2xl border border-[#C5A880]/40 space-y-3">
      <p className="text-xs leading-relaxed text-[#FAF8F5]/85">
        ARRMORA uses essential cookies for your bag and session, plus optional analytics if you consent.
      </p>
      <div className="flex gap-3 justify-end">
        <button
          onClick={() => decide('declined')}
          className="px-4 py-1.5 border border-[#FAF8F5]/30 text-[10px] uppercase tracking-widest hover:bg-white/10"
        >
          Decline
        </button>
        <button
          onClick={() => decide('accepted')}
          className="px-4 py-1.5 bg-[#C5A880] text-[#1B3022] text-[10px] uppercase tracking-widest font-medium hover:bg-[#d6bc98]"
        >
          Accept
        </button>
      </div>
    </div>
  );
}
