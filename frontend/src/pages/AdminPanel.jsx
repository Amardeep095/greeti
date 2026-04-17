import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { adminService } from '../services/api';

export default function AdminPanel() {
  const [stats,   setStats]   = useState(null);
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('overview');

  useEffect(() => {
    Promise.all([adminService.stats(), adminService.users()])
      .then(([s, u]) => { setStats(s.data); setUsers(u.data.users || []); })
      .catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const toggleAdmin = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await adminService.updateRole(user._id, newRole);
      setUsers(prev => prev.map(u => u._id === user._id ? { ...u, role: newRole } : u));
      toast.success(`${user.name} is now ${newRole}`);
    } catch (err) {
      toast.error(err?.message || 'Failed to update role');
    }
  };

  const TABS = [['overview','Overview'],['users','Users']];

  if (loading) return (
    <div className="min-h-screen bg-ivory flex items-center justify-center pt-28">
      <div className="flex gap-2">
        {[0,1,2].map(i => <span key={i} className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay:`${i*0.15}s` }} />)}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory pt-28 pb-20 px-6 lg:px-12">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>
          <p className="eyebrow mb-2">Admin Panel</p>
          <h1 className="font-serif text-4xl font-light text-charcoal mb-8">Platform Management</h1>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-charcoal/8">
          {TABS.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`px-5 py-3 text-[0.7rem] tracking-widest uppercase transition-all border-b-2 -mb-px ${
                tab === id ? 'border-gold text-maroon' : 'border-transparent text-charcoal/40 hover:text-charcoal/70'
              }`}>
              {label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Total Users',    stats.stats?.users],
              ['Templates',      stats.stats?.templates],
              ['Invitations',    stats.stats?.invitations],
              ['Published',      stats.stats?.publishedInvitations],
            ].map(([label, value], i) => (
              <motion.div key={label} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
                transition={{ delay: i*0.07 }}
                className="bg-white border border-charcoal/5 p-6 relative overflow-hidden">
                <div className="absolute bottom-0 left-0 w-1/3 h-0.5 bg-gold" />
                <p className="font-serif text-4xl text-maroon font-light">{value ?? '—'}</p>
                <p className="text-[0.62rem] tracking-widest uppercase text-charcoal/35 mt-1">{label}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div className="bg-white border border-charcoal/5 overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-charcoal/5 bg-ivory/60">
                  {['Name','Email','Role','Joined','Actions'].map(h => (
                    <th key={h} className="text-left text-[0.6rem] tracking-widest uppercase text-charcoal/35 px-5 py-4 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-b border-charcoal/4 hover:bg-ivory/40 transition-colors">
                    <td className="px-5 py-4 font-medium text-charcoal/80 text-sm">{u.name}</td>
                    <td className="px-5 py-4 text-charcoal/45 text-xs">{u.email}</td>
                    <td className="px-5 py-4">
                      <span className={u.role === 'admin' ? 'badge badge-gold' : 'badge badge-gray'}>{u.role}</span>
                    </td>
                    <td className="px-5 py-4 text-charcoal/35 text-xs">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <button onClick={() => toggleAdmin(u)}
                        className="text-[0.6rem] tracking-widest uppercase text-charcoal/30 hover:text-maroon transition-colors">
                        {u.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
