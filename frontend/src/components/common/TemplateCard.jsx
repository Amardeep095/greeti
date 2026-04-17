import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';
import { rsvpService } from '../../services/api';
import { TEMPLATE_THEMES } from '../../utils/constants';

// ── TemplateCard ──────────────────────────────────────────────
export default function TemplateCard({ template, onPreview }) {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuthStore();
  const theme = TEMPLATE_THEMES[template.slug] || TEMPLATE_THEMES.default;

  const handleUse = (e) => {
    e.stopPropagation();
    if (!isLoggedIn()) {
      window.dispatchEvent(new CustomEvent('open-auth', { detail: 'register' }));
    } else {
      navigate(`/editor/new/${template._id}`);
    }
  };

  return (
    <motion.div
      className="group card-elevated overflow-hidden cursor-pointer"
      whileHover={{ y: -6, transition: { duration: 0.3 } }}
      onClick={() => onPreview?.(template)}
    >
      {/* Thumbnail */}
      <div className="relative h-56 overflow-hidden">
        {template.thumbnail ? (
          <img
            src={template.thumbnail}
            alt={template.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden transition-transform duration-700 group-hover:scale-105"
            style={{ background: theme.background }}
          >
            <div className="absolute top-0 left-0 right-0 h-0.5"
              style={{ background: `linear-gradient(90deg,transparent,${theme.accent},transparent)` }} />
            <div className="absolute bottom-0 left-0 right-0 h-0.5"
              style={{ background: `linear-gradient(90deg,transparent,${theme.accent},transparent)` }} />
            <span className="text-5xl mb-3 opacity-30">{theme.icon}</span>
            <p className="font-serif text-lg opacity-60" style={{ color: theme.text }}>Priya</p>
            <p className="font-serif italic text-sm" style={{ color: theme.accent }}>& Arjun</p>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-charcoal/60 flex flex-col items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={(e) => { e.stopPropagation(); onPreview?.(template); }}
            className="btn-ghost-light text-[0.65rem] py-2 px-4"
          >Preview</button>
          <button onClick={handleUse} className="btn-primary text-[0.65rem] py-2 px-4">
            Use Template
          </button>
        </div>

        {template.isPremium && (
          <div className="absolute top-3 left-3 badge badge-gold text-[0.55rem]">Premium</div>
        )}
      </div>

      {/* Body */}
      <div className="p-5 border-t-2 border-transparent group-hover:border-gold transition-colors duration-300">
        <p className="text-[0.58rem] tracking-[0.22em] uppercase text-gold mb-1.5">{template.category}</p>
        <h3 className="font-serif text-lg font-medium text-charcoal mb-1.5 leading-snug">{template.name}</h3>
        <p className="text-[0.78rem] text-charcoal/45 leading-relaxed line-clamp-2">{template.description}</p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-charcoal/6">
          <div className="flex gap-1.5 flex-wrap">
            {(template.tags || []).slice(0, 2).map(tag => (
              <span key={tag} className="badge badge-gray text-[0.55rem]">{tag}</span>
            ))}
          </div>
          <span className="text-[0.68rem] text-charcoal/30">
            {(template.usageCount || 0).toLocaleString()} created
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ── RSVPForm (named export) ───────────────────────────────────
export function RSVPForm({ shareableId, palette = {} }) {
  const [form, setForm] = useState({
    guestName: '', email: '', phone: '',
    attending: 'yes', guestCount: 1,
    dietaryPreferences: '', message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);

  const gold = palette.primary    || '#C9963A';
  const txt  = palette.text       || '#FBF6EE';

  const inputStyle = {
    width: '100%', padding: '0.9rem 1.1rem',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    color: txt, fontFamily: 'Jost, sans-serif',
    fontSize: '0.88rem', outline: 'none',
    transition: 'border-color 0.2s', marginBottom: '0.9rem',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.guestName.trim()) { toast.error('Please enter your name'); return; }
    setSubmitting(true);
    try {
      await rsvpService.submit(shareableId, form);
      setSubmitted(true);
    } catch (err) {
      toast.error(err?.message || 'Failed to submit RSVP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎊</div>
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontStyle: 'italic', color: gold, marginBottom: '0.5rem' }}>
          Thank You!
        </p>
        <p style={{ fontSize: '0.82rem', color: txt, opacity: 0.45 }}>
          Your RSVP has been received. We look forward to celebrating with you.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <input style={inputStyle} placeholder="Your Full Name *" value={form.guestName} required
        onChange={e => setForm(f => ({ ...f, guestName: e.target.value }))} />
      <input style={inputStyle} type="email" placeholder="Email Address (for confirmation)"
        value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
      <input style={inputStyle} type="tel" placeholder="Phone Number"
        value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />

      {/* Attending */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem', marginBottom: '0.9rem' }}>
        {[['yes','Accept'],['maybe','Maybe'],['no','Decline']].map(([val, label]) => (
          <button key={val} type="button"
            onClick={() => setForm(f => ({ ...f, attending: val }))}
            style={{
              padding: '0.7rem 0.3rem',
              border: `1px solid ${form.attending === val ? gold : 'rgba(255,255,255,0.12)'}`,
              background: form.attending === val ? gold : 'transparent',
              color: form.attending === val ? '#1A1410' : txt,
              fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase',
              cursor: 'pointer', fontFamily: 'Jost, sans-serif', transition: 'all 0.2s',
            }}
          >{label}</button>
        ))}
      </div>

      <select style={{ ...inputStyle, cursor: 'pointer' }}
        value={form.guestCount} onChange={e => setForm(f => ({ ...f, guestCount: parseInt(e.target.value) }))}>
        {[1,2,3,4,5,6,7,8].map(n => (
          <option key={n} value={n} style={{ background: '#1A0808' }}>{n} Guest{n > 1 ? 's' : ''}</option>
        ))}
      </select>

      <select style={{ ...inputStyle, cursor: 'pointer' }}
        value={form.dietaryPreferences} onChange={e => setForm(f => ({ ...f, dietaryPreferences: e.target.value }))}>
        <option value="" style={{ background: '#1A0808' }}>Dietary Preference (optional)</option>
        {['vegetarian','vegan','non-vegetarian','jain','no-preference'].map(v => (
          <option key={v} value={v} style={{ background: '#1A0808' }}>
            {v.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
          </option>
        ))}
      </select>

      <textarea style={{ ...inputStyle, resize: 'none', marginBottom: '0.9rem' }} rows={3}
        placeholder="A message for the couple... (optional)"
        value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />

      <button type="submit" disabled={submitting}
        style={{
          width: '100%', padding: '1rem',
          background: gold, color: '#1A1410', border: 'none',
          fontFamily: 'Jost, sans-serif', fontSize: '0.72rem',
          letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 500,
          cursor: submitting ? 'not-allowed' : 'pointer',
          opacity: submitting ? 0.7 : 1, transition: 'all 0.3s',
        }}
      >{submitting ? 'Sending...' : 'Send RSVP ✦'}</button>
    </form>
  );
}
