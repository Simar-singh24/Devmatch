import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { TiLocationArrow } from 'react-icons/ti';
import { useWindowScroll } from 'react-use';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiLogOut, FiZap, FiMenu, FiX, FiGitBranch, FiBarChart2 } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa';

const navItems = [
  { name: 'Hackathons', href: '/hackathons' },
  { name: 'People', href: '/people' },
  { name: 'Teams', href: '/teams' },
];

const HackNavBar = () => {
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isIndicatorActive, setIsIndicatorActive] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const audioElementRef = useRef(null);
  const navContainerRef = useRef(null);
  const { y: currentScrollY } = useWindowScroll();
  const [isNavVisible, setIsNavVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const toggleAudio = () => {
    setIsAudioPlaying(p => !p);
    setIsIndicatorActive(p => !p);
  };

  useEffect(() => {
    isAudioPlaying ? audioElementRef.current?.play() : audioElementRef.current?.pause();
  }, [isAudioPlaying]);

  useEffect(() => {
    if (currentScrollY === 0) {
      setIsNavVisible(true);
      navContainerRef.current?.classList.remove('floating-nav');
    } else if (currentScrollY > lastScrollY) {
      setIsNavVisible(false);
      navContainerRef.current?.classList.add('floating-nav');
    } else {
      setIsNavVisible(true);
      navContainerRef.current?.classList.add('floating-nav');
    }
    setLastScrollY(currentScrollY);
  }, [currentScrollY]);

  useEffect(() => {
    if (navContainerRef.current) {
      gsap.to(navContainerRef.current, { y: isNavVisible ? 0 : -100, opacity: isNavVisible ? 1 : 0, duration: 0.2 });
    }
  }, [isNavVisible]);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); setShowUserMenu(false); }, [location]);

  return (
    <>
      <div
        ref={navContainerRef}
        className="fixed inset-x-0 top-4 z-50 h-16 border-none transition-all duration-700 sm:inset-x-6"
      >
        <header className="absolute top-1/2 w-full -translate-y-1/2">
          <nav className="flex size-full items-center justify-between px-4 sm:px-6">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-500/30 group-hover:shadow-violet-500/50 transition-shadow">
                <FiZap className="text-white text-lg" />
              </div>
              <span className="font-zentry font-black text-xl text-white hidden sm:block">
                Hack<b>F</b>inder
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={clsx(
                    'nav-hover-btn relative px-4 py-2 text-xs font-general uppercase transition-all',
                    location.pathname === item.href ? 'text-white' : 'text-white/60 hover:text-white'
                  )}
                >
                  {item.name}
                  {location.pathname === item.href && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-violet-400" />
                  )}
                </Link>
              ))}
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Audio indicator - hidden on mobile */}
              <button
                onClick={toggleAudio}
                className="hidden sm:flex items-center space-x-0.5 opacity-50 hover:opacity-100 transition-opacity"
              >
                <audio ref={audioElementRef} className="hidden" src="/audio/loop.mp3" loop />
                {[1, 2, 3, 4].map((bar) => (
                  <div key={bar} className={clsx('indicator-line', { active: isIndicatorActive })} style={{ animationDelay: `${bar * 0.1}s` }} />
                ))}
              </button>

              {/* User/Auth section */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(v => !v)}
                    className="flex items-center gap-2 rounded-full bg-white/10 px-2.5 py-1.5 border border-white/20 hover:bg-white/20 transition-all"
                  >
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt={user.username} className="size-6 rounded-full" />
                    ) : (
                      <div className="size-6 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
                        {user.username[0].toUpperCase()}
                      </div>
                    )}
                    <span className="text-white text-xs font-general hidden sm:block max-w-[80px] truncate">{user.username}</span>
                  </button>
                  {showUserMenu && (
                    <div className="absolute right-0 top-12 w-52 rounded-2xl bg-black/95 border border-white/10 py-2 shadow-2xl backdrop-blur-xl z-50">
                      <div className="px-4 py-2 border-b border-white/5 mb-1">
                        <div className="text-white text-xs font-bold truncate">{user.username}</div>
                        <div className="text-white/40 text-xs truncate">{user.email}</div>
                      </div>
                      <Link to="/dashboard" className="flex items-center gap-2.5 px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/10 text-xs transition-colors">
                        <FiBarChart2 size={13} /> Dashboard
                      </Link>
                      <Link to="/github-analysis" className="flex items-center gap-2.5 px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/10 text-xs transition-colors">
                        <FaGithub size={13} /> GitHub Analysis
                      </Link>
                      <div className="border-t border-white/5 mt-1 pt-1">
                        <button
                          onClick={() => { logout(); navigate('/'); }}
                          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs transition-colors"
                        >
                          <FiLogOut size={13} /> Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex gap-2">
                  <Link to="/login" className="rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-xs font-general text-blue-50 uppercase hover:bg-white/20 transition-all">
                    Login
                  </Link>
                  <Link to="/signup" className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-1.5 text-xs font-general text-white uppercase hover:opacity-90 transition-all shadow-lg shadow-violet-500/25">
                    Sign Up
                  </Link>
                </div>
              )}

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(v => !v)}
                className="md:hidden flex items-center justify-center size-9 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all"
              >
                {mobileOpen ? <FiX size={16} /> : <FiMenu size={16} />}
              </button>
            </div>
          </nav>
        </header>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute top-0 right-0 h-full w-72 bg-[#0a0a1a] border-l border-white/10 shadow-2xl flex flex-col pt-20">
            <div className="flex flex-col gap-1 px-4 pb-6">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={clsx(
                    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-general uppercase transition-all',
                    location.pathname === item.href
                      ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <div className="border-t border-white/10 px-4 py-6 mt-auto">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 mb-4">
                    <div className="size-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold text-xs">
                      {user.username[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-white text-sm font-bold">{user.username}</div>
                      <div className="text-white/40 text-xs">{user.email}</div>
                    </div>
                  </div>
                  <Link to="/dashboard" className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/10 text-sm transition-colors">
                    <FiBarChart2 size={14} /> Dashboard
                  </Link>
                  <Link to="/github-analysis" className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/10 text-sm transition-colors">
                    <FaGithub size={14} /> GitHub Analysis
                  </Link>
                  <button
                    onClick={() => { logout(); navigate('/'); setMobileOpen(false); }}
                    className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-red-400 hover:bg-red-500/10 text-sm transition-colors"
                  >
                    <FiLogOut size={14} /> Sign out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link to="/login" className="w-full text-center rounded-xl border border-white/20 py-3 text-sm font-general text-white uppercase hover:bg-white/10 transition-all">
                    Login
                  </Link>
                  <Link to="/signup" className="w-full text-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 py-3 text-sm font-general text-white uppercase hover:opacity-90 transition-all">
                    Sign Up Free
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HackNavBar;
