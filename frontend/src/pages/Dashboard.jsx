import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useInvitations } from '../hooks/index';
import { invitationService } from '../services/api';
import { TEMPLATE_THEMES } from '../utils/constants';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { invitations, loading, deleteInvitation, updateStatus } = useInvitations();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(null);

  const stats = [
    { label: 'Total Invitations', value: invitations.length },
    { label: 'Published',          value: invitations.filter(i => i.status === 'published').length },
    { label: 'Total Views',        value: invitations.reduce((s, i) => s + (i.analytics?.views || 0), 0) },
    { label: 'RSVPs Received',     value: invitations.reduce((s, i) => s + (i.rsvpCount || 0), 0) },
  ];

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this invitation permanently?')) return;
    setDeleting(id);
    try {
      await deleteInvitation(id);
      toast.success('Invitation deleted.');
    } catch { toast.error('Failed to delete.'); }
    finally { setDeleting(null); }
  };

  const handleTogglePublish = async (inv) => {
    const newStatus = inv.status === 'published' ? 'draft' : 'published';
    try {
      await updateStatus(inv._id, newStatus);
      toast.success(newStatus === 'published' ? 'Invitation published! 🎉' : 'Moved to draft.');
    } catch { toast.error('Failed to update status.'); }
  };

  const copyShareLink = (shareableId) => {
    navigator.clipboard.writeText(`${window.location.origin}/invite/${shareableId}`);
    toast.success('Share link copied!');
  };

  const Skeleton = () => (
    <div className="bg-white border border-charcoal/5 overflow-hidden">
      <div className="skeleton h-40 w-full" />
      <div className="p-5 space-y-2">
        <div className="skeleton h-4 w-40 rounded" />
        <div className="skeleton h-3 w-24 rounded" />
        <div className="skeleton h-3 w-16 rounded-full mt-3" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory pt-28 pb-20 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="eyebrow mb-2">My Dashboard</p>
          <h1 className="font-serif text-4xl font-light text-charcoal">
            Welcome back, <em className="italic text-gold">{user?.name?.split(' ')[0]}</em>
          </h1>
          <p className="text-charcoal/40 text-sm mt-2">Manage your wedding invitations and track your RSVPs.</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {stats.map(({ label, value }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="bg-white border border-charcoal/5 p-6 relative overflow-hidden"
            >
              <div className="absolute bottom-0 left-0 w-1/3 h-0.5 bg-gold" />
              <p className="font-serif text-4xl font-light text-maroon">{value}</p>
              <p className="text-[0.65rem] tracking-[0.18em] uppercase text-charcoal/40 mt-1">{label}</p>
            </motion.div>
          ))}
        </div>

        {/* My Invitations */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl font-light text-charcoal">My Invitations</h2>
          <Link to="/templates" className="btn-primary text-[0.65rem] py-2.5 px-5">
            + New Invitation
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {/* Create new card */}
          <Link to="/templates"
            className="border-2 border-dashed border-gold/30 bg-gold-pale/30 hover:bg-gold-pale/60 hover:border-gold/50 transition-all duration-300 flex flex-col items-center justify-center min-h-[280px] gap-3 text-center p-8 group"
          >
            <span className="text-3xl text-gold/40 group-hover:text-gold/70 transition-colors duration-300">✦</span>
            <p className="font-serif text-lg text-maroon">New Invitation</p>
            <p className="text-xs text-charcoal/35">Choose from 20 premium templates</p>
          </Link>

          {/* Invitation cards */}
          {loading
            ? Array(3).fill(0).map((_, i) => <Skeleton key={i} />)
            : invitations.map((inv, i) => {
              const theme = TEMPLATE_THEMES[inv.templateId?.slug] || TEMPLATE_THEMES.default;
              const shareUrl = `${window.location.origin}/invite/${inv.shareableId}`;

              return (
                <motion.div key={inv._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-white border border-charcoal/5 overflow-hidden group card-elevated"
                >
                  {/* Thumbnail */}
                  <div className="h-40 relative overflow-hidden" style={{ background: theme.background }}>
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                      <span className="text-4xl opacity-25">{theme.icon}</span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-3 flex justify-between items-end">
                      <span className={`status-${inv.status}`}>{inv.status}</span>
                      <span className="text-[0.6rem] text-white/40 bg-black/30 px-2 py-0.5">
                        {inv.analytics?.views || 0} views
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4">
                    <h3 className="font-serif text-base font-medium text-charcoal mb-1 truncate">{inv.title}</h3>
                    <p className="text-[0.7rem] text-charcoal/35 mb-1">{inv.templateId?.name || 'Template'}</p>
                    <p className="text-[0.68rem] text-charcoal/30">
                      {new Date(inv.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                    </p>

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-1.5 mt-4 pt-4 border-t border-charcoal/5">
                      <button onClick={() => navigate(`/editor/${inv._id}`)}
                        className="text-[0.62rem] tracking-widest uppercase py-2 border border-charcoal/10 hover:bg-charcoal hover:text-gold-light hover:border-charcoal transition-all duration-200">
                        Edit
                      </button>
                      <button onClick={() => handleTogglePublish(inv)}
                        className={`text-[0.62rem] tracking-widest uppercase py-2 border transition-all duration-200 ${
                          inv.status === 'published'
                            ? 'border-maroon/20 text-maroon hover:bg-maroon hover:text-gold-light'
                            : 'border-green-700/20 text-green-700 hover:bg-green-700 hover:text-white'
                        }`}>
                        {inv.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      {inv.status === 'published' && (
                        <button onClick={() => copyShareLink(inv.shareableId)}
                          className="text-[0.62rem] tracking-widest uppercase py-2 border border-charcoal/10 hover:bg-gold hover:border-gold hover:text-charcoal transition-all duration-200">
                          Copy Link
                        </button>
                      )}
                      {inv.status === 'published' && (
                        <Link to={`/invite/${inv.shareableId}`} target="_blank"
                          className="text-center text-[0.62rem] tracking-widest uppercase py-2 border border-charcoal/10 hover:bg-charcoal hover:text-gold-light hover:border-charcoal transition-all duration-200">
                          View Live
                        </Link>
                      )}
                      <button
                        onClick={() => handleDelete(inv._id)}
                        disabled={deleting === inv._id}
                        className="col-span-2 text-[0.62rem] tracking-widest uppercase py-2 text-charcoal/25 hover:text-red-600 transition-colors duration-200"
                      >
                        {deleting === inv._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          }
        </div>
      </div>
    </div>
  );
}
