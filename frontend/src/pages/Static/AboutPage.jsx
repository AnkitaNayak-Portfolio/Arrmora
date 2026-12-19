import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1B3022] overflow-hidden">
      {/* Full-Width Animated Widescreen Emblem Showcase */}
      <section className="relative w-full h-[calc(100vh-112px)] min-h-[460px] max-h-[680px] bg-[#132919] overflow-hidden flex items-center justify-center py-4">
        {/* Base Widescreen Emblem Image with Gentle Breathing Motion */}
        <motion.img
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          src="/images/arrmora-about-emblem.webp"
          alt="ARRMORA Organic Botanical Emblem"
          className="h-full w-auto max-w-full object-contain mx-auto block"
        />

        {/* Subtle Pulsing Golden Aura Centered on the Emblem */}
        <motion.div
          animate={{ scale: [0.92, 1.06, 0.92], opacity: [0.18, 0.4, 0.18] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 m-auto h-[68%] aspect-square rounded-full bg-[#C5A880]/20 blur-3xl pointer-events-none"
        />

        {/* Rotating Outer Gold Tick Ring (sized by height so top & bottom never clip) */}
        <motion.svg
          viewBox="0 0 500 500"
          animate={{ rotate: 360 }}
          transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 m-auto h-[84%] max-w-[90vw] aspect-square pointer-events-none opacity-75"
        >
          <circle
            cx="250"
            cy="250"
            r="238"
            fill="none"
            stroke="#DFC496"
            strokeWidth="1.2"
            strokeDasharray="3 14"
          />
        </motion.svg>

        {/* Counter-Rotating Orbiting Light Spark Ring */}
        <motion.svg
          viewBox="0 0 500 500"
          animate={{ rotate: -360 }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 m-auto h-[74%] max-w-[82vw] aspect-square pointer-events-none opacity-90"
        >
          <circle
            cx="250"
            cy="250"
            r="232"
            fill="none"
            stroke="#C5A880"
            strokeWidth="1.5"
            strokeDasharray="130 90 90 120"
          />
          <circle cx="482" cy="250" r="4.5" fill="#FFF2D6" />
        </motion.svg>

        {/* Floating Botanical Shimmer Particles */}
        {[
          { left: '12%', top: '24%', delay: 0 },
          { left: '86%', top: '26%', delay: 1.1 },
          { left: '18%', top: '76%', delay: 0.5 },
          { left: '82%', top: '72%', delay: 1.7 },
          { left: '30%', top: '18%', delay: 0.9 },
          { left: '70%', top: '82%', delay: 1.4 },
        ].map((p, idx) => (
          <motion.span
            key={idx}
            animate={{ y: [-12, 12, -12], opacity: [0.2, 0.85, 0.2], scale: [0.85, 1.2, 0.85] }}
            transition={{ duration: 4 + (idx % 3), repeat: Infinity, delay: p.delay, ease: 'easeInOut' }}
            style={{ left: p.left, top: p.top }}
            className="absolute w-2 h-2 rounded-full bg-[#E5C99B] pointer-events-none"
          />
        ))}
      </section>

      {/* Full-Width Story Section Underneath */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-14 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto space-y-6 text-center sm:text-left"
        >
          <p className="text-xs uppercase tracking-[0.28em] text-[#C5A880]">Our Story</p>
          <h1 className="font-editorial text-3xl sm:text-5xl text-[#1B3022] leading-tight">
            How ARRMORA Came to Life
          </h1>
          <div className="space-y-5 text-base sm:text-lg text-[#4A554C] leading-relaxed">
            <p>
              ARRMORA began with a quiet frustration and a simple question: why had everyday
              skincare, hair care, and fragrance become so complicated to trust? Too many bottles
              promised botanical purity on the front label while hiding synthetic fillers, harsh
              preservatives, and artificial scents on the back. We set out to build an apothecary
              that never asks you to compromise between sensory luxury and complete honesty.
            </p>
            <p>
              From our earliest formulations, we chose patience over shortcuts. We partnered
              directly with small organic estates across the Himalayan valleys, Kannauj copper
              distilleries, and sun-drenched Mediterranean groves—harvesting saffron stigmas,
              cold-pressing rosehip and moringa seeds, macerating botanical parfums for ninety
              days, and blending single-origin herbal infusions at peak potency. Every batch is
              poured in small quantities so the living aroma, colour, and nourishment of each plant
              arrive intact.
            </p>
            <p>
              Today, ARRMORA stands as nature&apos;s armour for modern daily rituals—bringing together
              Botanical Skincare, Organic Hair Rituals, Artisanal Fragrances, and Wellness &amp; Tea
              under one roof. Whether it is three drops of saffron elixir before sleep, a
              slow-steeped evening tisane, or a rain-kissed vetiver attar, every creation is crafted
              to honour your skin, your senses, and the earth it comes from.
            </p>
          </div>
          <div className="pt-4">
            <Link
              to="/categories"
              className="inline-flex items-center gap-3 px-8 py-4 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#2C4735] transition-colors"
            >
              Explore The Collections <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
