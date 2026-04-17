// ──────────────────────────────────────────────────────────────
// pages/InvitePage.jsx — Public invitation view /invite/:shareableId
// ──────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { invitationService } from '../services/api';
import { initLenis, destroyLenis, createParticles, gsap } from '../animations';
import { useCountdown } from '../hooks/index';
import { RSVPForm } from "../components/common/TemplateCard";

export default function InvitePage() {
  const { shareableId } = useParams();
  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef(null);
  const particleRef = useRef(null);

  useEffect(() => {
    invitationService.getPublic(shareableId)
      .then(({ data }) => setInvitation(data.invitation))
      .catch(err => setError(err?.message || 'Invitation not found'))
      .finally(() => setLoading(false));
  }, [shareableId]);

  useEffect(() => {
    if (!invitation) return;
    const lenis = initLenis();
    if (particleRef.current) {
      const gold = invitation.content?.colors?.primary || invitation.templateId?.colorPalette?.primary || '#C9963A';
      createParticles(particleRef.current, { count: 60, color: gold });
    }
    const ctx = gsap.context(() => {
      gsap.from('.invite-hero-content > *', {
        opacity: 0, y: 40, stagger: 0.15, duration: 1, ease: 'power3.out', delay: 0.3
      });
    });
    return () => { ctx.revert(); destroyLenis(); };
  }, [invitation]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (musicPlaying) { audioRef.current.pause(); } else { audioRef.current.play(); }
    setMusicPlaying(!musicPlaying);
  };

  if (loading) return (
    <div className="min-h-screen bg-charcoal flex items-center justify-center">
      <div className="text-center">
        <div className="font-serif text-2xl text-ivory mb-3">Vivah<span className="text-gold">.</span></div>
        <div className="flex gap-2 justify-center">{[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}</div>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-charcoal flex items-center justify-center text-center px-6">
      <div>
        <div className="font-serif text-3xl text-gold mb-4">✦</div>
        <h1 className="font-serif text-3xl text-ivory font-light mb-3">Invitation Not Found</h1>
        <p className="text-ivory/30 text-sm">{error}</p>
      </div>
    </div>
  );

  const { content, templateId } = invitation;
  const palette = { ...templateId?.colorPalette, ...(content?.colors || {}) };
  const gold  = palette.primary    || '#C9963A';
  const bg    = palette.background || '#0d0404';
  const txt   = palette.text       || '#FBF6EE';
  const sec   = palette.secondary  || '#7D1C1C';

  const p1 = content?.names?.person1 || 'Person One';
  const p2 = content?.names?.person2 || 'Person Two';
  const weddingDate = content?.dates?.wedding;

  const { timeLeft, fmt } = useCountdown(weddingDate);

  return (
    <div style={{ background: bg, color: txt, fontFamily: 'Jost, sans-serif', minHeight: '100vh' }}>
      {/* Audio */}
      {invitation.music?.url && (
        <>
          <audio ref={audioRef} src={invitation.music.url} loop />
          <button onClick={toggleMusic}
            style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 50, background: `rgba(0,0,0,0.5)`, border: `1px solid ${gold}40`, color: gold, padding: '0.6rem 1rem', fontSize: '0.65rem', letterSpacing: '0.15em', backdropFilter: 'blur(8px)', cursor: 'pointer' }}>
            {musicPlaying ? '⏸ Music' : '▶ Music'}
          </button>
        </>
      )}

      {/* Particles */}
      <div ref={particleRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 1 }} />

      {/* ── Hero ── */}
      <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '5rem 2rem', position: 'relative', zIndex: 2 }}>
        <div style={{ height: '3px', position: 'absolute', top: 0, left: 0, right: 0, background: `linear-gradient(90deg, transparent, ${gold}, transparent)` }} />

        <div className="invite-hero-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: '2.5rem', color: gold, opacity: 0.7, marginBottom: '1.5rem' }}>✦ ❋ ✦</div>
          <p style={{ fontSize: '0.58rem', letterSpacing: '0.48em', textTransform: 'uppercase', color: gold, opacity: 0.65, marginBottom: '0.8rem' }}>Together with their families</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(3rem, 9vw, 7rem)', fontWeight: 300, lineHeight: 1, color: txt }}>{p1}</h1>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', color: gold, margin: '0.5rem 0' }}>&</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(3rem, 9vw, 7rem)', fontWeight: 300, lineHeight: 1, color: txt }}>{p2}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '2rem 0' }}>
            <div style={{ width: 60, height: 1, background: `linear-gradient(90deg, transparent, ${gold})` }} />
            <span style={{ color: gold, fontSize: '0.6rem' }}>◆</span>
            <div style={{ width: 60, height: 1, background: `linear-gradient(90deg, ${gold}, transparent)` }} />
          </div>

          {weddingDate && (
            <p style={{ fontSize: '0.72rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: `${txt}50` }}>
              {new Date(weddingDate).toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
            </p>
          )}

          {/* Countdown */}
          {invitation.settings?.showCountdown && weddingDate && (
            <div style={{ display: 'flex', gap: '2.5rem', marginTop: '3rem' }}>
              {[['Days', timeLeft.days], ['Hours', timeLeft.hours], ['Minutes', timeLeft.minutes], ['Seconds', timeLeft.seconds]].map(([label, val]) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 300, color: gold, display: 'block', lineHeight: 1 }}>{fmt(val)}</span>
                  <span style={{ fontSize: '0.52rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: `${txt}30`, marginTop: '0.3rem', display: 'block' }}>{label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Story ── */}
      {content?.story && (
        <section style={{ padding: '5rem 2rem', borderTop: `1px solid ${gold}15`, textAlign: 'center' }}>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontStyle: 'italic', color: gold, marginBottom: '2rem' }}>Our Story</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', margin: '0 auto 2rem', width: 'fit-content' }}>
            <div style={{ width: 50, height: 1, background: `linear-gradient(90deg, transparent, ${gold})` }} />
            <span style={{ color: gold, fontSize: '0.6rem' }}>◆</span>
            <div style={{ width: 50, height: 1, background: `linear-gradient(90deg, ${gold}, transparent)` }} />
          </div>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', fontStyle: 'italic', color: `${txt}60`, lineHeight: 2, maxWidth: '650px', margin: '0 auto' }}>
            {content.story}
          </p>
        </section>
      )}

      {/* ── Events ── */}
      {(content?.events || []).filter(e => e).length > 0 && (
        <section style={{ padding: '5rem 2rem', borderTop: `1px solid ${gold}15` }}>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontStyle: 'italic', color: gold, textAlign: 'center', marginBottom: '2.5rem' }}>Celebration Events</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1px', maxWidth: '900px', margin: '0 auto', background: `${gold}18` }}>
            {content.events.filter(Boolean).map((ev, i) => (
              <div key={i} style={{ padding: '2.5rem 1.5rem', background: bg, textAlign: 'center' }}>
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: gold, marginBottom: '0.5rem' }}>{ev.name}</p>
                {ev.date && <p style={{ fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: `${txt}40` }}>{new Date(ev.date).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}</p>}
                {ev.time && <p style={{ fontSize: '0.68rem', color: `${txt}35`, marginTop: '0.2rem' }}>{ev.time}</p>}
                {ev.venue && <p style={{ fontSize: '0.72rem', color: `${txt}30`, marginTop: '0.5rem' }}>{ev.venue}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── RSVP ── */}
      {invitation.settings?.rsvpEnabled !== false && (
        <section style={{ padding: '5rem 2rem', borderTop: `1px solid ${gold}15` }}>
          <div style={{ maxWidth: '520px', margin: '0 auto' }}>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: gold, textAlign: 'center', fontStyle: 'italic', marginBottom: '0.5rem' }}>Will You Join Us?</p>
            <p style={{ fontSize: '0.62rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: `${txt}25`, textAlign: 'center', marginBottom: '2.5rem' }}>Kindly respond by the deadline</p>
            <RSVPForm shareableId={shareableId} palette={palette} />
          </div>
        </section>
      )}

      {/* Footer */}
      <div style={{ padding: '3rem 2rem', borderTop: `1px solid ${gold}10`, textAlign: 'center' }}>
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: gold, fontStyle: 'italic', marginBottom: '0.5rem' }}>With Love & Gratitude</p>
        <p style={{ fontSize: '0.55rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: `${txt}15`, marginTop: '1.5rem' }}>
          Created with Vivah · Premium Indian Invitations
        </p>
      </div>
    </div>
  );
}
