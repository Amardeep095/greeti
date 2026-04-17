import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTemplates } from '../hooks/index';
import { useAuthStore } from '../store/authStore';
import TemplateCard from '../components/common/TemplateCard';
import { CATEGORIES, TEMPLATE_THEMES } from '../utils/constants';
import { RSVPForm } from "../components/common/TemplateCard";

export default function Templates() {
  const { templates, loading, category, setCategory, search, setSearch } = useTemplates();
  const [preview, setPreview]   = useState(null);
  const { isLoggedIn }          = useAuthStore();
  const navigate                = useNavigate();

  const handleUse = (template) => {
    setPreview(null);
    if (!isLoggedIn()) {
      window.dispatchEvent(new CustomEvent('open-auth', { detail: 'register' }));
    } else {
      navigate(`/editor/new/${template._id}`);
    }
  };

  // Skeleton loader
  const SkeletonCard = () => (
    <div className="overflow-hidden">
      <div className="skeleton h-56 w-full" />
      <div className="p-5 space-y-3">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-5 w-48 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-3/4 rounded" />
      </div>
    </div>
  );

  return (
    <>
      <div className="min-h-screen bg-ivory pt-28 pb-20 px-8 lg:px-20">
        {/* Header */}
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="eyebrow mb-3">Template Library</p>
            <h1 className="font-serif text-4xl lg:text-6xl font-light text-charcoal leading-tight mb-6">
              Find Your Perfect<br /><em className="italic text-gold">Invitation Style</em>
            </h1>
            <p className="text-charcoal/45 text-sm font-light max-w-lg mb-12">
              Twenty premium animated templates, each with a unique Indian aesthetic. From royal grandeur to pastel romance.
            </p>
          </motion.div>

          {/* Filters */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}
            className="flex flex-wrap items-center gap-3 mb-10"
          >
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setCategory(value)}
                  className={`text-[0.65rem] tracking-[0.18em] uppercase px-4 py-2 border transition-all duration-200 font-medium ${
                    category === value
                      ? 'bg-maroon text-gold-light border-maroon'
                      : 'bg-transparent text-charcoal/50 border-charcoal/15 hover:border-maroon hover:text-maroon'
                  }`}
                >{label}</button>
              ))}
            </div>

            {/* Search */}
            <div className="ml-auto relative">
              <input
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search templates..."
                className="input-field w-52 pr-8 text-sm"
                style={{ paddingLeft: '0.85rem' }}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/30 text-sm">🔍</span>
            </div>
          </motion.div>

          {/* Count */}
          {!loading && (
            <p className="text-[0.72rem] text-charcoal/35 tracking-widest uppercase mb-8">
              {templates.length} template{templates.length !== 1 ? 's' : ''} found
            </p>
          )}

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {loading
              ? Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)
              : templates.length === 0
              ? (
                <div className="col-span-full text-center py-20">
                  <p className="font-serif text-2xl text-charcoal/30 mb-2">No templates found</p>
                  <p className="text-sm text-charcoal/25">Try a different category or clear the search</p>
                </div>
              )
              : templates.map((t, i) => (
                <motion.div
                  key={t._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.04 }}
                >
                  <TemplateCard template={t} onPreview={setPreview} />
                </motion.div>
              ))
            }
          </div>
        </div>
      </div>

      {/* ── Full-screen Preview Modal ── */}
      <AnimatePresence>
        {preview && (
          <motion.div
            className="fixed inset-0 z-[300] flex flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Preview bar */}
            <div className="flex-shrink-0 flex items-center justify-between px-6 py-4 bg-charcoal/95 backdrop-blur border-b border-gold/10">
              <div>
                <p className="text-[0.6rem] tracking-widest uppercase text-gold/60 mb-0.5">{preview.category}</p>
                <h3 className="font-serif text-lg text-ivory font-light">{preview.name}</h3>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => handleUse(preview)} className="btn-primary text-[0.65rem] py-2.5 px-5">
                  Use This Template
                </button>
                <button onClick={() => setPreview(null)} className="btn-ghost-light text-[0.65rem] py-2.5 px-4">
                  ✕ Close
                </button>
              </div>
            </div>

            {/* Preview iframe-like area */}
            <div className="flex-1 overflow-y-auto">
              <TemplatePreview template={preview} onUse={handleUse} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Inline template preview — Royal Palace for all (in production, swap based on template.slug)
function TemplatePreview({ template }) {
  const theme = TEMPLATE_THEMES[template.slug] || TEMPLATE_THEMES.default;
  const palette = template.colorPalette || {};
  const gold  = palette.primary  || '#C9963A';
  const text  = palette.text     || '#FBF6EE';
  const bg    = palette.background || '#0d0404';

  return (
    <div style={{ background: bg, minHeight: '100%' }}>
      {/* Gold top bar */}
      <div style={{ height: '3px', background: `linear-gradient(90deg, transparent, ${gold}, transparent)` }} />

      {/* Hero */}
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '5rem 2rem', position: 'relative' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '1.5rem', opacity: 0.7, animation: 'float 4s ease infinite' }}>✦ ❋ ✦</div>
        <p style={{ fontSize: '0.6rem', letterSpacing: '0.5em', textTransform: 'uppercase', color: gold, opacity: 0.7, marginBottom: '1rem' }}>Together with their families</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(3rem, 8vw, 5.5rem)', fontWeight: 300, color: text, lineHeight: 1 }}>Priya</h1>
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: '2rem', color: gold, margin: '0.5rem 0', animation: 'float 4s ease 1s infinite' }}>&</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(3rem, 8vw, 5.5rem)', fontWeight: 300, color: text, lineHeight: 1 }}>Arjun</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '2rem auto' }}>
          <div style={{ width: 50, height: 1, background: `linear-gradient(90deg, transparent, ${gold})` }} />
          <span style={{ color: gold, fontSize: '0.6rem' }}>◆</span>
          <div style={{ width: 50, height: 1, background: `linear-gradient(90deg, ${gold}, transparent)` }} />
        </div>
        <p style={{ fontSize: '0.72rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: `${text}60` }}>15 December 2024 · New Delhi</p>
      </div>

      {/* Events */}
      <div style={{ padding: '4rem 2rem', borderTop: `1px solid ${gold}20` }}>
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', color: gold, textAlign: 'center', fontStyle: 'italic', marginBottom: '2rem' }}>Celebration Events</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1px', maxWidth: '800px', margin: '0 auto', background: `${gold}18` }}>
          {[['Mehendi','Dec 13 · 4 PM'],['Sangeet','Dec 14 · 7 PM'],['Wedding','Dec 15 · 11 AM'],['Reception','Dec 15 · 7 PM']].map(([name, when]) => (
            <div key={name} style={{ padding: '2rem 1.5rem', background: `${bg}`, textAlign: 'center' }}>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', color: gold, marginBottom: '0.5rem' }}>{name}</p>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: `${text}50`, textTransform: 'uppercase' }}>{when}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RSVP section */}
      <div style={{ padding: '4rem 2rem', maxWidth: '520px', margin: '0 auto' }}>
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: gold, textAlign: 'center', fontStyle: 'italic', marginBottom: '0.5rem' }}>Will You Join Us?</p>
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: `${text}30`, textAlign: 'center', marginBottom: '2.5rem' }}>Kindly respond by December 1, 2024</p>
        <RSVPForm shareableId="preview-demo" palette={palette} />
      </div>

      <div style={{ height: '3px', background: `linear-gradient(90deg, transparent, ${gold}, transparent)` }} />
    </div>
  );
}
