import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { FaGithub, FaStar } from 'react-icons/fa';
import { FiUser, FiZap, FiCode, FiUsers, FiSearch, FiEdit2, FiCheck, FiX, FiTrendingUp } from 'react-icons/fi';
import toast from 'react-hot-toast';
import CSSBackground from '../components/CSSBackground';

const SkillBadge = ({ skill, score }) => (
  <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-xs text-violet-300">
    {skill}
    {score && <span className="opacity-60">·{score}%</span>}
  </span>
);

const SynergyRing = ({ score }) => {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : score >= 40 ? '#f97316' : '#ef4444';

  return (
    <div className="relative flex size-32 items-center justify-center">
      <svg className="-rotate-90" width="128" height="128">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle
          cx="64" cy="64" r={radius} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.5s ease' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-zentry font-black text-2xl text-white">{score}</div>
        <div className="text-xs text-white/40">synergy</div>
      </div>
    </div>
  );
};

const GitHubAnalysisWidget = ({ userId, githubUsername, onAnalyzed }) => {
  const [input, setInput] = useState(githubUsername || '');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    if (userId) {
      axios.get(`${API_BASE}/github/analysis/${userId}`)
        .then(res => setAnalysis(res.data))
        .catch(() => {});
    }
  }, [userId]);

  const analyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/github/analyze`, { github_username: input });
      setAnalysis(res.data);
      onAnalyzed?.(res.data);
      toast.success('GitHub analyzed!');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Analysis failed. Check your internet/backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111127] p-6">
      <div className="flex items-center gap-2 mb-4">
        <FaGithub className="text-white text-lg" />
        <h3 className="font-zentry font-bold text-white">GitHub Analysis</h3>
      </div>

      <div className="flex gap-2 mb-5">
        <div className="flex-1 flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2.5">
          <FaGithub className="text-white/30 text-sm" />
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && analyze()}
            placeholder="github-username"
            className="w-full bg-transparent text-white text-xs outline-none placeholder:text-white/30"
          />
        </div>
        <button
          onClick={analyze}
          disabled={loading}
          className="rounded-xl bg-violet-600 px-4 text-xs text-white hover:bg-violet-500 transition-colors disabled:opacity-50"
        >
          {loading ? '...' : 'Analyze'}
        </button>
      </div>

      {analysis ? (
        <div className="space-y-4">
          {analysis.analysis_data?.avatar_url && (
            <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
              <img src={analysis.analysis_data.avatar_url} alt="" className="size-10 rounded-full" />
              <div>
                <div className="text-sm font-bold text-white">{analysis.analysis_data.name || analysis.github_username}</div>
                <div className="text-xs text-white/40">{analysis.repos_count} repos · {analysis.total_stars} ⭐</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Repos', value: analysis.repos_count, color: 'text-violet-400' },
              { label: 'Stars', value: analysis.total_stars, color: 'text-yellow-400' },
              { label: 'Score', value: `${analysis.contribution_score}%`, color: 'text-cyan-400' },
            ].map((s, i) => (
              <div key={i} className="rounded-xl bg-white/5 p-2 text-center">
                <div className={`text-lg font-black font-zentry ${s.color}`}>{s.value}</div>
                <div className="text-xs text-white/30">{s.label}</div>
              </div>
            ))}
          </div>

          <div>
            <div className="text-xs text-white/30 mb-2">Top Languages</div>
            <div className="flex flex-wrap gap-1">
              {analysis.top_languages?.slice(0, 6).map((l, i) => (
                <SkillBadge key={i} skill={l.language} score={analysis.skill_scores?.[l.language]} />
              ))}
            </div>
          </div>

          {analysis.frameworks?.length > 0 && (
            <div>
              <div className="text-xs text-white/30 mb-2">Frameworks</div>
              <div className="flex flex-wrap gap-1">
                {analysis.frameworks.map((f, i) => (
                  <span key={i} className="rounded-full bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs text-cyan-300">{f}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-6 text-white/30">
          <FaGithub size={32} className="mx-auto mb-2 opacity-20" />
          <p className="text-xs">Enter your GitHub username to see your skill analysis</p>
        </div>
      )}
    </div>
  );
};

const DashboardPage = () => {
  const { user, refetchUser } = useAuth();
  const [teams, setTeams] = useState([]);
  const [recommendedHacks, setRecommendedHacks] = useState([]);
  const [editingBio, setEditingBio] = useState(false);
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (user) {
      setBio(user.bio || '');
      fetchData();
    }
  }, [user]);

  if (!user) return <Navigate to="/login" />;

  const fetchData = async () => {
    try {
      const [teamsRes, hackRes] = await Promise.all([
        axios.get(`${API_BASE}/teams`),
        axios.get(`${API_BASE}/hackathons/recommend/${user.id}`),
      ]);
      setTeams(teamsRes.data.slice(0, 3));
      setRecommendedHacks(hackRes.data.slice(0, 3));
    } catch {
      setTeams([
        { id: 1, name: 'AlphaBuilders', member_count: 3, max_members: 5, synergy_score: 78, is_open: true },
      ]);
      setRecommendedHacks([
        { id: 1, title: 'HackAI 2024', prize: '$50K', themes: ['AI', 'ML'], deadline: '2024-12-31', match_score: 85 },
        { id: 2, title: 'Web3 Buildathon', prize: '$30K', themes: ['Web3'], deadline: '2024-12-20', match_score: 60 },
      ]);
    }
  };

  const saveBio = async () => {
    try {
      await axios.put(`${API_BASE}/users/profile`, { bio, skills: user.skills || [] });
      toast.success('Profile updated!');
      setEditingBio(false);
      refetchUser?.();
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const userSkills = typeof user.skills === 'string' ? JSON.parse(user.skills) : user.skills || [];
  const synergyScore = user.synergy_score || 50;

  return (
    <div className="min-h-screen w-screen bg-transparent pt-24 pb-20">
      <div className="fixed inset-0 pointer-events-none opacity-15">
        <CSSBackground />
      </div>

      <div className="relative z-10 container mx-auto px-4 max-w-7xl">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-900/50 to-cyan-900/30 p-8 mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 to-transparent" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-shrink-0">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.username} className="size-20 rounded-full border-2 border-violet-500/40" />
              ) : (
                <div className="flex size-20 items-center justify-center rounded-full border-2 border-violet-500/40 bg-gradient-to-br from-violet-600 to-cyan-600">
                  <FiUser size={32} className="text-white" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="text-xs font-general uppercase text-violet-400 mb-1">Welcome back</div>
              <h1 className="font-zentry font-black text-3xl md:text-5xl text-white mb-2">{user.username}</h1>
              {editingBio ? (
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    className="flex-1 rounded-xl bg-white/10 border border-white/20 px-3 py-2 text-sm text-white outline-none"
                    placeholder="Tell others about yourself..."
                  />
                  <button onClick={saveBio} className="rounded-xl bg-green-600 px-3 py-2 text-white hover:bg-green-500 transition-colors"><FiCheck /></button>
                  <button onClick={() => setEditingBio(false)} className="rounded-xl bg-white/10 px-3 py-2 text-white hover:bg-white/20 transition-colors"><FiX /></button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <p className="text-white/60 text-sm">{user.bio || 'Add a bio to tell others about yourself'}</p>
                  <button onClick={() => setEditingBio(true)} className="text-white/30 hover:text-white/60 transition-colors"><FiEdit2 size={12} /></button>
                </div>
              )}
            </div>
            <SynergyRing score={synergyScore} />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* GitHub Analysis */}
            <GitHubAnalysisWidget
              userId={user.id}
              githubUsername={user.github_username}
              onAnalyzed={refetchUser}
            />

            {/* Skills */}
            <div className="rounded-2xl border border-white/10 bg-[#111127] p-6">
              <h3 className="font-zentry font-bold text-white mb-4">Your Skills</h3>
              {userSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {userSkills.map((s, i) => <SkillBadge key={i} skill={s} />)}
                </div>
              ) : (
                <p className="text-white/40 text-sm">Analyze your GitHub to extract skills automatically</p>
              )}
            </div>
          </div>

          {/* Middle + Right Columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Synergy Score', value: `${synergyScore}%`, icon: FiZap, color: 'violet' },
                { label: 'Your Skills', value: userSkills.length, icon: FiCode, color: 'cyan' },
                { label: 'Team', value: user.team_id ? 'Active' : 'None', icon: FiUsers, color: 'pink' },
              ].map((stat, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-[#111127] p-4 text-center">
                  <stat.icon className={`mx-auto mb-2 text-${stat.color}-400`} size={20} />
                  <div className="font-zentry font-black text-2xl text-white">{stat.value}</div>
                  <div className="text-xs text-white/40">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Recommended Hackathons */}
            <div className="rounded-2xl border border-white/10 bg-[#111127] p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FiTrendingUp className="text-violet-400" />
                  <h3 className="font-zentry font-bold text-white">Recommended for You</h3>
                </div>
                <Link to="/hackathons" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">View all →</Link>
              </div>
              <div className="space-y-3">
                {recommendedHacks.map((h, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl bg-white/5 p-4 hover:bg-white/10 transition-colors">
                    <div>
                      <div className="font-bold text-white text-sm">{h.title}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        {h.themes?.slice(0, 2).map((t, j) => (
                          <span key={j} className="text-xs text-violet-400">{t}</span>
                        ))}
                        <span className="text-xs text-yellow-400">{h.prize}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      {h.match_score && (
                        <div className={`text-xs font-bold ${h.match_score >= 80 ? 'text-green-400' : h.match_score >= 60 ? 'text-yellow-400' : 'text-white/40'}`}>
                          {h.match_score}% match
                        </div>
                      )}
                      <div className="text-xs text-white/30">Deadline: {new Date(h.deadline).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Open Teams */}
            <div className="rounded-2xl border border-white/10 bg-[#111127] p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FiUsers className="text-cyan-400" />
                  <h3 className="font-zentry font-bold text-white">Open Teams</h3>
                </div>
                <Link to="/teams" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">Browse all →</Link>
              </div>
              <div className="space-y-3">
                {teams.map((t, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl bg-white/5 p-4">
                    <div>
                      <div className="font-bold text-white text-sm">{t.name}</div>
                      <div className="text-xs text-white/40">{t.member_count}/{t.max_members} members</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-xs font-bold ${t.synergy_score >= 80 ? 'text-green-400' : t.synergy_score >= 60 ? 'text-yellow-400' : 'text-white/40'}`}>
                        Synergy: {Math.round(t.synergy_score)}%
                      </div>
                      {t.is_open && (
                        <Link to="/teams" className="text-xs text-violet-400 hover:text-violet-300">Join →</Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
