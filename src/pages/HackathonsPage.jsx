import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { FiSearch, FiFilter, FiCalendar, FiMapPin, FiUsers, FiAward, FiExternalLink, FiZap } from 'react-icons/fi';
import CSSBackground from '../components/CSSBackground';
// Spline removed
import toast from 'react-hot-toast';

const THEMES = ['AI', 'Blockchain', 'Web3', 'HealthTech', 'FinTech', 'EdTech', 'CleanTech', 'Gaming', 'Cybersecurity', 'IoT'];

const MatchBadge = ({ score }) => {
  if (!score) return null;
  const color = score >= 80 ? 'bg-green-500/20 text-green-300 border-green-500/30' :
                score >= 60 ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                score >= 40 ? 'bg-orange-500/20 text-orange-300 border-orange-500/30' :
                'bg-white/10 text-white/40 border-white/20';
  return (
    <span className={`rounded-full border px-2 py-0.5 text-xs ${color}`}>
      {score}% match
    </span>
  );
};

const HackathonCard = ({ hackathon, isRecommended }) => {
  const daysLeft = Math.ceil((new Date(hackathon.deadline) - new Date()) / (1000 * 60 * 60 * 24));
  const urgency = daysLeft <= 7 ? 'text-pink-400' : daysLeft <= 30 ? 'text-yellow-400' : 'text-green-400';

  let bgImage = '/images/hack_generic.png';
  if (hackathon.themes?.includes('AI') || hackathon.themes?.includes('Machine Learning')) bgImage = '/images/hack_ai.png';
  else if (hackathon.themes?.includes('Web3') || hackathon.themes?.includes('Blockchain')) bgImage = '/images/hack_web3.png';

  return (
    <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0d0d1a] hover:border-violet-500/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_0_40px_rgba(139,92,246,0.3)] flex flex-col h-full">
      {/* 3D Image Header */}
      <div className="relative h-48 w-full overflow-hidden">
        <img src={bgImage} alt={hackathon.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d1a] to-transparent opacity-90" />
        
        {hackathon.is_featured && (
          <div className="absolute top-4 right-4 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 px-4 py-1 flex items-center gap-1 shadow-lg shadow-yellow-500/30">
            <FiZap size={12} className="text-black" />
            <span className="text-xs font-black text-black uppercase tracking-wider">Featured</span>
          </div>
        )}
      </div>

      <div className="relative z-10 px-8 pb-8 pt-4 flex-1 flex flex-col">
        {/* Themes & Match Badge */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {hackathon.themes?.slice(0, 2).map((theme, i) => (
            <span key={i} className="rounded-full bg-violet-600/20 border border-violet-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wide text-violet-300">{theme}</span>
          ))}
          {isRecommended && <MatchBadge score={hackathon.match_score} />}
        </div>

        {/* Title & org */}
        <h3 className="font-zentry font-black text-2xl tracking-wide text-white mb-1 drop-shadow-sm">{hackathon.title}</h3>
        <p className="text-sm font-bold text-violet-400/80 mb-4 uppercase tracking-widest">{hackathon.organizer}</p>
        <p className="text-base text-white/70 line-clamp-2 mb-6 font-circular-web leading-relaxed flex-1">{hackathon.description}</p>

        {/* Key Data Box */}
        <div className="grid grid-cols-2 gap-4 bg-white/5 rounded-2xl p-5 mb-6 border border-white/5">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Prize Pool</span>
            <div className="flex items-center gap-1.5">
              <FiAward size={14} className="text-yellow-400 flex-shrink-0" />
              <span className="text-yellow-400 font-black text-lg">{hackathon.prize}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Location</span>
            <div className="flex items-center gap-1.5 text-white/90 font-bold text-sm">
              <FiMapPin size={14} className="text-cyan-400 flex-shrink-0" />
              <span className="truncate">{hackathon.location}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Hackers</span>
            <div className="flex items-center gap-1.5 text-white/90 font-bold text-sm">
              <FiUsers size={14} className="text-violet-400 flex-shrink-0" />
              <span>{hackathon.participants?.toLocaleString()}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Timeline</span>
            <div className={`flex items-center gap-1.5 font-bold text-sm ${urgency}`}>
              <FiCalendar size={14} className="flex-shrink-0" />
              <span>{daysLeft > 0 ? `${daysLeft}d left` : 'Ended'}</span>
            </div>
          </div>
        </div>

        {/* Skills required */}
        {hackathon.skills_required?.length > 0 && (
          <div className="mb-6">
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest block mb-2">Tech Stack</span>
            <div className="flex flex-wrap gap-1.5">
              {hackathon.skills_required.slice(0, 4).map((s, i) => (
                <span key={i} className="rounded-md bg-white/5 px-2 py-1 text-xs font-medium text-white/70 border border-white/10">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Action */}
        <a
          href={hackathon.url || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-600 py-3.5 text-sm font-bold uppercase tracking-widest text-white hover:opacity-90 transition-all shadow-[0_4px_20px_rgba(139,92,246,0.3)]"
        >
          <span>Register Now</span> <FiExternalLink size={14} />
        </a>
      </div>
    </div>
  );
};

const HackathonsPage = () => {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTheme, setActiveTheme] = useState('');
  const [recommended, setRecommended] = useState([]);
  const [showRecommended, setShowRecommended] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchHackathons();
    if (user) fetchRecommended();
  }, [search, activeTheme, user]);

  const fetchHackathons = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      const res = await axios.get(`${API_BASE}/hackathons`, { params });
      let data = res.data;
      if (activeTheme) data = data.filter(h => h.themes.includes(activeTheme));
      setHackathons(data);
    } catch {
      setHackathons([
        { id: 1, title: 'HackAI 2024', description: 'Build next-gen AI applications', organizer: 'Google DevRel', themes: ['AI', 'Machine Learning'], skills_required: ['Python', 'React', 'TensorFlow'], prize: '$50,000', participants: 1250, deadline: '2024-12-31', location: 'Online', is_featured: true, url: '#' },
        { id: 2, title: 'Web3 Buildathon', description: 'Decentralize the future', organizer: 'Ethereum Foundation', themes: ['Web3', 'Blockchain'], skills_required: ['Solidity', 'React'], prize: '$30,000', participants: 890, deadline: '2024-12-20', location: 'San Francisco', is_featured: true, url: '#' },
        { id: 3, title: 'FinTech Frontier', description: 'Revolutionize financial services', organizer: 'JPMorgan Chase', themes: ['FinTech', 'AI'], skills_required: ['Java', 'Python', 'React'], prize: '$40,000', participants: 780, deadline: '2025-02-10', location: 'New York', is_featured: true, url: '#' },
        { id: 4, title: 'GameJam 2025', description: 'Create innovative gaming experiences', organizer: 'Epic Games', themes: ['Gaming'], skills_required: ['Unity', 'C#'], prize: '$60,000', participants: 2100, deadline: '2025-03-15', location: 'Online', is_featured: true, url: '#' },
        { id: 5, title: 'HealthTech Sprint', description: 'Innovate healthcare solutions', organizer: 'WHO & Microsoft', themes: ['HealthTech', 'IoT'], skills_required: ['Python', 'React Native'], prize: '$25,000', participants: 650, deadline: '2025-01-15', location: 'Hybrid', is_featured: false, url: '#' },
        { id: 6, title: 'GreenCode Challenge', description: 'Build sustainable solutions', organizer: 'UN Environment', themes: ['CleanTech'], skills_required: ['Python', 'JavaScript'], prize: '$20,000', participants: 420, deadline: '2025-01-30', location: 'Online', is_featured: false, url: '#' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommended = async () => {
    try {
      const res = await axios.get(`${API_BASE}/hackathons/recommend/${user.id}`);
      setRecommended(res.data.slice(0, 3));
    } catch {}
  };

  const displayedHackathons = showRecommended && recommended.length > 0 ? recommended : hackathons;

  return (
    <div className="min-h-screen w-screen pt-24 pb-20 bg-transparent">

      <div className="relative z-10 container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block rounded-full bg-pink-500/20 px-3 py-1 text-xs font-general uppercase text-pink-300 border border-pink-500/30 mb-4">
            🏆 Discover Opportunities
          </span>
          <h1 className="font-zentry font-black text-5xl md:text-7xl text-white mb-4">
            All <b>H</b>ackathons
          </h1>
          <p className="font-circular-web text-white/60 max-w-xl mx-auto">
            Browse {hackathons.length} hackathons from around the world, filtered to match your skills
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6 max-w-4xl mx-auto">
          <div className="flex-1 flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-3">
            <FiSearch className="text-white/40 flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search hackathons..."
              className="w-full bg-transparent text-white text-sm outline-none placeholder:text-white/30"
            />
          </div>
          {user && recommended.length > 0 && (
            <button
              onClick={() => setShowRecommended(!showRecommended)}
              className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-general uppercase transition-all ${showRecommended ? 'bg-violet-600 text-white' : 'bg-white/5 border border-white/10 text-white/60 hover:bg-white/10'}`}
            >
              <FiZap /> For You
            </button>
          )}
        </div>

        {/* Theme filters */}
        <div className="flex flex-wrap gap-2 mb-8 max-w-4xl mx-auto">
          <button
            onClick={() => setActiveTheme('')}
            className={`rounded-full border px-3 py-1 text-xs transition-all ${!activeTheme ? 'bg-violet-600 border-violet-600 text-white' : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white'}`}
          >
            All Themes
          </button>
          {THEMES.map(theme => (
            <button
              key={theme}
              onClick={() => setActiveTheme(activeTheme === theme ? '' : theme)}
              className={`rounded-full border px-3 py-1 text-xs transition-all ${activeTheme === theme ? 'bg-violet-600 border-violet-600 text-white' : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white'}`}
            >
              {theme}
            </button>
          ))}
        </div>

        {/* Recommended banner */}
        {showRecommended && (
          <div className="rounded-2xl border border-violet-500/30 bg-violet-600/10 p-4 mb-6 flex items-center gap-3">
            <FiZap className="text-violet-400" />
            <span className="text-sm text-violet-300">Showing hackathons matched to your GitHub skills</span>
          </div>
        )}

        {/* Hackathons grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-white/5 animate-pulse border border-white/5" />
            ))
          ) : displayedHackathons.length === 0 ? (
            <div className="col-span-3 text-center py-20 text-white/40">
              <FiSearch size={40} className="mx-auto mb-4 opacity-30" />
              <p>No hackathons found</p>
            </div>
          ) : (
            displayedHackathons.map((h) => (
              <HackathonCard key={h.id} hackathon={h} isRecommended={showRecommended} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default HackathonsPage;
