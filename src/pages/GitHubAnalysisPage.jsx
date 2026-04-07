import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE } from '../context/AuthContext';
import { FaGithub, FaStar } from 'react-icons/fa';
import { FiZap, FiCode, FiTrendingUp, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import CSSBackground from '../components/CSSBackground';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const GitHubAnalysisPage = () => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [step, setStep] = useState(0);
  const { user } = useAuth();
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useGSAP(() => {
    gsap.from('.analysis-card', {
      y: 30,
      opacity: 0,
      stagger: 0.1,
      duration: 0.7,
      ease: 'power2.out',
    });
  }, { scope: containerRef, dependencies: [result] });

  const analyze = async () => {
    if (!username.trim()) return toast.error('Enter a GitHub username');
    if (!user) return toast.error('Please login first');
    setLoading(true);
    setStep(1);
    try {
      setTimeout(() => setStep(2), 800);
      const res = await axios.post(`${API_BASE}/github/analyze`, { github_username: username });
      setStep(3);
      setResult(res.data);
      toast.success('Analysis complete!');
    } catch (e) {
      setStep(0);
      toast.error(e.response?.data?.error || 'Analysis failed. Check username & backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { label: 'Fetching repositories', done: step > 1 },
    { label: 'Analyzing languages & frameworks', done: step > 2 },
    { label: 'Computing skill scores', done: step > 2 },
    { label: 'Building your profile', done: step > 2 },
  ];

  const colors = ['#7c3aed', '#06b6d4', '#ec4899', '#f59e0b', '#22c55e'];

  return (
    <div className="min-h-screen w-screen bg-transparent pt-28 pb-20 relative">
      <div className="fixed inset-0 pointer-events-none opacity-30">
        <CSSBackground />
      </div>
      <div className="fixed inset-0 bg-gradient-to-b from-[#0a0a1a]/60 to-[#0a0a1a] pointer-events-none" />

      <div className="relative z-10 container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-600 mx-auto mb-5 shadow-lg shadow-violet-500/30">
            <FaGithub className="text-white text-4xl" />
          </div>
          <h1 className="font-zentry font-black text-5xl md:text-7xl text-white mb-4">
            GitHub <b>A</b>nalysis
          </h1>
          <p className="font-circular-web text-white/60 max-w-xl mx-auto text-lg">
            Let our AI analyze your GitHub profile to discover your true technical skills and match you with perfect hackathons
          </p>
        </div>

        {/* Input Section */}
        <div className="rounded-2xl border border-white/10 bg-[#111127]/90 p-8 mb-8 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-5 py-4 focus-within:border-violet-500/50 transition-colors">
              <FaGithub className="text-white/40 text-xl flex-shrink-0" />
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && analyze()}
                placeholder="Enter GitHub username (e.g. torvalds)"
                className="w-full bg-transparent text-white outline-none placeholder:text-white/30 text-sm"
              />
            </div>
            <button
              onClick={analyze}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-8 py-4 text-white font-general text-sm uppercase hover:opacity-90 transition-all disabled:opacity-50 shadow-lg shadow-violet-500/30 flex-shrink-0"
            >
              <FiTrendingUp />
              {loading ? 'Analyzing...' : 'Analyze Skills'}
            </button>
          </div>

          {!user && (
            <p className="mt-4 text-xs text-yellow-400 flex items-center gap-1">
              ⚠️ <Link to="/login" className="underline">Login required</Link> to save your skill analysis
            </p>
          )}
        </div>

        {/* Loading Steps */}
        {loading && (
          <div className="rounded-2xl border border-white/10 bg-[#111127]/90 p-6 mb-8">
            <div className="space-y-3">
              {steps.map((s, i) => (
                <div key={i} className={`flex items-center gap-3 text-sm transition-all ${step > i ? 'text-white' : 'text-white/30'}`}>
                  <div className={`flex size-5 items-center justify-center rounded-full border transition-all ${step > i ? 'bg-green-500 border-green-500' : step === i + 1 ? 'border-violet-500 animate-pulse' : 'border-white/20'}`}>
                    {step > i && <FiCheck size={10} className="text-white" />}
                  </div>
                  {s.label}
                  {step === i + 1 && <span className="text-violet-400 animate-pulse">...</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div ref={containerRef} className="space-y-6">
            {/* Profile Header */}
            <div className="analysis-card rounded-2xl border border-white/10 bg-[#111127]/90 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-4">
                {result.analysis_data?.avatar_url && (
                  <img src={result.analysis_data.avatar_url} alt="" className="size-16 rounded-full border-2 border-violet-500/30" />
                )}
                <div className="flex-1">
                  <h2 className="font-zentry font-black text-2xl text-white">{result.analysis_data?.name || result.github_username}</h2>
                  <a href={`https://github.com/${result.github_username}`} target="_blank" rel="noopener noreferrer" className="text-violet-400 text-sm hover:text-violet-300 transition-colors flex items-center gap-1">
                    <FaGithub size={12} /> @{result.github_username}
                  </a>
                  {result.analysis_data?.bio && (
                    <p className="text-white/50 text-xs mt-1">{result.analysis_data.bio}</p>
                  )}
                </div>
                <div className="text-right">
                  <div className="font-zentry font-black text-3xl text-cyan-400">{result.contribution_score}%</div>
                  <div className="text-xs text-white/40">Contribution Score</div>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-4 mt-6">
                {[
                  { label: 'Public Repos', value: result.repos_count, color: 'text-violet-400' },
                  { label: 'Total Stars', value: result.total_stars, color: 'text-yellow-400' },
                  { label: 'Followers', value: result.analysis_data?.followers, color: 'text-pink-400' },
                ].map((s, i) => (
                  <div key={i} className="rounded-xl bg-white/5 p-4 text-center">
                    <div className={`font-zentry font-black text-2xl ${s.color}`}>{s.value}</div>
                    <div className="text-xs text-white/40">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Language Bar Chart */}
            <div className="analysis-card rounded-2xl border border-white/10 bg-[#111127]/90 p-6 backdrop-blur-xl">
              <h3 className="font-zentry font-bold text-white mb-4 flex items-center gap-2">
                <FiCode className="text-violet-400" /> Language Breakdown
              </h3>
              <div className="space-y-3">
                {result.top_languages?.slice(0, 8).map((lang, i) => {
                  const score = result.skill_scores?.[lang.language] || 0;
                  const total = result.top_languages.reduce((s, l) => s + l.count, 0);
                  const pct = Math.round((lang.count / total) * 100);
                  return (
                    <div key={i}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white font-medium">{lang.language}</span>
                        <div className="flex gap-3">
                          <span className="text-white/40">{lang.count} repos</span>
                          <span style={{ color: colors[i % colors.length] }} className="font-bold">{score}% proficiency</span>
                        </div>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{
                            width: `${pct}%`,
                            background: `linear-gradient(to right, ${colors[i % colors.length]}99, ${colors[i % colors.length]})`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Frameworks */}
            {result.frameworks?.length > 0 && (
              <div className="analysis-card rounded-2xl border border-white/10 bg-[#111127]/90 p-6 backdrop-blur-xl">
                <h3 className="font-zentry font-bold text-white mb-4 flex items-center gap-2">
                  <FiZap className="text-cyan-400" /> Detected Frameworks & Technologies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.frameworks.map((f, i) => (
                    <span
                      key={i}
                      className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="analysis-card rounded-2xl border border-violet-500/30 bg-gradient-to-r from-violet-900/40 to-cyan-900/30 p-8 text-center backdrop-blur-xl">
              <h3 className="font-zentry font-black text-2xl text-white mb-2">Skills extracted! 🎉</h3>
              <p className="text-white/60 mb-6 text-sm">
                Your profile is now optimized. Find hackathons and teams that match your expertise.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <button onClick={() => navigate('/hackathons')} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-600 px-6 py-3 text-sm text-white hover:opacity-90 transition-all">
                  <FiTrendingUp /> Find Hackathons
                </button>
                <button onClick={() => navigate('/teams')} className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm text-white hover:bg-white/10 transition-all">
                  Find Teams →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Features */}
        {!result && !loading && (
          <div className="grid sm:grid-cols-3 gap-4 mt-8">
            {[
              { icon: FaGithub, title: 'Repo Analysis', desc: 'We scan up to 100 of your public repositories', color: 'violet' },
              { icon: FiCode, title: 'Skill Extraction', desc: 'Languages, frameworks & tools are identified', color: 'cyan' },
              { icon: FiTrendingUp, title: 'Proficiency Scoring', desc: 'Each skill gets a 0-100 proficiency score', color: 'pink' },
            ].map((f, i) => (
              <div key={i} className={`rounded-2xl border border-${f.color}-500/20 bg-${f.color}-600/10 p-6 text-center`}>
                <f.icon className={`mx-auto mb-3 text-${f.color}-400 text-2xl`} />
                <h4 className="font-zentry font-bold text-white mb-1">{f.title}</h4>
                <p className="text-xs text-white/50">{f.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GitHubAnalysisPage;
