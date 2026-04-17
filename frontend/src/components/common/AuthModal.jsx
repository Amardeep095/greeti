import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';

export default function AuthModal({ isOpen, mode, onClose, onModeChange }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { login, register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const isLogin = mode === 'login';

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password } = form;

    let result;
    if (isLogin) {
      result = await login(email, password);
    } else {
      if (!name.trim()) { toast.error('Name is required'); return; }
      result = await register(name, email, password);
    }

    if (result.success) {
      toast.success(isLogin ? `Welcome back!` : `Welcome to Vivah!`);
      onClose();
      navigate('/dashboard');
    } else {
      toast.error(result.message || 'Something went wrong');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-charcoal/80 backdrop-blur-md" />

          {/* Modal */}
          <motion.div
            className="relative bg-[#FEFCF7] w-full max-w-md p-10 z-10"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center text-charcoal/30 hover:text-charcoal transition-colors text-lg leading-none"
            >✕</button>

            {/* Gold top border */}
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-gold to-transparent" />

            {/* Header */}
            <div className="mb-8">
              <p className="eyebrow mb-3">{isLogin ? 'Welcome Back' : 'Create Account'}</p>
              <h2 className="font-serif text-3xl font-light text-charcoal leading-tight">
                {isLogin ? 'Sign in to your\nstory' : 'Begin your\nbeautiful story'}
              </h2>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <div>
                  <label className="input-label">Full Name</label>
                  <input
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="input-field"
                    required={!isLogin}
                    autoComplete="name"
                  />
                </div>
              )}
              <div>
                <label className="input-label">Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  className="input-field"
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <label className="input-label">Password</label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="input-field"
                  required
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full justify-center mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading
                  ? <span className="flex items-center gap-2">
                      <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10" />
                      </svg>
                      {isLogin ? 'Signing in...' : 'Creating account...'}
                    </span>
                  : isLogin ? 'Sign In' : 'Create Account'
                }
              </button>
            </form>

            {/* Toggle */}
            <p className="text-center mt-6 text-[0.8rem] text-charcoal/40">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button
                onClick={() => { setForm({ name: '', email: '', password: '' }); onModeChange(isLogin ? 'register' : 'login'); }}
                className="text-maroon underline underline-offset-2"
              >
                {isLogin ? 'Sign up free' : 'Sign in'}
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
