import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/newsletter', { email });
      setStatus(data.message);
      setEmail('');
    } catch (err) {
      setStatus(err.response?.data?.message || 'Subscription failed');
    }
  };

  return (
    <footer className="bg-[#1B3022] text-[#FAF8F5] pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 border-b border-[#FAF8F5]/10 pb-16">
        <div>
          <img
            src="/images/arrmora-logo.jpg"
            alt="ARRMORA"
            className="h-16 w-auto object-contain bg-[#FAF8F5] p-1.5 rounded-sm mb-5"
          />
          <p className="text-sm text-[#FAF8F5]/70 leading-relaxed">
            Pure organic luxury crafted in small batches with wild-harvested botanicals and
            timeless restraint.
          </p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A880] mb-5">Explore</h4>
          <ul className="space-y-3 text-sm text-[#FAF8F5]/75">
            <li><Link to="/shop" className="hover:text-[#FAF8F5]">All Products</Link></li>
            <li><Link to="/categories" className="hover:text-[#FAF8F5]">Collections</Link></li>
            <li><Link to="/about" className="hover:text-[#FAF8F5]">Our Story</Link></li>
            <li><Link to="/contact" className="hover:text-[#FAF8F5]">Contact Concierge</Link></li>
            <li><Link to="/faq" className="hover:text-[#FAF8F5]">FAQ</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A880] mb-5">Policies</h4>
          <ul className="space-y-3 text-sm text-[#FAF8F5]/75">
            <li><Link to="/privacy-policy" className="hover:text-[#FAF8F5]">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-[#FAF8F5]">Terms & Conditions</Link></li>
            <li><Link to="/shipping-policy" className="hover:text-[#FAF8F5]">Shipping Policy</Link></li>
            <li><Link to="/return-policy" className="hover:text-[#FAF8F5]">Return & Refund Policy</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#C5A880] mb-5">
            Private Journal
          </h4>
          <p className="text-sm text-[#FAF8F5]/70 mb-4">
            Receive early access to seasonal harvests and private releases.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="bg-[#FAF8F5]/5 border border-[#FAF8F5]/20 px-4 py-2.5 text-sm text-[#FAF8F5] outline-none focus:border-[#C5A880]"
            />
            <button
              type="submit"
              className="bg-[#C5A880] text-[#1A1A18] py-2.5 text-xs uppercase tracking-widest font-medium hover:bg-[#d4b993] transition-colors"
            >
              Subscribe
            </button>
          </form>
          {status && <p className="text-xs text-[#C5A880] mt-2">{status}</p>}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#FAF8F5]/50 gap-4">
        <p>© {new Date().getFullYear()} ARRMORA. All rights reserved.</p>
        <p>concierge@arrmora.com · +91 91149 56222</p>
      </div>
    </footer>
  );
}
