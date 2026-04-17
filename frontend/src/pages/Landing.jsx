import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { gsap, initLenis, destroyLenis, createParticles, fadeUp, countUp, staggerIn, blurReveal } from '../animations';
import { TEMPLATE_THEMES } from '../utils/constants';

const AuthModal = lazy(() => import('../components/common/AuthModal'));

const STATS = [
  { num: 20,    label: 'Premium Templates' },
  { num: 12000, label: 'Invitations Created', suffix: '+' },
  { num: 98,    label: 'Client Satisfaction', suffix: '%' },
  { num: 5,     label: 'Average Rating', suffix: '★' },
];

const FEATURES = [
  { icon: '✨', title: 'GSAP Animations',   desc: 'Cinematic scroll-triggered parallax, text reveals, and particle effects at buttery 60fps.' },
  { icon: '📱', title: 'Mobile First',       desc: 'Flawless on every screen. Your guests enjoy the full experience from any device.' },
  { icon: '🎵', title: 'Background Music',   desc: 'Add your song. Let guests experience your love story with a perfect soundtrack.' },
  { icon: '⏱️', title: 'Live Countdown',    desc: 'An animated timer builds anticipation as the big day approaches in real time.' },
  { icon: '🗺️', title: 'Venue Maps',        desc: 'Embed venue locations directly. One tap gets guests turn-by-turn directions.' },
  { icon: '💌', title: 'Smart RSVP',         desc: 'Collect attendance, dietary preferences and messages. Export your guest list instantly.' },
];

const STEPS = [
  { num: '01', icon: '🎨', title: 'Choose Template',  desc: '20 premium animated templates spanning royal, floral, festive and cinematic Indian themes.' },
  { num: '02', icon: '✍️', title: 'Personalize',      desc: 'Enter names, dates, venues and photos in our live editor. See every change instantly.' },
  { num: '03', icon: '🔗', title: 'Publish & Share',  desc: 'One click publishes. Share a beautiful link via WhatsApp or as a QR code.' },
  { num: '04', icon: '💌', title: 'Collect RSVPs',    desc: 'Guests RSVP on your invitation page. Track attendance from your dashboard.' },
];

const TESTIMONIALS = [
  { text: 'The Royal Palace template took our breath away. Our guests could not stop talking about how cinematic our invitation looked. It set the perfect tone.', author: 'Priya & Arjun Sharma', event: 'Grand Wedding — Mumbai, 2024' },
  { text: 'We chose Mughal Elegance and it was absolutely regal. The animations, the golden details, the calligraphy — every element screamed luxury. 10/10.', author: 'Zara & Kabir Khan', event: 'Royal Nikah — Delhi, 2024' },
  { text: 'The RSVP feature saved us hours. 240 guests, zero confusion. The countdown timer was everyone\'s favourite — family kept sending screenshots!', author: 'Meera & Vikram Nair', event: 'Destination Wedding — Udaipur, 2024' },
  { text: 'Marigold Haldi Theme was perfect for our intimate, colourful ceremony. The warm tones and floating particles aligned beautifully with our vision.', author: 'Ananya & Dev Patel', event: 'Haldi & Mehendi — Ahmedabad, 2024' },
];

const PREVIEW_SLUGS = ['royal-palace-wedding','mughal-elegance','pastel-floral-romance','velvet-night-wedding','sangeet-night-neon','bollywood-style-invite'];

export default function Landing() {
  const heroRef     = useRef(null);
  const particleRef = useRef(null);
  const [authModal, setAuthModal] = useState(null); // 'login' | 'register' | null

  const openAuth = (mode) => setAuthModal(mode);

  // Listen for open-auth custom events from child components
  useEffect(() => {
    const handler = (e) => setAuthModal(e.detail);
    window.addEventListener('open-auth', handler);
    return () => window.removeEventListener('open-auth', handler);
  }, []);

  useEffect(() => {
    const lenis = initLenis();

    if (particleRef.current) {
      createParticles(particleRef.current, { count: 50, color: '#C9963A' });
    }

    const ctx = gsap.context(() => {
      // Hero sequence
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero-eyebrow', { opacity: 0, y: 20, duration: 0.8 }, 0.3)
        .from('.hero-t1',      { opacity: 0, x: -50, duration: 1  }, 0.5)
        .from('.hero-t2',      { opacity: 0, x:  50, duration: 1  }, 0.65)
        .from('.hero-t3',      { opacity: 0, x: -50, duration: 1  }, 0.8)
        .from('.hero-sub',     { opacity: 0, y: 20,  duration: 0.8}, 0.95)
        .from('.hero-actions', { opacity: 0, y: 20,  duration: 0.8}, 1.1)
        .from('.hero-scroll',  { opacity: 0,          duration: 0.6}, 1.4);

      // Mandala rotation
      gsap.to('.hero-mandala', { rotation: 360, duration: 50, repeat: -1, ease: 'none' });

      // Counter animation
      document.querySelectorAll('[data-count]').forEach(el => {
        countUp(el, parseInt(el.dataset.count), 2.5);
      });

      // Scroll reveals
      fadeUp('.features-card', { stagger: 0.08 });
      staggerIn('.step-card',   { stagger: 0.1  });
      blurReveal('.testimonial-track');
    }, heroRef.current);

    return () => { ctx.revert(); destroyLenis(); };
  }, []);

  return (
    <main ref={heroRef}>

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-charcoal">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0" style={{
            background: 'radial-gradient(ellipse at 25% 50%,rgba(125,28,28,0.45) 0%,transparent 60%),radial-gradient(ellipse at 80% 20%,rgba(201,150,58,0.12) 0%,transparent 55%)'
          }} />
        </div>

        {/* Mandala */}
        <svg className="hero-mandala absolute right-[-8vw] top-1/2 -translate-y-1/2 w-[55vw] opacity-[0.06] pointer-events-none" viewBox="0 0 600 600" fill="none">
          <circle cx="300" cy="300" r="250" stroke="#C9963A" strokeWidth="0.8" />
          <circle cx="300" cy="300" r="180" stroke="#C9963A" strokeWidth="0.5" />
          <circle cx="300" cy="300" r="100" stroke="#C9963A" strokeWidth="0.5" />
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={`translate(300,300) rotate(${i * 30})`}>
              <ellipse cx="0" cy="-215" rx="10" ry="30" fill="#C9963A" opacity="0.6" />
              <ellipse cx="0" cy="-170" rx="6"  ry="20" fill="#E8C97A" opacity="0.4" />
            </g>
          ))}
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i}
              cx={300 + 255 * Math.cos((i * 22.5 * Math.PI) / 180)}
              cy={300 + 255 * Math.sin((i * 22.5 * Math.PI) / 180)}
              r="3" fill="#C9963A" opacity="0.5" />
          ))}
        </svg>

        <div ref={particleRef} className="absolute inset-0 pointer-events-none overflow-hidden" />

        <div className="relative z-10 px-8 lg:px-20 max-w-4xl">
          <p className="hero-eyebrow eyebrow text-gold mb-6">Premium Indian Invitations</p>
          <h1 className="font-serif font-light text-ivory leading-[1.04]" style={{ fontSize: 'clamp(3.2rem,7vw,6.5rem)' }}>
            <span className="hero-t1 block">Craft Invitations</span>
            <span className="hero-t2 block italic text-gold-light">as Magnificent</span>
            <span className="hero-t3 block">as Your Celebration</span>
          </h1>
          <p className="hero-sub text-ivory/45 font-light leading-relaxed mt-6 mb-10 max-w-md" style={{ fontSize: 'clamp(0.9rem,1.5vw,1.05rem)' }}>
            Cinematic, animated invitation websites that capture the grandeur of Indian weddings. Designed with soul. Crafted with elegance.
          </p>
          <div className="hero-actions flex flex-wrap gap-4 items-center">
            <button className="btn-primary" onClick={() => openAuth('register')}>Begin Your Story</button>
            <Link to="/templates" className="btn-ghost-light">View Templates</Link>
          </div>
        </div>

        <div className="hero-scroll absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ivory/30">
          <div className="w-px h-14" style={{ background: 'linear-gradient(to bottom,#C9963A,transparent)' }} />
          <span className="text-[0.55rem] tracking-[0.35em] uppercase">Scroll</span>
        </div>
      </section>

      {/* ── STATS BAR ────────────────────────────────────────── */}
      <div className="bg-maroon grid grid-cols-2 md:grid-cols-4">
        {STATS.map(({ num, label, suffix = '' }, i) => (
          <div key={label} className={`py-8 px-6 text-center relative ${i < 3 ? 'md:after:absolute md:after:right-0 md:after:top-1/4 md:after:bottom-1/4 md:after:w-px md:after:bg-gold/20' : ''}`}>
            <span data-count={num} className="block font-serif text-4xl font-medium text-gold-light">0</span>
            <span className="text-[0.62rem] tracking-[0.2em] uppercase text-ivory/50 block mt-1">{label}</span>
          </div>
        ))}
      </div>

      {/* ── TEMPLATE STRIP ───────────────────────────────────── */}
      <section className="py-24 px-8 lg:px-20 bg-ivory">
        <div className="flex justify-between items-end flex-wrap gap-6 mb-12">
          <div>
            <p className="eyebrow">Template Library</p>
            <h2 className="font-serif text-4xl lg:text-5xl font-light text-charcoal leading-tight">
              Twenty Masterpieces,<br />One Perfect Choice
            </h2>
          </div>
          <Link to="/templates" className="btn-ghost hidden md:inline-flex">Browse All Templates</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {PREVIEW_SLUGS.map(slug => {
            const theme = TEMPLATE_THEMES[slug] || TEMPLATE_THEMES.default;
            return (
              <Link key={slug} to="/templates"
                className="group relative aspect-[3/4] overflow-hidden rounded-sm"
                style={{ background: theme.background }}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl opacity-25 group-hover:opacity-60 transition-opacity duration-500">{theme.icon}</span>
                </div>
                <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/30 transition-colors duration-300 flex items-center justify-center">
                  <span className="text-ivory text-[0.6rem] tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300">Preview</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(90deg,transparent,${theme.accent},transparent)` }} />
              </Link>
            );
          })}
        </div>
        <div className="mt-10 text-center md:hidden">
          <Link to="/templates" className="btn-ghost">Browse All Templates</Link>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section className="py-24 px-8 lg:px-20 bg-charcoal" id="how">
        <p className="eyebrow text-gold mb-4">Simple Process</p>
        <h2 className="font-serif text-4xl lg:text-5xl font-light text-ivory leading-tight mb-16">
          Four Steps to<br /><em className="italic text-gold-light">Perfection</em>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-gold/10">
          {STEPS.map(({ num, icon, title, desc }) => (
            <div key={num} className="step-card group p-10 bg-charcoal hover:bg-charcoal-mid transition-colors duration-300">
              <div className="font-serif text-7xl font-light text-gold/10 group-hover:text-gold/20 transition-colors leading-none mb-4">{num}</div>
              <div className="text-2xl mb-4">{icon}</div>
              <h3 className="font-serif text-xl text-gold-light mb-3">{title}</h3>
              <p className="text-[0.8rem] text-ivory/40 leading-relaxed font-light">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────── */}
      <section className="py-24 px-8 lg:px-20 bg-ivory-dark" id="features">
        <div className="text-center max-w-xl mx-auto mb-16">
          <p className="eyebrow justify-center">Everything You Need</p>
          <h2 className="font-serif text-4xl lg:text-5xl font-light text-charcoal leading-tight">
            Built for the Modern<br />Indian Celebration
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-charcoal/5">
          {FEATURES.map(({ icon, title, desc }) => (
            <div key={title} className="features-card group p-10 bg-ivory relative overflow-hidden">
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-gold to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
              <div className="w-12 h-12 flex items-center justify-center bg-gold-pale mb-6 text-xl">{icon}</div>
              <h3 className="font-serif text-xl font-medium text-charcoal mb-3">{title}</h3>
              <p className="text-[0.8rem] text-charcoal/45 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      <section className="py-24 px-8 lg:px-20 overflow-hidden" style={{ background: '#2D0A0A' }}>
        <p className="eyebrow text-gold mb-4">Love Stories</p>
        <h2 className="font-serif text-4xl font-light text-ivory mb-12">What Our Couples Say</h2>
        <div className="testimonial-track flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {TESTIMONIALS.map(({ text, author, event }) => (
            <div key={author} className="flex-shrink-0 w-[340px] snap-start relative p-8 border border-gold/15"
              style={{ background: 'rgba(251,246,238,0.03)' }}>
              <span className="absolute top-4 right-6 font-serif text-6xl text-gold/15 leading-none">"</span>
              <p className="font-serif italic text-base text-ivory/70 leading-relaxed mb-6">{text}</p>
              <p className="text-[0.72rem] tracking-[0.12em] uppercase text-gold">{author}</p>
              <p className="text-[0.68rem] text-ivory/30 mt-1">{event}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="py-28 px-8 text-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#C9963A 0%,#E8A820 100%)' }}>
        <h2 className="font-serif text-4xl lg:text-5xl font-light text-charcoal relative mb-4">
          Your Love Story Deserves<br />a Grand Invitation
        </h2>
        <p className="text-charcoal/55 mb-10 font-light">
          Join thousands of couples who chose Vivah for their most important announcement.
        </p>
        <button className="btn-dark" onClick={() => openAuth('register')}>
          Create Your Invitation — It's Free
        </button>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <footer className="bg-charcoal-mid text-ivory/40 pt-20 pb-10 px-8 lg:px-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2">
            <div className="font-serif text-2xl text-ivory font-light tracking-widest mb-4">
              Vivah<span className="text-gold">.</span>
            </div>
            <p className="text-[0.8rem] leading-relaxed font-light max-w-xs">
              The premier platform for cinematic, animated Indian wedding invitations. Where tradition meets technology.
            </p>
          </div>
          {[
            { title: 'Platform', links: [['Templates','/templates'],['How it Works','#how'],['Features','#features']] },
            { title: 'Company',  links: [['About','#'],['Blog','#'],['Support','#'],['Privacy','#']] },
          ].map(({ title, links }) => (
            <div key={title}>
              <p className="text-[0.62rem] tracking-[0.25em] uppercase text-gold mb-4">{title}</p>
              <ul className="space-y-2.5 list-none">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <Link to={href} className="text-[0.8rem] text-ivory/35 hover:text-gold transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pt-8 border-t border-ivory/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[0.7rem]">
          <span>© 2024 Vivah. Crafted with love in India.</span>
          <span>Vercel + Render — Production Ready</span>
        </div>
      </footer>

      {/* Auth Modal */}
      {authModal && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={true}
            mode={authModal}
            onClose={() => setAuthModal(null)}
            onModeChange={setAuthModal}
          />
        </Suspense>
      )}
    </main>
  );
}
