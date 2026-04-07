import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { API_BASE } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { FiUsers, FiZap, FiPlus, FiSearch, FiX, FiCheck, FiLogOut } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa';
import toast from 'react-hot-toast';
import CSSBackground from '../components/CSSBackground';
// Spline removed

// Synergy Meter
const SynergyMeter = ({ score, large = false }) => {
  const color = score >= 80 ? 'from-green-400 to-emerald-500' :
    score >= 60 ? 'from-yellow-400 to-amber-500' :
    score >= 40 ? 'from-orange-400 to-red-500' :
    'from-red-500 to-pink-600';
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Low';
  const labelColor = score >= 80 ? 'text-green-400' : score >= 60 ? 'text-yellow-400' : score >= 40 ? 'text-orange-400' : 'text-red-400';

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-white/40">Team Synergy</span>
        <span className={`font-bold ${labelColor}`}>{label}</span>
      </div>
      <div className="relative h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${color} transition-all duration-1000`}
          style={{ width: `${score}%` }}
        />
        {large && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/10 animate-pulse" />
        )}
      </div>
      <div className="text-right text-xs font-zentry font-bold text-white">{score}%</div>
    </div>
  );
};

// Create Team Modal
const CreateTeamModal = ({ hackathons, onClose, onCreate }) => {
  const [form, setForm] = useState({ name: '', description: '', hackathon_id: '', skills_needed: [], max_members: 5 });
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);

  const addSkill = () => {
    if (skillInput.trim() && !form.skills_needed.includes(skillInput.trim())) {
      setForm(f => ({ ...f, skills_needed: [...f.skills_needed, skillInput.trim()] }));
      setSkillInput('');
    }
  };

  const submit = async () => {
    if (!form.name) return toast.error('Team name required');
    setLoading(true);
    try {
      await onCreate(form);
      onClose();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to create team');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#111127] p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white text-xl">✕</button>
        <h3 className="font-zentry font-black text-2xl text-white mb-6">Create Team</h3>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-white/40 uppercase mb-1.5 block">Team Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. CodeCrafters"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-violet-500/50 transition-colors"
            />
          </div>

          <div>
            <label className="text-xs text-white/40 uppercase mb-1.5 block">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="What are you building?"
              rows={3}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-violet-500/50 transition-colors resize-none"
            />
          </div>

          <div>
            <label className="text-xs text-white/40 uppercase mb-1.5 block">Hackathon</label>
            <select
              value={form.hackathon_id}
              onChange={e => setForm(f => ({ ...f, hackathon_id: e.target.value }))}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white outline-none focus:border-violet-500/50 transition-colors"
            >
              <option value="" className="bg-[#111127]">Select a hackathon</option>
              {hackathons.map(h => (
                <option key={h.id} value={h.id} className="bg-[#111127]">{h.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-white/40 uppercase mb-1.5 block">Skills Needed</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSkill()}
                placeholder="e.g. React, Python..."
                className="flex-1 rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-violet-500/50 transition-colors"
              />
              <button onClick={addSkill} className="rounded-xl bg-violet-600 px-4 text-white hover:bg-violet-500 transition-colors">
                <FiPlus />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.skills_needed.map((s, i) => (
                <span key={i} className="flex items-center gap-1 rounded-full bg-violet-500/20 border border-violet-500/30 px-2.5 py-0.5 text-xs text-violet-300">
                  {s}
                  <button onClick={() => setForm(f => ({ ...f, skills_needed: f.skills_needed.filter((_, j) => j !== i) }))} className="text-violet-400 hover:text-white">✕</button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-white/40 uppercase mb-1.5 block">Max Members: {form.max_members}</label>
            <input
              type="range"
              min={2}
              max={10}
              value={form.max_members}
              onChange={e => setForm(f => ({ ...f, max_members: parseInt(e.target.value) }))}
              className="w-full accent-violet-500"
            />
          </div>

          <button
            onClick={submit}
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 py-3.5 text-sm text-white font-general uppercase hover:opacity-90 transition-all disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Team'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Team Card
const TeamCard = ({ team, onJoin, onLeave, currentUser }) => {
  const isInTeam = currentUser?.team_id === team.id;
  const isFull = team.member_count >= team.max_members;
  const skills = typeof team.skills_needed === 'string' ? JSON.parse(team.skills_needed) : team.skills_needed;
  const synergy = team.synergy_score || 50;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#111127] to-[#0d0d1a] p-6 hover:border-violet-500/40 transition-all duration-300 hover:-translate-y-1">
      {/* Glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-600/5 to-cyan-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-zentry font-black text-xl text-white">{team.name}</h3>
            <div className="flex items-center gap-2 text-xs text-white/40 mt-0.5">
              <FiUsers size={10} />
              <span>{team.member_count}/{team.max_members} members</span>
              {!team.is_open && <span className="text-red-400">• Closed</span>}
              {isFull && <span className="text-orange-400">• Full</span>}
            </div>
          </div>
          {isInTeam && (
            <span className="rounded-full bg-green-500/20 border border-green-500/30 px-2 py-0.5 text-xs text-green-400">Joined</span>
          )}
        </div>

        {/* Description */}
        {team.description && (
          <p className="text-xs text-white/50 mb-4 line-clamp-2 font-circular-web">{team.description}</p>
        )}

        {/* Synergy */}
        <div className="mb-4">
          <SynergyMeter score={Math.round(synergy)} />
        </div>

        {/* Member avatars */}
        <div className="flex -space-x-2 mb-4">
          {Array.from({ length: team.member_count || 1 }).map((_, i) => (
            <div key={i} className="size-7 rounded-full border-2 border-[#111127] bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center text-white text-xs overflow-hidden">
              {i === 0 && team.leader_avatar ? (
                <img src={team.leader_avatar} alt="" className="size-full object-cover" />
              ) : (
                String.fromCharCode(65 + i)
              )}
            </div>
          ))}
          {isFull && (
            <div className="size-7 rounded-full border-2 border-[#111127] bg-white/10 flex items-center justify-center text-white/40 text-xs">
              Full
            </div>
          )}
        </div>

        {/* Skills needed */}
        {skills?.length > 0 && (
          <div className="mb-4">
            <div className="text-xs text-white/40 mb-1.5">Looking for</div>
            <div className="flex flex-wrap gap-1">
              {skills.slice(0, 4).map((s, i) => (
                <span key={i} className="rounded-full bg-cyan-500/20 border border-cyan-500/30 px-2 py-0.5 text-xs text-cyan-300">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Leader */}
        <div className="flex items-center justify-between text-xs text-white/40 mb-4">
          <span>Led by <span className="text-violet-400">{team.leader_name}</span></span>
        </div>

        {/* Actions */}
        {currentUser && (
          isInTeam ? (
            <button
              onClick={() => onLeave(team.id)}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-red-500/30 py-2.5 text-xs text-red-400 hover:bg-red-500/10 transition-all"
            >
              <FiLogOut size={12} /> Leave Team
            </button>
          ) : (
            <button
              onClick={() => !isFull && team.is_open && onJoin(team.id)}
              disabled={isFull || !team.is_open}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 py-2.5 text-xs text-white hover:from-violet-500 hover:to-violet-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiPlus size={12} /> {isFull ? 'Team Full' : !team.is_open ? 'Team Closed' : 'Join Team'}
            </button>
          )
        )}
      </div>
    </div>
  );
};

const TeamsPage = () => {
  const [teams, setTeams] = useState([]);
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const { user, refetchUser } = useAuth();
  const containerRef = useRef(null);

  useGSAP(() => {
    gsap.from('.team-card', {
      y: 40,
      opacity: 0,
      stagger: 0.06,
      duration: 0.6,
      ease: 'power2.out',
    });
  }, { scope: containerRef, dependencies: [teams] });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [teamsRes, hackRes] = await Promise.all([
        axios.get(`${API_BASE}/teams`),
        axios.get(`${API_BASE}/hackathons`),
      ]);
      setTeams(teamsRes.data);
      setHackathons(hackRes.data);
    } catch {
      // Demo data  
      setTeams([
        { id: 1, name: 'AlphaBuilders', description: 'Building AI-powered solutions for the hackathon', member_count: 3, max_members: 5, synergy_score: 78, is_open: true, leader_name: 'alexdev', skills_needed: ['Python', 'React', 'ML'] },
        { id: 2, name: 'Web3Warriors', description: 'Decentralizing everything, one block at a time', member_count: 4, max_members: 5, synergy_score: 85, is_open: true, leader_name: 'blockchainer', skills_needed: ['Solidity', 'React'] },
        { id: 3, name: 'HealthHackers', description: 'Innovating healthcare with modern tech stack', member_count: 2, max_members: 6, synergy_score: 62, is_open: true, leader_name: 'mlwizard', skills_needed: ['Python', 'Swift', 'React Native', 'ML'] },
        { id: 4, name: 'GreenTech Squad', description: 'Building sustainable tech for a better planet', member_count: 5, max_members: 5, synergy_score: 91, is_open: false, leader_name: 'rustlover', skills_needed: [] },
      ]);
      setHackathons([{ id: 1, title: 'HackAI 2024' }, { id: 2, title: 'Web3 Buildathon' }]);
    } finally {
      setLoading(false);
    }
  };

  const createTeam = async (form) => {
    const res = await axios.post(`${API_BASE}/teams`, form);
    toast.success('Team created!');
    fetchData();
    refetchUser?.();
  };

  const joinTeam = async (teamId) => {
    try {
      const res = await axios.post(`${API_BASE}/teams/${teamId}/join`);
      toast.success(`Joined team! Synergy: ${res.data.synergy_score}%`);
      fetchData();
      refetchUser?.();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to join');
    }
  };

  const leaveTeam = async (teamId) => {
    try {
      await axios.post(`${API_BASE}/teams/${teamId}/leave`);
      toast.success('Left team');
      fetchData();
      refetchUser?.();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to leave');
    }
  };

  const filtered = teams.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen w-screen pt-24 pb-20 bg-transparent">

      <div className="relative z-10 container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-4">
          <div>
            <span className="inline-block rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-general uppercase text-cyan-300 border border-cyan-500/30 mb-3">
              ⚡ Team Formation
            </span>
            <h1 className="font-zentry font-black text-5xl md:text-7xl text-white">
              Find Your <b>T</b>eam
            </h1>
            <p className="font-circular-web text-white/60 mt-2 max-w-lg">
              Teams with diverse skill sets have higher synergy scores. Join a team that complements your expertise.
            </p>
          </div>

          {user && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-600 px-6 py-3 text-sm text-white font-general uppercase hover:opacity-90 transition-all shadow-lg shadow-violet-500/30 flex-shrink-0"
            >
              <FiPlus /> Create Team
            </button>
          )}
        </div>

        {/* Synergy explanation */}
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-violet-900/30 to-cyan-900/30 p-6 mb-8 backdrop-blur-sm">
          <div className="flex items-start gap-4">
            <div className="flex size-10 items-center justify-center rounded-full bg-violet-600/30 flex-shrink-0 mt-0.5">
              <FiZap className="text-violet-400" />
            </div>
            <div>
              <h3 className="font-zentry font-bold text-white mb-1">How Synergy Works</h3>
              <p className="text-sm text-white/60 font-circular-web">
                Team synergy increases as members with <span className="text-violet-400">diverse skills</span> join. A team of all JavaScript developers has low synergy, but adding a Python ML engineer, a Go backend dev, and a mobile developer creates a high-synergy team. When you join or leave, the score recalculates in real time.
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-3 mb-8 max-w-md">
          <FiSearch className="text-white/40" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search teams..."
            className="w-full bg-transparent text-white text-sm outline-none placeholder:text-white/30"
          />
        </div>

        {/* Teams Grid */}
        <div ref={containerRef} className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-white/5 animate-pulse border border-white/5" />
            ))
          ) : filtered.length === 0 ? (
            <div className="col-span-4 text-center py-20 text-white/40">
              <FiUsers size={40} className="mx-auto mb-4 opacity-30" />
              <p>No teams found</p>
              {user && <button onClick={() => setShowCreate(true)} className="mt-4 text-violet-400 hover:text-violet-300 transition-colors">Create the first one →</button>}
            </div>
          ) : (
            filtered.map((team) => (
              <div key={team.id} className="team-card">
                <TeamCard
                  team={team}
                  onJoin={joinTeam}
                  onLeave={leaveTeam}
                  currentUser={user}
                />
              </div>
            ))
          )}
        </div>
      </div>

      {showCreate && (
        <CreateTeamModal
          hackathons={hackathons}
          onClose={() => setShowCreate(false)}
          onCreate={createTeam}
        />
      )}
    </div>
  );
};

export default TeamsPage;
