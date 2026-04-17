import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { invitationService, templateService } from '../services/api';
import { TEMPLATE_THEMES } from '../utils/constants';

const SECTION_LABELS = { hero:'Hero', story:'Story', events:'Events', gallery:'Gallery', countdown:'Countdown', venue:'Venue', rsvp:'RSVP' };

export default function Editor() {
  const { invitationId, templateId } = useParams();
  const navigate = useNavigate();
  const isNew = !!templateId;

  const [invitation, setInvitation] = useState(null);
  const [template,   setTemplate]   = useState(null);
  const [content,    setContent]    = useState({});
  const [title,      setTitle]      = useState('');
  const [activeSection, setSection] = useState('hero');
  const [saving,     setSaving]     = useState(false);
  const [loading,    setLoading]    = useState(true);
  const [previewMode, setPreview]   = useState(false);

  // Load data
  useEffect(() => {
    (async () => {
      try {
        if (isNew) {
          const { data } = await templateService.getOne(templateId);
          setTemplate(data.template);
          setTitle(`My ${data.template.name} Invitation`);
          setContent({ names: { person1: '', person2: '' }, events: [], gallery: [], story: '' });
        } else {
          const { data } = await invitationService.getOne(invitationId);
          setInvitation(data.invitation);
          setTemplate(data.invitation.templateId);
          setTitle(data.invitation.title);
          setContent(data.invitation.content || {});
        }
      } catch (err) {
        toast.error('Failed to load invitation');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    })();
  }, [invitationId, templateId, isNew, navigate]);

  const updateContent = useCallback((path, value) => {
    setContent(prev => {
      const next = { ...prev };
      const keys = path.split('.');
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = { ...(obj[keys[i]] || {}) };
        obj = obj[keys[i]];
      }
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  }, []);

  const handleSave = async (publish = false) => {
    setSaving(true);
    try {
      let inv;
      if (isNew) {
        const { data } = await invitationService.create({ templateId, title, content });
        inv = data.invitation;
        if (publish) {
          await invitationService.updateStatus(inv._id, 'published');
        }
        toast.success('Invitation created! 🎉');
        navigate(`/editor/${inv._id}`);
      } else {
        const { data } = await invitationService.update(invitationId, { title, content, status: publish ? 'published' : undefined });
        setInvitation(data.invitation);
        toast.success(publish ? 'Published! Share your link. 🎊' : 'Saved successfully.');
      }
    } catch (err) {
      toast.error(err?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-charcoal flex items-center justify-center">
      <div className="text-center">
        <div className="font-serif text-2xl text-ivory mb-4">Loading Editor<span className="text-gold">.</span></div>
        <div className="flex gap-2 justify-center">
          {[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}
        </div>
      </div>
    </div>
  );

  const theme = TEMPLATE_THEMES[template?.slug] || TEMPLATE_THEMES.default;
  const palette = template?.colorPalette || {};
  const gold = palette.primary || '#C9963A';
  const bg   = palette.background || '#1A0808';
  const txt  = palette.text || '#FBF6EE';

  const sections = template?.sections?.sort((a,b) => a.order - b.order) || [];

  return (
    <div className="h-screen flex flex-col bg-charcoal overflow-hidden">
      {/* ── Top bar ── */}
      <div className="flex-shrink-0 flex items-center justify-between px-6 py-3.5 bg-charcoal border-b border-gold/10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="text-ivory/30 hover:text-gold transition-colors text-sm">
            ← Dashboard
          </button>
          <span className="text-ivory/10">|</span>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="bg-transparent text-ivory/80 text-sm font-light outline-none border-b border-transparent focus:border-gold/40 transition-colors pb-0.5 w-52"
            placeholder="Invitation title..."
          />
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setPreview(p => !p)}
            className={`text-[0.65rem] tracking-widest uppercase px-4 py-2 border transition-all ${
              previewMode ? 'border-gold text-gold' : 'border-ivory/15 text-ivory/40 hover:border-gold/40 hover:text-gold/60'
            }`}>
            {previewMode ? 'Edit Mode' : 'Preview'}
          </button>
          {invitation?.status === 'published' && (
            <a href={`/invite/${invitation.shareableId}`} target="_blank" rel="noreferrer"
              className="text-[0.65rem] tracking-widest uppercase px-4 py-2 border border-gold/30 text-gold hover:bg-gold/10 transition-colors">
              View Live ↗
            </a>
          )}
          <button onClick={() => handleSave(false)} disabled={saving}
            className="btn-ghost-light text-[0.65rem] py-2 px-4 disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Draft'}
          </button>
          <button onClick={() => handleSave(true)} disabled={saving}
            className="btn-primary text-[0.65rem] py-2 px-5 disabled:opacity-50">
            {invitation?.status === 'published' ? 'Update & Publish' : 'Publish'}
          </button>
        </div>
      </div>

      {/* ── Main layout ── */}
      <div className="flex-1 flex overflow-hidden">

        {/* ── Left panel — section nav ── */}
        <div className="flex-shrink-0 w-48 bg-charcoal-mid border-r border-gold/8 flex flex-col overflow-y-auto">
          <p className="text-[0.58rem] tracking-[0.25em] uppercase text-gold/40 px-5 pt-5 pb-3">Sections</p>
          {sections.map(({ id, type }) => (
            <button key={id} onClick={() => setSection(type)}
              className={`text-left px-5 py-3 text-[0.75rem] transition-all border-l-2 ${
                activeSection === type
                  ? 'text-gold border-gold bg-gold/5'
                  : 'text-ivory/35 border-transparent hover:text-ivory/60 hover:border-gold/25'
              }`}>
              {SECTION_LABELS[type] || type}
            </button>
          ))}

          <div className="mt-auto p-4 border-t border-gold/8">
            <p className="text-[0.6rem] text-ivory/20 mb-2">Template</p>
            <p className="text-[0.72rem] text-ivory/45 font-light">{template?.name}</p>
          </div>
        </div>

        {/* ── Centre panel — form ── */}
        {!previewMode && (
          <div className="flex-shrink-0 w-80 bg-[#1a1410] border-r border-gold/8 overflow-y-auto">
            <div className="p-6">
              <p className="text-[0.6rem] tracking-[0.22em] uppercase text-gold/50 mb-4">
                {SECTION_LABELS[activeSection]} Settings
              </p>

              {activeSection === 'hero' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[0.6rem] tracking-widest uppercase text-ivory/30 block mb-1.5">Person 1 Name</label>
                    <input className="w-full bg-white/5 border border-white/10 text-ivory/80 px-3 py-2.5 text-sm outline-none focus:border-gold/40 transition-colors"
                      value={content?.names?.person1 || ''} placeholder="e.g. Priya"
                      onChange={e => updateContent('names.person1', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-[0.6rem] tracking-widest uppercase text-ivory/30 block mb-1.5">Person 2 Name</label>
                    <input className="w-full bg-white/5 border border-white/10 text-ivory/80 px-3 py-2.5 text-sm outline-none focus:border-gold/40 transition-colors"
                      value={content?.names?.person2 || ''} placeholder="e.g. Arjun"
                      onChange={e => updateContent('names.person2', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-[0.6rem] tracking-widest uppercase text-ivory/30 block mb-1.5">Wedding Date</label>
                    <input type="date" className="w-full bg-white/5 border border-white/10 text-ivory/80 px-3 py-2.5 text-sm outline-none focus:border-gold/40 transition-colors"
                      value={content?.dates?.wedding?.slice?.(0, 10) || ''}
                      onChange={e => updateContent('dates.wedding', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-[0.6rem] tracking-widest uppercase text-ivory/30 block mb-1.5">Hashtag</label>
                    <input className="w-full bg-white/5 border border-white/10 text-ivory/80 px-3 py-2.5 text-sm outline-none focus:border-gold/40 transition-colors"
                      value={content?.hashtag || ''} placeholder="#PriyaWedArjun"
                      onChange={e => updateContent('hashtag', e.target.value)} />
                  </div>
                </div>
              )}

              {activeSection === 'story' && (
                <div>
                  <label className="text-[0.6rem] tracking-widest uppercase text-ivory/30 block mb-1.5">Your Love Story</label>
                  <textarea rows={8} className="w-full bg-white/5 border border-white/10 text-ivory/80 px-3 py-2.5 text-sm outline-none focus:border-gold/40 transition-colors resize-none leading-relaxed"
                    value={content?.story || ''} placeholder="Tell your love story here..."
                    onChange={e => updateContent('story', e.target.value)} />
                  <p className="text-[0.6rem] text-ivory/20 mt-1">{(content?.story || '').length}/2000</p>
                </div>
              )}

              {activeSection === 'events' && (
                <div className="space-y-5">
                  {['Mehendi', 'Sangeet', 'Wedding', 'Reception'].map((name, i) => {
                    const ev = (content?.events || [])[i] || {};
                    const update = (field, val) => {
                      const events = [...(content?.events || Array(4).fill({}))];
                      events[i] = { ...(events[i] || {}), name, [field]: val };
                      updateContent('events', events);
                    };
                    return (
                      <div key={name} className="border border-white/8 p-3">
                        <p className="text-[0.65rem] text-gold/70 uppercase tracking-widest mb-3">{name}</p>
                        <input className="w-full bg-white/5 border border-white/10 text-ivory/70 px-3 py-2 text-xs outline-none mb-2 focus:border-gold/30 transition-colors"
                          placeholder="Venue name" value={ev.venue || ''} onChange={e => update('venue', e.target.value)} />
                        <input className="w-full bg-white/5 border border-white/10 text-ivory/70 px-3 py-2 text-xs outline-none mb-2 focus:border-gold/30 transition-colors"
                          placeholder="Address" value={ev.address || ''} onChange={e => update('address', e.target.value)} />
                        <div className="grid grid-cols-2 gap-2">
                          <input type="date" className="bg-white/5 border border-white/10 text-ivory/70 px-2 py-2 text-xs outline-none focus:border-gold/30 transition-colors"
                            value={ev.date?.slice?.(0,10) || ''} onChange={e => update('date', e.target.value)} />
                          <input className="bg-white/5 border border-white/10 text-ivory/70 px-2 py-2 text-xs outline-none focus:border-gold/30 transition-colors"
                            placeholder="7:00 PM" value={ev.time || ''} onChange={e => update('time', e.target.value)} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeSection === 'venue' && (
                <div className="space-y-4">
                  {['name','address','mapLink'].map(field => (
                    <div key={field}>
                      <label className="text-[0.6rem] tracking-widest uppercase text-ivory/30 block mb-1.5">{field.replace(/([A-Z])/g, ' $1').trim()}</label>
                      <input className="w-full bg-white/5 border border-white/10 text-ivory/80 px-3 py-2.5 text-sm outline-none focus:border-gold/40 transition-colors"
                        placeholder={field === 'mapLink' ? 'Google Maps URL' : ''}
                        value={content?.venues?.[0]?.[field] || ''}
                        onChange={e => {
                          const venues = content?.venues ? [...content.venues] : [{}];
                          venues[0] = { ...(venues[0] || {}), [field]: e.target.value };
                          updateContent('venues', venues);
                        }} />
                    </div>
                  ))}
                </div>
              )}

              {(activeSection === 'gallery' || activeSection === 'countdown' || activeSection === 'rsvp') && (
                <div className="text-center py-8">
                  <p className="text-ivory/20 text-sm font-light">
                    {activeSection === 'gallery' && 'Upload photos after saving your invitation from the dashboard.'}
                    {activeSection === 'countdown' && 'Countdown automatically uses your wedding date.'}
                    {activeSection === 'rsvp' && 'RSVP form is automatically enabled. Manage responses in your dashboard.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Right panel — live preview ── */}
        <div className="flex-1 overflow-y-auto" style={{ background: bg }}>
          {/* Preview viewport */}
          <div style={{ minHeight: '100%', position: 'relative' }}>
            {/* Top border */}
            <div style={{ height: '3px', background: `linear-gradient(90deg, transparent, ${gold}, transparent)` }} />

            {/* Hero preview */}
            <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '5rem 2rem' }}>
              <div style={{ fontSize: '2rem', color: gold, marginBottom: '1.5rem', opacity: 0.7 }}>✦ ❋ ✦</div>
              <p style={{ fontSize: '0.55rem', letterSpacing: '0.45em', textTransform: 'uppercase', color: gold, opacity: 0.6, marginBottom: '0.8rem' }}>Together with their families</p>
              <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.5rem,6vw,5rem)', fontWeight: 300, color: txt, lineHeight: 1 }}>
                {content?.names?.person1 || 'Person One'}
              </h1>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: '1.8rem', color: gold, margin: '0.4rem 0' }}>&</p>
              <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.5rem,6vw,5rem)', fontWeight: 300, color: txt, lineHeight: 1 }}>
                {content?.names?.person2 || 'Person Two'}
              </h1>
              {content?.dates?.wedding && (
                <p style={{ fontSize: '0.68rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: `${txt}50`, marginTop: '1.5rem' }}>
                  {new Date(content.dates.wedding).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}
                </p>
              )}
              {content?.hashtag && (
                <p style={{ fontSize: '0.75rem', color: gold, opacity: 0.5, marginTop: '0.8rem', fontStyle: 'italic' }}>{content.hashtag}</p>
              )}
            </div>

            {/* Story preview */}
            {content?.story && (
              <div style={{ padding: '4rem 3rem', borderTop: `1px solid ${gold}18`, textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', fontStyle: 'italic', color: `${txt}70`, lineHeight: 2 }}>
                  {content.story}
                </p>
              </div>
            )}

            {/* Events preview */}
            {(content?.events || []).filter(e => e?.venue || e?.name).length > 0 && (
              <div style={{ padding: '4rem 2rem', borderTop: `1px solid ${gold}18` }}>
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: gold, textAlign: 'center', fontStyle: 'italic', marginBottom: '2rem' }}>Celebration Events</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1px', maxWidth: '800px', margin: '0 auto', background: `${gold}18` }}>
                  {(content.events).filter(Boolean).map((ev, i) => (
                    <div key={i} style={{ padding: '2rem 1.5rem', background: bg, textAlign: 'center' }}>
                      <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.05rem', color: gold, marginBottom: '0.4rem' }}>{ev.name || `Event ${i+1}`}</p>
                      {ev.time && <p style={{ fontSize: '0.65rem', color: `${txt}40`, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{ev.time}</p>}
                      {ev.venue && <p style={{ fontSize: '0.7rem', color: `${txt}30`, marginTop: '0.3rem' }}>{ev.venue}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Watermark */}
            <div style={{ textAlign: 'center', padding: '2rem', borderTop: `1px solid ${gold}10` }}>
              <p style={{ fontSize: '0.55rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: `${txt}15` }}>Created with Vivah</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
