import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, useScroll } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import ConsentBanner from './ConsentBanner';
import ConciergeChat from './ConciergeChat';
import api from '../services/api';

export default function CustomerLayout() {
  const { scrollYProgress } = useScroll();
  const location = useLocation();
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    api
      .get('/config')
      .then(({ data }) => {
        if (data.settings?.announcementText) {
          setAnnouncement(data.settings.announcementText);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1A1A18]">
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-[#C5A880] origin-left z-50"
      />
      <Navbar announcement={announcement} />
      <CartDrawer />
      <main className="flex-1">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <ConciergeChat />
      <ConsentBanner />
    </div>
  );
}
