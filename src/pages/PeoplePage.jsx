import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { FaGithub, FaStar, FaCode } from 'react-icons/fa';
import { FiUsers, FiZap, FiSearch, FiFilter, FiArrowRight, FiUser, FiGitBranch, FiExternalLink } from 'react-icons/fi';
import toast from 'react-hot-toast';
import CSSBackground from '../components/CSSBackground';
// Spline removed

// Skill badge component
const SkillBadge = ({ skill, score }) => {
  const colors = {
    JavaScript: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    Python: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    TypeScript: 'bg-blue-600/20 text-blue-400 border-blue-600/30',
    React: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    CSS: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    HTML: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    Java: 'bg-red-500/20 text-red-300 border-red-500/30',
    'C++': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    Go: 'bg-cyan-600/20 text-cyan-400 border-cyan-600/30',
    Rust: 'bg-orange-600/20 text-orange-400 border-orange-600/30',
  };
  const className = colors[skill] || 'bg-violet-500/20 text-violet-300 border-violet-500/30';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs ${className}`}>
      {skill}
      {score && <span className="opacity-60">·{score}%</span>}
    </span>
  );
};

// Synergy meter
const SynergyMeter = ({ score, size = 'md' }) => {
  const color = score >= 80 ? 'from-green-400 to-emerald-500' :
                score >= 60 ? 'from-yellow-400 to-amber-500' :
                score >= 40 ? 'from-orange-400 to-red-500' :
                'from-red-500 to-pink-600';

  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-1000`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`${textSize} text-white/60 w-8 text-right`}>{score}%</span>
    </div>
  );
};

// Developer card
const DevCard = ({ user, onJoinTeam, currentUser }) => {
  const [analysis, setAnalysis] = useState(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (user.github_username) {
      axios.get(`${API_BASE}/github/analysis/${user.id}`)
        .then(res => setAnalysis(res.data))
        .catch(() => {});
    }
  }, [user.id]);

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#111127] to-[#0d0d1a] p-6 hover:border-violet-500/40 transition-all duration-300 hover:-translate-y-1">
      {/* Glow effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-600/5 to-cyan-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <div className="relative flex-shrink-0">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.username}
                className="size-14 rounded-full border-2 border-violet-500/30 object-cover"
              />
            ) : (
              <div className="flex size-14 items-center justify-center rounded-full border-2 border-white/20 bg-gradient-to-br from-violet-600 to-cyan-600">
                <FiUser className="text-white text-2xl" />
              </div>
            )}
            {/* Online indicator */}
            <div className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full bg-green-500 border-2 border-[#111127]" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-zentry font-black text-lg text-white truncate">{user.username}</h3>
            {user.github_username && (
              <a
                href={`https://github.com/${user.github_username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-white/50 hover:text-violet-400 transition-colors"
              >
                <FaGithub size={10} />
                @{user.github_username}
              </a>
            )}
            <div className="flex items-center gap-2 mt-1">
              <SynergyMeter score={user.synergy_score || 50} size="sm" />
            </div>
          </div>
        </div>

        {/* Bio */}
        {user.bio && (
          <p className="text-xs text-white/50 line-clamp-2 mb-4 font-circular-web">{user.bio}</p>
        )}

        {/* Skills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {user.skills?.slice(0, 5).map((s, i) => (
            <SkillBadge key={i} skill={s} />
          ))}
          {user.skills?.length > 5 && (
            <span className="text-xs text-white/30">+{user.skills.length - 5} more</span>
          )}
        </div>

        {/* GitHub Stats */}
        {analysis && (
          <div className="grid grid-cols-3 gap-2 mb-4 rounded-xl bg-white/5 p-3">
            <div className="text-center">
              <div className="font-zentry font-black text-sm text-violet-400">{analysis.repos_count}</div>
              <div className="text-xs text-white/40">Repos</div>
            </div>
            <div className="text-center">
              <div className="font-zentry font-black text-sm text-cyan-400">{analysis.total_stars}</div>
              <div className="text-xs text-white/40">Stars</div>
            </div>
            <div className="text-center">
              <div className="font-zentry font-black text-sm text-pink-400">{analysis.contribution_score}%</div>
              <div className="text-xs text-white/40">Score</div>
            </div>
          </div>
        )}

        {/* Top Languages bar */}
        {analysis?.top_languages?.length > 0 && (
          <div className="mb-4">
            <div className="text-xs text-white/40 mb-1.5">Top Languages</div>
            <div className="flex h-2 rounded-full overflow-hidden gap-px">
              {analysis.top_languages.slice(0, 5).map((lang, i) => {
                const colors = ['bg-violet-500', 'bg-cyan-500', 'bg-pink-500', 'bg-amber-500', 'bg-green-500'];
                const total = analysis.top_languages.reduce((s, l) => s + l.count, 0);
                const pct = (lang.count / total) * 100;
                return (
                  <div
                    key={i}
                    className={`${colors[i]} transition-all`}
                    style={{ width: `${pct}%` }}
                    title={`${lang.language}: ${lang.count} repos`}
                  />
                );
              })}
            </div>
            <div className="flex flex-wrap gap-1 mt-1.5">
              {analysis.top_languages.slice(0, 3).map((lang, i) => {
                const colors = ['text-violet-400', 'text-cyan-400', 'text-pink-400'];
                return (
                  <span key={i} className={`text-xs ${colors[i]}`}>{lang.language}</span>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          {user.github_username && (
            <a
              href={`https://github.com/${user.github_username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/70 hover:text-white hover:bg-white/20 transition-all"
            >
              <FaGithub size={12} /> GitHub
            </a>
          )}
          {currentUser && currentUser.id !== user.id && (
            <button
              onClick={() => onJoinTeam && onJoinTeam(user)}
              className="flex-1 flex items-center justify-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-violet-700 py-1.5 text-xs text-white hover:from-violet-500 hover:to-violet-600 transition-all"
            >
              <FiUsers size={12} /> Connect
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// GitHub Analysis Panel
const GitHubAnalysisPanel = ({ onClose, onAnalysisComplete }) => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const { user } = useAuth();

  const analyze = async () => {
    if (!username.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/github/analyze`, { github_username: username });
      setResult(res.data);
      onAnalysisComplete && onAnalysisComplete(res.data);
      toast.success('GitHub analyzed successfully!');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#111127] p-8 shadow-2xl">
        <h3 className="font-zentry font-black text-2xl text-white mb-2">GitHub Analysis</h3>
        <p className="text-white/50 text-sm mb-6">Enter a GitHub username to analyze skills from repositories</p>

        <div className="flex gap-2 mb-6">
          <div className="flex-1 flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-3">
            <FaGithub className="text-white/40" />
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && analyze()}
              placeholder="github-username"
              className="flex-1 bg-transparent text-white text-sm outline-none placeholder:text-white/30"
            />
          </div>
          <button
            onClick={analyze}
            disabled={loading}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-5 py-3 text-sm text-white font-general uppercase disabled:opacity-50 hover:opacity-90 transition-all"
          >
            {loading ? '...' : 'Analyze'}
          </button>
        </div>

        {result && (
          <div className="space-y-4">
            {/* User Header */}
            <div className="flex items-center gap-3 rounded-xl bg-white/5 p-4">
              <img src={result.analysis_data.avatar_url} alt="" className="size-12 rounded-full" />
              <div>
                <div className="font-zentry font-bold text-white">{result.analysis_data.name || result.github_username}</div>
                <div className="text-xs text-white/50">@{result.github_username}</div>
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Repos', value: result.repos_count, color: 'text-violet-400' },
                { label: 'Stars', value: result.total_stars, color: 'text-cyan-400' },
                { label: 'Score', value: `${result.contribution_score}%`, color: 'text-pink-400' },
              ].map((s, i) => (
                <div key={i} className="rounded-xl bg-white/5 p-3 text-center">
                  <div className={`font-zentry font-black text-xl ${s.color}`}>{s.value}</div>
                  <div className="text-xs text-white/40">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Languages */}
            <div>
              <div className="text-xs text-white/40 mb-2 uppercase">Top Languages</div>
              <div className="flex flex-wrap gap-1.5">
                {result.top_languages.slice(0, 8).map((l, i) => (
                  <SkillBadge key={i} skill={l.language} score={result.skill_scores[l.language]} />
                ))}
              </div>
            </div>

            {/* Frameworks */}
            {result.frameworks?.length > 0 && (
              <div>
                <div className="text-xs text-white/40 mb-2 uppercase">Detected Frameworks</div>
                <div className="flex flex-wrap gap-1.5">
                  {result.frameworks.map((f, i) => (
                    <span key={i} className="rounded-full bg-cyan-500/20 border border-cyan-500/30 px-2.5 py-0.5 text-xs text-cyan-300">{f}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white text-xl transition-colors">✕</button>
      </div>
    </div>
  );
};

const PeoplePage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [showAnalysis, setShowAnalysis] = useState(false);
  const { user: currentUser } = useAuth();
  const containerRef = useRef(null);

  useGSAP(() => {
    gsap.from('.people-card', {
      y: 40,
      opacity: 0,
      stagger: 0.05,
      duration: 0.6,
      ease: 'power2.out',
    });
  }, { scope: containerRef, dependencies: [users] });

  useEffect(() => {
    fetchUsers();
  }, [search, filterSkill]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterSkill) params.skills = filterSkill;
      const res = await axios.get(`${API_BASE}/users`, { params });
      setUsers(res.data);
    } catch {
      // Demo data if backend offline
      setUsers([
        { id: 1, username: 'alexdev', github_username: 'alexdev', avatar_url: null, bio: 'Full-stack developer passionate about React and Node.js', skills: ['JavaScript', 'React', 'Node.js', 'TypeScript'], synergy_score: 78, team_id: null },
        { id: 2, username: 'mlwizard', github_username: 'mlwizard', avatar_url: null, bio: 'ML engineer specializing in NLP and computer vision', skills: ['Python', 'TensorFlow', 'PyTorch', 'Rust'], synergy_score: 85, team_id: 1 },
        { id: 3, username: 'blockchainer', github_username: null, avatar_url: null, bio: 'Web3 developer building DeFi protocols', skills: ['Solidity', 'React', 'Go', 'Rust'], synergy_score: 72, team_id: 1 },
        { id: 4, username: 'designcoder', github_username: 'designcoder', avatar_url: null, bio: 'UI/UX engineer who loves animation and design systems', skills: ['CSS', 'JavaScript', 'Figma', 'React'], synergy_score: 65, team_id: null },
        { id: 5, username: 'rustlover', github_username: 'rustlover', avatar_url: null, bio: 'Systems programmer, Rust and C++ enthusiast', skills: ['Rust', 'C++', 'Go', 'Python'], synergy_score: 90, team_id: null },
        { id: 6, username: 'mobileguru', github_username: 'mobileguru', avatar_url: null, bio: 'React Native & Flutter developer', skills: ['React Native', 'Flutter', 'Swift', 'Kotlin'], synergy_score: 68, team_id: 2 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const allSkills = ['JavaScript', 'Python', 'React', 'TypeScript', 'Go', 'Rust', 'Solidity', 'Java', 'C++', 'Swift'];

  return (
    <div className="min-h-screen w-screen pt-24 pb-20 bg-transparent">

      <div className="relative z-10 container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block rounded-full bg-violet-500/20 px-3 py-1 text-xs font-general uppercase text-violet-300 border border-violet-500/30 mb-4">
            👥 Developer Community
          </span>
          <h1 className="font-zentry font-black text-5xl md:text-7xl text-white mb-4">
            Meet the <b>D</b>evs
          </h1>
          <p className="font-circular-web text-white/60 max-w-xl mx-auto">
            Connect with talented developers, explore their GitHub skills, and form the perfect hackathon team
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 max-w-3xl mx-auto">
          <div className="flex-1 flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-3">
            <FiSearch className="text-white/40 flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search developers..."
              className="w-full bg-transparent text-white text-sm outline-none placeholder:text-white/30"
            />
          </div>

          <button
            onClick={() => setShowAnalysis(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-5 py-3 text-sm text-white font-general uppercase hover:opacity-90 transition-all"
          >
            <FaGithub size={16} /> Analyze GitHub
          </button>
        </div>

        {/* Skill filters */}
        <div className="flex flex-wrap gap-2 mb-8 max-w-3xl mx-auto">
          <button
            onClick={() => setFilterSkill('')}
            className={`rounded-full border px-3 py-1 text-xs transition-all ${!filterSkill ? 'bg-violet-600 border-violet-600 text-white' : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white'}`}
          >
            All
          </button>
          {allSkills.map(skill => (
            <button
              key={skill}
              onClick={() => setFilterSkill(filterSkill === skill ? '' : skill)}
              className={`rounded-full border px-3 py-1 text-xs transition-all ${filterSkill === skill ? 'bg-violet-600 border-violet-600 text-white' : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white'}`}
            >
              {skill}
            </button>
          ))}
        </div>

        {/* Users Grid */}
        <div ref={containerRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-white/5 animate-pulse border border-white/5" />
            ))
          ) : users.length === 0 ? (
            <div className="col-span-3 text-center py-20 text-white/40">
              <FiUsers size={40} className="mx-auto mb-4 opacity-30" />
              <p>No developers found</p>
            </div>
          ) : (
            users.map((u) => (
              <div key={u.id} className="people-card">
                <DevCard
                  user={u}
                  currentUser={currentUser}
                  onJoinTeam={(user) => toast.success(`Invite sent to ${user.username}!`)}
                />
              </div>
            ))
          )}
        </div>
      </div>

      {showAnalysis && (
        <GitHubAnalysisPanel
          onClose={() => setShowAnalysis(false)}
          onAnalysisComplete={() => fetchUsers()}
        />
      )}
    </div>
  );
};

export default PeoplePage;
