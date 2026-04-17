// ──────────────────────────────────────────────────────────────
// components/common/Navbar.jsx
// ──────────────────────────────────────────────────────────────
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import AuthModal from './AuthModal';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [authModal, setAuthModal] = useState(null); // 'login' | 'register' | null
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isLoggedIn } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isLight = pathname !== '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${
        scrolled || isLight
          ? 'bg-[#FEFCF7]/95 backdrop-blur-xl border-b border-gold/10 py-3 shadow-sm'
          : 'bg-transparent py-5'
      }`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="font-serif text-2xl font-light tracking-widest text-maroon">
            Vivah<span className="text-gold">.</span>
          </Link>

          {/* Desktop links */}
          <ul className="hidden md:flex items-center gap-8 list-none">
            {[['Templates', '/templates'], ['How it Works', '/#how'], ['Features', '/#features']].map(([label, href]) => (
              <li key={label}>
                <Link
                  to={href}
                  className={`text-[0.68rem] tracking-[0.2em] uppercase transition-colors font-medium ${
                    scrolled || isLight ? 'text-charcoal/60 hover:text-maroon' : 'text-ivory/60 hover:text-gold-light'
                  }`}
                >{label}</Link>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn() ? (
              <>
                <span className={`text-[0.72rem] ${scrolled || isLight ? 'text-charcoal/50' : 'text-ivory/50'}`}>
                  {user?.name?.split(' ')[0]}
                </span>
                <Link to="/dashboard" className="btn-primary text-[0.68rem] py-2.5 px-5">Dashboard</Link>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="btn-ghost text-[0.68rem] py-2.5 px-5">Admin</Link>
                )}
                <button onClick={handleLogout} className={`text-[0.68rem] tracking-widest uppercase transition-colors ${scrolled || isLight ? 'text-charcoal/40 hover:text-maroon' : 'text-ivory/40 hover:text-gold'}`}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setAuthModal('login')}
                  className={`text-[0.68rem] tracking-[0.18em] uppercase transition-colors ${scrolled || isLight ? 'text-charcoal/60 hover:text-maroon' : 'text-ivory/60 hover:text-gold'}`}
                >Sign In</button>
                <button onClick={() => setAuthModal('register')} className="btn-primary text-[0.68rem] py-2.5 px-5">
                  Get Started
                </button>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden flex flex-col gap-1.5 p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            <span className={`block w-6 h-px transition-all duration-300 ${scrolled || isLight ? 'bg-charcoal' : 'bg-ivory'} ${mobileOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-4 h-px transition-all duration-300 ${scrolled || isLight ? 'bg-charcoal' : 'bg-ivory'} ${mobileOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-6 h-px transition-all duration-300 ${scrolled || isLight ? 'bg-charcoal' : 'bg-ivory'} ${mobileOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden bg-[#FEFCF7] border-t border-gold/10"
            >
              <div className="px-6 py-5 flex flex-col gap-4">
                <Link to="/templates" className="text-sm text-charcoal/70" onClick={() => setMobileOpen(false)}>Templates</Link>
                {isLoggedIn() ? (
                  <>
                    <Link to="/dashboard" className="btn-primary text-center" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                    <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="text-sm text-charcoal/40">Sign Out</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => { setAuthModal('login'); setMobileOpen(false); }} className="btn-ghost text-center">Sign In</button>
                    <button onClick={() => { setAuthModal('register'); setMobileOpen(false); }} className="btn-primary text-center">Get Started</button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <AuthModal isOpen={!!authModal} mode={authModal} onClose={() => setAuthModal(null)} onModeChange={setAuthModal} />
    </>
  );
}
