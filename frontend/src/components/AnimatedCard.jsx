import { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;
const circle = (g, x, y, r, fill) => {
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, TAU);
  g.fillStyle = fill;
  g.fill();
};
const leaf = (g, x, y, s, a, fill) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(-s, 0);
  g.quadraticCurveTo(0, -s * 0.75, s, 0);
  g.quadraticCurveTo(0, s * 0.75, -s, 0);
  g.fillStyle = fill;
  g.fill();
  g.restore();
};

const EFFECTS = {
  skincare(g, w, h, p) {
    for (let k = 0; k < 4; k++) {
      const u = (p + k / 4) % 1;
      g.beginPath();
      g.ellipse(w / 2, h * 0.72, w * 0.48 * u, h * 0.07 * u, 0, 0, TAU);
      g.strokeStyle = `rgba(110,170,150,${1 - u})`;
      g.lineWidth = 2;
      g.stroke();
    }
    for (let k = 0; k < 14; k++) {
      const x = ((k * 0.217) % 1) * w,
        y = ((p + k * 0.137) % 1) * h,
        r = 3 + (k % 4) * 2;
      circle(g, x, y, r, 'rgba(170,215,225,.45)');
      circle(g, x - r / 3, y - r / 3, r / 3, '#fff');
    }
    for (let k = 0; k < 8; k++)
      leaf(
        g,
        ((k * 0.39) % 1) * w + 12 * Math.sin(p * TAU + k),
        ((k * 0.23) % 1) * h * 0.7 + 14 * Math.cos(p * TAU + k),
        9 + (k % 3) * 5,
        k + Math.sin(p * TAU + k) * 0.6,
        '#5f8f3acc'
      );
  },
  hair(g, w, h, p) {
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 110; i++) {
        const u = i / 110,
          a = u * TAU * 1.6 + p * TAU + k * 2.1;
        g.globalAlpha = Math.sin(a) > 0 ? 0.85 : 0.25;
        circle(
          g,
          w / 2 + Math.cos(a) * w * (0.33 - 0.1 * u),
          h * (0.8 - 0.6 * u) + Math.sin(a) * h * 0.05,
          (1 + 6 * Math.sin(Math.PI * u)) * (1 - 0.25 * k),
          ['#e9a825', '#f6c34a', '#ffdf8a'][k]
        );
      }
    g.globalAlpha = 1;
    for (let k = 0; k < 12; k++)
      leaf(g, ((k * 0.31) % 1) * w, ((p + k * 0.083) % 1) * h, 6, k + p * TAU, '#d99a2b');
  },
  fragrance(g, w, h, p) {
    for (let k = 0; k < 9; k++) {
      const u = (p + k / 9) % 1,
        x = w / 2 + w * 0.32 * u * Math.sin(k * 2.4),
        y = h * (0.34 - 0.2 * u),
        r = 14 + 60 * u;
      const mist = g.createRadialGradient(x, y, 0, x, y, r);
      mist.addColorStop(0, `rgba(255,150,195,${0.4 * Math.sin(Math.PI * u)})`);
      mist.addColorStop(1, 'rgba(255,150,195,0)');
      circle(g, x, y, r, mist);
    }
    for (let k = 0; k < 18; k++) {
      const x = ((k * 0.29) % 1) * w + 20 * Math.sin(p * TAU + k),
        y = ((p + k * 0.147) % 1) * (h + 40) - 20;
      leaf(g, x, y, 7 + (k % 3) * 3, p * TAU + k, k % 2 ? '#c8203f' : '#e85a78');
    }
  },
  tea(g, w, h, p) {
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 50; i++) {
        const u = i / 50,
          x = w * (0.4 + k * 0.08) + Math.sin(u * 7 - p * TAU * 2 + k * 2) * (4 + 20 * u);
        circle(
          g,
          x,
          h * (0.34 - 0.3 * u),
          3 + 10 * u,
          `rgba(150,130,115,${0.09 * Math.sin(Math.PI * u)})`
        );
      }
    for (let k = 0; k < 14; k++) {
      const a = p * TAU + (k * TAU) / 14;
      leaf(
        g,
        w / 2 + Math.cos(a) * w * 0.42,
        h * 0.42 + Math.sin(a) * h * 0.1 + ((k % 5) - 2) * h * 0.07,
        8 + (k % 3) * 3,
        a * 2,
        '#6b8a2ecc'
      );
    }
  },
};

export default function AnimatedCard({ image, effect, title, text }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame,
      visible = true;
    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    watch.observe(canvas);
    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      if (!visible) return;
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        d = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * d)) {
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
      }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      EFFECTS[effect]?.(g, w, h, (now % 6000) / 6000);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [effect]);

  const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%' };
  return (
    <article style={{ position: 'relative', aspectRatio: '3 / 4', overflow: 'hidden' }}>
      <style>{`@keyframes ac-breathe{50%{transform:scale(1.07) translateY(-1%)}}
        .ac-img{animation:ac-breathe 6s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.ac-img{animation:none}}`}</style>
      <img className="ac-img" src={image} alt={title} style={{ ...fill, objectFit: 'cover' }} />
      <canvas ref={ref} style={{ ...fill, pointerEvents: 'none' }} />
      <div
        style={{
          ...fill,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: 24,
          color: '#fff',
          background: 'linear-gradient(transparent 45%, rgba(0,0,0,0.72))',
        }}
      >
        <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, margin: '0 0 6px' }}>
          {title}
        </h3>
        <p style={{ margin: 0, fontSize: 12, opacity: 0.88 }}>{text}</p>
      </div>
    </article>
  );
}
