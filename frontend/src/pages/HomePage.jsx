import { useRef, useState } from 'react';
import { useTournament } from '../contexts/TournamentContext';
import { tournamentApi } from '../api/tournaments';
import Modal from '../components/common/Modal';
import TournamentForm from '../components/tournaments/TournamentForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import toast from 'react-hot-toast';
import { Trophy, Plus, Users, ShieldCheck, CheckCircle, XCircle, Edit, Trash2, Upload, Share2, Copy } from 'lucide-react';
import { resolveUrl } from '../utils/resolveUrl';
import { useAuth } from '../contexts/AuthContext';
import { DEFAULT_PLAYER_ROLES, FOOTBALL_PLAYER_ROLES, roleConfigToLines, roleLinesToConfig } from '../utils/formatters';
import SquadSizeInput from '../components/common/SquadSizeInput';
import { clampSquadSize } from '../utils/squadFormation';

export default function HomePage() {
  const { tournaments, loading, fetchTournaments, selectTournament, activeTournament } = useTournament();
  const { isSuperAdmin } = useAuth();

  const [showCreateModal, setShowCreateModal]   = useState(false);
  const [editingTournament, setEditingTournament] = useState(null);
  const [editForm, setEditForm]                 = useState({ name: '', auctionDisplayName: '', sport: 'CRICKET', roleLines: '', description: '', maxSquadSize: 15 });
  const [editLogoFile, setEditLogoFile]         = useState(null);
  const [editLogoPreview, setEditLogoPreview]   = useState(null);
  const [editSaving, setEditSaving]             = useState(false);
  const editSquadSizeRef = useRef(null);

  const openEdit = (e, t) => {
    e.stopPropagation();
    setEditingTournament(t);
    setEditForm({
      name: t.name,
      auctionDisplayName: t.auctionDisplayName || '',
      sport: t.sport || 'CRICKET',
      roleLines: roleConfigToLines(t.playerRoles || DEFAULT_PLAYER_ROLES),
      description: t.description || '',
      maxSquadSize: t.maxSquadSize ?? 15,
    });
    setEditLogoFile(null);
    setEditLogoPreview(resolveUrl(t.logoUrl));
  };

  const handleEditSave = async (ev) => {
    ev.preventDefault();
    if (!editForm.name.trim()) { toast.error('Name is required'); return; }
    setEditSaving(true);
    try {
      const maxSquadSize = editSquadSizeRef.current?.commit?.() ?? clampSquadSize(editForm.maxSquadSize);
      await tournamentApi.update(editingTournament.id, {
        name: editForm.name,
        auctionDisplayName: editForm.auctionDisplayName,
        sport: editForm.sport,
        playerRoles: roleLinesToConfig(editForm.roleLines),
        description: editForm.description,
        maxSquadSize: clampSquadSize(maxSquadSize),
      });
      if (editLogoFile) {
        await tournamentApi.uploadLogo(editingTournament.id, editLogoFile);
      }
      toast.success('Tournament updated');
      setEditingTournament(null);
      fetchTournaments();
    } finally {
      setEditSaving(false);
    }
  };

  const [cloningId, setCloningId] = useState(null);

  const handleClone = async (e, t) => {
    e.stopPropagation();
    if (cloningId) return;
    const suggested = `${t.name} (Test Copy)`;
    const input = window.prompt('Name for the cloned tournament (all teams, players, bid rules and settings will be copied as a fresh independent tournament):', suggested);
    if (input === null) return;
    setCloningId(t.id);
    try {
      const res = await tournamentApi.clone(t.id, input.trim());
      const cloned = res.data?.data;
      toast.success(`Cloned "${t.name}" as "${cloned?.name || input.trim()}"`);
      await fetchTournaments();
      if (cloned) selectTournament(cloned);
    } catch { /* handled */ } finally {
      setCloningId(null);
    }
  };

  const handleDelete = async (e, t) => {
    e.stopPropagation();
    if (!confirm(`Delete "${t.name}"? All players and teams will be permanently deleted.`)) return;
    try {
      await tournamentApi.delete(t.id);
      toast.success('Tournament deleted');
      fetchTournaments();
    } catch { /* handled */ }
  };

  const applyEditSport = (sport) => {
    setEditForm(current => ({
      ...current,
      sport,
      roleLines: roleConfigToLines(sport === 'FOOTBALL' ? FOOTBALL_PLAYER_ROLES : DEFAULT_PLAYER_ROLES),
    }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--color-text-primary)' }}>Tournaments</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Manage your cricket auction tournaments
          </p>
        </div>
        {isSuperAdmin && (
          <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={18} />New Tournament
          </button>
        )}
      </div>

      {/* Stats banner */}
      <div className="rounded-3xl p-6 mb-8 relative overflow-hidden"
        style={{
          background: 'var(--gradient-hero)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-lg), 0 0 60px var(--color-primary-glow)',
        }}>
        {/* Gradient overlay */}
        <div className="absolute inset-0 rounded-3xl pointer-events-none"
          style={{ background: 'var(--gradient-primary)', opacity: 0.12 }} />
        {/* Decorative circles */}
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full pointer-events-none"
          style={{ background: 'var(--color-primary)', opacity: 0.06, filter: 'blur(30px)' }} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
          {[
            { label: 'Tournaments', value: tournaments.length, emoji: '🏆' },
            { label: 'Teams',       value: tournaments.reduce((s, t) => s + t.totalTeams, 0), emoji: '🛡️' },
            { label: 'Players',     value: tournaments.reduce((s, t) => s + t.totalPlayers, 0), emoji: '🏏' },
            { label: 'Sold',        value: tournaments.reduce((s, t) => s + t.soldPlayers, 0), emoji: '✅' },
          ].map(({ label, value, emoji }) => (
            <div key={label} className="text-center py-2">
              <div className="text-2xl mb-1">{emoji}</div>
              <p className="text-3xl font-black" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>{value}</p>
              <p className="text-label mt-1" style={{ color: 'var(--color-text-secondary)' }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tournament Cards */}
      {loading ? (
        <div className="py-16 flex justify-center"><LoadingSpinner size="lg" text="Loading tournaments..." /></div>
      ) : tournaments.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No tournaments yet"
          description="Create your first cricket auction tournament to get started."
          action={
            <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
              <Plus size={16} />Create Tournament
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tournaments.map((t) => (
            <div
              key={t.id}
              className="card-hover cursor-pointer group relative"
              style={activeTournament?.id === t.id
                ? { borderColor: 'var(--color-primary)', boxShadow: '0 0 0 2px var(--color-primary)' }
                : {}}
              onClick={() => selectTournament(t)}
            >
              {/* Action buttons top-right */}
              <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <button
                  onClick={(e) => openEdit(e, t)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  title="Edit tournament"
                  style={{ display: isSuperAdmin ? undefined : 'none', backgroundColor: 'var(--color-surface-2)', color: 'var(--color-primary)', border: '1px solid var(--color-border)' }}
                >
                  <Edit size={13} />
                </button>
                {isSuperAdmin && (
                  <button
                    onClick={(e) => handleClone(e, t)}
                    disabled={cloningId === t.id}
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-primary)', border: '1px solid var(--color-border)' }}
                    title="Clone tournament (independent copy for testing)"
                  >
                    <Copy size={13} />
                  </button>
                )}
                {isSuperAdmin && (
                  <button
                    onClick={(e) => handleDelete(e, t)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-danger)', border: '1px solid var(--color-border)' }}
                    title="Delete tournament"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const url = `${window.location.origin}/view/${t.id}`;
                    navigator.clipboard.writeText(url);
                    toast.success('Broadcast link copied!');
                  }}
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-success)', border: '1px solid var(--color-border)' }}
                  title="Copy broadcast link (no login needed)"
                >
                  <Share2 size={13} />
                </button>
              </div>

              <div className="flex items-start justify-between mb-4">
                {/* Tournament Logo or default trophy */}
                <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'var(--color-primary)', opacity: 0.9 }}>
                  {t.logoUrl ? (
                    <img
                      src={resolveUrl(t.logoUrl)}
                      alt={t.name}
                      className="w-full h-full object-cover"
                      onError={e => { e.target.style.display='none'; }}
                    />
                  ) : (
                    <Trophy size={22} color="white" />
                  )}
                </div>
                {activeTournament?.id === t.id && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full mr-16"
                    style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
                    Active
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>{t.name}</h3>
              {t.auctionDisplayName && t.auctionDisplayName !== t.name && (
                <p className="text-xs mb-2 font-semibold" style={{ color: 'var(--color-primary)' }}>{t.auctionDisplayName}</p>
              )}
              {t.description && (
                <p className="text-sm mb-3 line-clamp-2" style={{ color: 'var(--color-text-secondary)' }}>{t.description}</p>
              )}
              <div className="grid grid-cols-2 gap-2 mt-auto">
                <StatChip icon={Users}         label="Players" value={t.totalPlayers} />
                <StatChip icon={ShieldCheck}   label="Teams"   value={t.totalTeams} />
                <StatChip icon={CheckCircle}   label="Sold"    value={t.soldPlayers}   color="var(--color-sold)" />
                <StatChip icon={XCircle}       label="Unsold"  value={t.unsoldPlayers} color="var(--color-unsold)" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Tournament">
        <TournamentForm
          onSuccess={() => { setShowCreateModal(false); fetchTournaments(); }}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* Edit modal */}
      <Modal isOpen={!!editingTournament} onClose={() => setEditingTournament(null)} title="Edit Tournament">
        <form onSubmit={handleEditSave} className="space-y-4">
          {/* Logo */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Tournament Logo
            </label>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl overflow-hidden flex items-center justify-center font-bold flex-shrink-0"
                style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
                {editLogoPreview
                  ? <img src={editLogoPreview} alt="Logo" className="w-full h-full object-cover" />
                  : <Trophy size={20} color="white" />}
              </div>
              <label className="btn-secondary cursor-pointer text-sm">
                <Upload size={14} />
                {editLogoFile ? editLogoFile.name : 'Change Logo'}
                <input type="file" accept="image/*" className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setEditLogoFile(file);
                    const reader = new FileReader();
                    reader.onload = ev => setEditLogoPreview(ev.target.result);
                    reader.readAsDataURL(file);
                  }} />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Name *</label>
            <input className="input" required value={editForm.name}
              onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Auction Display Name</label>
            <input className="input" value={editForm.auctionDisplayName}
              placeholder="e.g. Royal Champions Trophy Auction Live"
              onChange={e => setEditForm(f => ({ ...f, auctionDisplayName: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Sport</label>
            <select className="input" value={editForm.sport} onChange={e => applyEditSport(e.target.value)}>
              <option value="CRICKET">Cricket</option>
              <option value="FOOTBALL">Football</option>
              <option value="CUSTOM">Custom</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Player Roles</label>
            <textarea className="input font-mono text-xs" rows={4} value={editForm.roleLines}
              onChange={e => setEditForm(f => ({ ...f, roleLines: e.target.value, sport: 'CUSTOM' }))} />
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>One per line: KEY|Label|Short Label|Color</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Maximum Squad Size</label>
            <SquadSizeInput
              ref={editSquadSizeRef}
              value={editForm.maxSquadSize}
              onChange={(maxSquadSize) => setEditForm((f) => ({ ...f, maxSquadSize }))}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>Allowed range: 5–30 (e.g. 11, 12, 13, 15).</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Description</label>
            <textarea className="input resize-none" rows={2} value={editForm.description}
              onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" className="btn-secondary" onClick={() => setEditingTournament(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={editSaving}>
              {editSaving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function StatChip({ icon: Icon, label, value, color }) {
  return (
    <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg" style={{ backgroundColor: 'var(--color-surface-2)' }}>
      <Icon size={13} style={{ color: color || 'var(--color-text-secondary)' }} />
      <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
      <span className="text-xs font-semibold ml-auto" style={{ color: color || 'var(--color-text-primary)' }}>{value}</span>
    </div>
  );
}
