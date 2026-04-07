import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiLock, FiZap, FiEye, FiEyeOff } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa';
import toast from 'react-hot-toast';
import CSSBackground from '../components/CSSBackground';
// Spline removed

const AuthPage = ({ mode = 'login' }) => {
  const [form, setForm] = useState({ username: '', email: '', password: '', github_username: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const isLogin = mode === 'login';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        await register(form.username, form.email, form.password, form.github_username);
      }
      toast.success(isLogin ? 'Welcome back!' : 'Account created!');
      navigate('/dashboard');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  return (
    <div className="min-h-screen w-screen flex items-center justify-center p-4 relative overflow-hidden bg-transparent">

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-900/40 to-cyan-900/20" />

      {/* Form Card */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-8">
          <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-500/30">
            <FiZap className="text-white text-xl" />
          </div>
          <span className="font-zentry font-black text-3xl text-white">
            Hack<b>F</b>inder
          </span>
        </Link>

        <div className="rounded-2xl border border-white/10 bg-[#111127]/90 p-8 backdrop-blur-xl shadow-2xl">
          <h2 className="font-zentry font-black text-2xl text-white mb-1">
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="text-sm text-white/50 mb-8">
            {isLogin ? 'Sign in to find your perfect hackathon' : 'Join thousands of developers on HackFinder'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs text-white/40 uppercase">Username</label>
                <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus-within:border-violet-500/50 transition-colors">
                  <FiUser className="text-white/30 flex-shrink-0" size={16} />
                  <input
                    type="text"
                    value={form.username}
                    onChange={set('username')}
                    placeholder="your username"
                    required={!isLogin}
                    className="w-full bg-transparent text-white text-sm outline-none placeholder:text-white/30"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs text-white/40 uppercase">Email</label>
              <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus-within:border-violet-500/50 transition-colors">
                <FiMail className="text-white/30 flex-shrink-0" size={16} />
                <input
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@example.com"
                  required
                  className="w-full bg-transparent text-white text-sm outline-none placeholder:text-white/30"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-white/40 uppercase">Password</label>
              <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus-within:border-violet-500/50 transition-colors">
                <FiLock className="text-white/30 flex-shrink-0" size={16} />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="••••••••"
                  required
                  className="w-full bg-transparent text-white text-sm outline-none placeholder:text-white/30"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs text-white/40 uppercase">GitHub Username (optional)</label>
                <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus-within:border-violet-500/50 transition-colors">
                  <FaGithub className="text-white/30 flex-shrink-0" size={16} />
                  <input
                    type="text"
                    value={form.github_username}
                    onChange={set('github_username')}
                    placeholder="github-username"
                    className="w-full bg-transparent text-white text-sm outline-none placeholder:text-white/30"
                  />
                </div>
                <p className="text-xs text-white/30">We'll analyze your repos to build your skill profile</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 py-3.5 text-sm text-white font-general uppercase hover:opacity-90 transition-all disabled:opacity-50 shadow-lg shadow-violet-500/30 mt-2"
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-white/30">OR</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Demo note */}
          <div className="rounded-xl bg-violet-600/10 border border-violet-500/20 p-4 text-center">
            <p className="text-xs text-violet-300">
              {isLogin ? (
                <>Don't have an account? <Link to="/signup" className="underline hover:text-violet-200">Sign up free</Link></>
              ) : (
                <>Already have an account? <Link to="/login" className="underline hover:text-violet-200">Sign in</Link></>
              )}
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-white/20 mt-6">
          By {isLogin ? 'signing in' : 'creating an account'}, you agree to HackFinder's terms of service.
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
