// hooks/index.js — all custom hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { templateService, invitationService } from '../services/api';
import { gsap, ScrollTrigger } from '../animations/index';

// ── useTemplates ──────────────────────────────────────────────
export function useTemplates(initialCategory = 'all') {
  const [templates, setTemplates] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [category,  setCategory]  = useState(initialCategory);
  const [search,    setSearch]    = useState('');

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (category !== 'all') params.category = category;
      if (search.trim()) params.search = search.trim();
      const { data } = await templateService.getAll(params);
      setTemplates(data.templates || []);
    } catch (err) {
      setError(err?.message || 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => { fetch(); }, [fetch]);

  return { templates, loading, error, category, setCategory, search, setSearch, refetch: fetch };
}

// ── useInvitations ────────────────────────────────────────────
export function useInvitations() {
  const [invitations, setInvitations] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await invitationService.getAll();
      setInvitations(data.invitations || []);
    } catch (err) {
      setError(err?.message || 'Failed to load invitations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const deleteInvitation = async (id) => {
    await invitationService.delete(id);
    setInvitations(prev => prev.filter(inv => inv._id !== id));
  };

  const updateStatus = async (id, status) => {
    const { data } = await invitationService.updateStatus(id, status);
    setInvitations(prev => prev.map(inv => inv._id === id ? data.invitation : inv));
    return data.invitation;
  };

  return { invitations, loading, error, refetch: fetch, deleteInvitation, updateStatus };
}

// ── useCountdown ──────────────────────────────────────────────
export function useCountdown(targetDate) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [expired,  setExpired]  = useState(false);

  useEffect(() => {
    if (!targetDate) return;
    const target = new Date(targetDate);
    if (isNaN(target.getTime())) return; // Invalid date guard

    const calc = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setExpired(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days:    Math.floor(diff / 86400000),
        hours:   Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000)  / 60000),
        seconds: Math.floor((diff % 60000)    / 1000),
      });
    };

    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  const fmt = (n) => String(Math.max(0, n)).padStart(2, '0');

  return { timeLeft, expired, fmt };
}

// ── useScrollAnimation ────────────────────────────────────────
export function useScrollAnimation(animFn, deps = []) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => animFn(ref.current), ref.current);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
