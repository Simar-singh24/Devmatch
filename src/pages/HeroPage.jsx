import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/all';
import { TiLocationArrow } from 'react-icons/ti';
import { FiCode, FiUsers, FiZap, FiSearch, FiArrowRight } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa';
import Button from '../components/Button';
import VideoPreview from '../components/VideoPreview';
// Spline globalized
import CSSBackground from '../components/CSSBackground';
import AnimatedTitle from '../components/AnimatedTitle';
import { BentoTilt, BentoCard } from '../components/Features';
import axios from 'axios';
import { API_BASE } from '../context/AuthContext';

gsap.registerPlugin(ScrollTrigger);

// Stats counter component
const StatCard = ({ value, label, icon: Icon, color }) => {
  const numRef = useRef(null);
  useEffect(() => {
    gsap.from(numRef.current, {
      textContent: 0,
      duration: 2,
      ease: 'power2.out',
      snap: { textContent: 1 },
      scrollTrigger: { trigger: numRef.current, start: 'top 80%' },
    });
  }, []);
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm hover:bg-white/10 transition-all">
      <div className={`flex size-12 items-center justify-center rounded-full ${color}`}>
        <Icon className="text-white text-xl" />
      </div>
      <span ref={numRef} className="font-zentry text-5xl font-black text-white">{value}</span>
      <span className="font-general text-sm uppercase text-blue-50 opacity-70">{label}</span>
    </div>
  );
};

const HackCard = ({ hackathon }) => {
  let bgImage = '/images/hack_generic.png';
  if (hackathon.themes?.includes('AI') || hackathon.themes?.includes('Machine Learning')) bgImage = '/images/hack_ai.png';
  else if (hackathon.themes?.includes('Web3') || hackathon.themes?.includes('Blockchain')) bgImage = '/images/hack_web3.png';

  return (
    <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0d0d1a] shadow-2xl hover:shadow-[0_0_40px_rgba(139,92,246,0.3)] transition-all duration-500 hover:-translate-y-2 flex flex-col h-full">
      {/* 3D Image Header */}
      <div className="relative h-48 w-full overflow-hidden">
        <img src={bgImage} alt={hackathon.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d1a] to-transparent opacity-90" />
        
        {/* Badges overlaid on image */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {hackathon.themes?.slice(0, 2).map((theme, i) => (
            <span key={i} className="rounded-full bg-black/50 backdrop-blur-md px-3 py-1 text-xs font-bold tracking-wide text-violet-300 border border-violet-500/30 uppercase">{theme}</span>
          ))}
        </div>
        {hackathon.is_featured && (
          <div className="absolute top-4 right-4 rounded-full bg-yellow-500/80 backdrop-blur-md px-3 py-1 text-xs font-black text-black uppercase shadow-lg shadow-yellow-500/20">
            Featured
          </div>
        )}
      </div>

      <div className="relative z-10 p-6 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">{hackathon.location}</span>
        </div>
        <h3 className="font-zentry font-black text-2xl tracking-wide text-white mb-3 drop-shadow-md">{hackathon.title}</h3>
        <p className="text-base text-white/70 line-clamp-2 mb-6 font-circular-web leading-relaxed flex-1">{hackathon.description}</p>
        
        <div className="bg-white/5 rounded-2xl p-4 mb-4 border border-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/40 text-xs uppercase tracking-wider">Prize Pool</span>
            <span className="text-yellow-400 font-black text-lg">{hackathon.prize}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/40 text-xs uppercase tracking-wider">Participants</span>
            <div className="flex items-center gap-1.5 text-white/90 text-sm font-bold">
              <FiUsers size={14} className="text-cyan-400" />
              <span>{hackathon.participants?.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between">
          <span className="text-xs font-bold tracking-wider text-white/50 uppercase">Ends {new Date(hackathon.deadline).toLocaleDateString()}</span>
          <Link to="/hackathons" className="flex items-center gap-2 rounded-full bg-violet-600/20 px-4 py-2 text-violet-300 hover:bg-violet-600 hover:text-white transition-all font-bold text-sm uppercase">
            View <FiArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

const HeroPage = () => {
  const [currentIndex, setCurrentIndex] = useState(1);
  const [hasClicked, setHasClicked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadedVideos, setLoadedVideos] = useState(0);
  const [stats, setStats] = useState({ users: 1247, teams: 342, hackathons: 89 });
  const [featuredHackathons, setFeaturedHackathons] = useState([]);
  const totalVideos = 4;
  const nextVdRef = useRef(null);
  const heroTextRef = useRef(null);

  const handleVideoLoad = () => setLoadedVideos((prev) => prev + 1);

  // Dismiss loading after videos load OR after 2.5s timeout
  useEffect(() => {
    if (loadedVideos >= totalVideos - 1) setLoading(false);
  }, [loadedVideos]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, hackRes] = await Promise.all([
          axios.get(`${API_BASE}/stats`),
          axios.get(`${API_BASE}/hackathons?featured=true`),
        ]);
        setStats(statsRes.data);
        setFeaturedHackathons(hackRes.data.slice(0, 3));
      } catch (e) {
        // Use fallback data if backend not running
        setStats({ users: 1247, teams: 342, hackathons: 89 });
        setFeaturedHackathons([
          { id: 1, title: 'HackAI 2024', description: 'Build the next generation AI apps', themes: ['AI', 'ML'], prize: '$50,000', participants: 1250, deadline: '2024-12-31', location: 'Online', is_featured: true },
          { id: 2, title: 'Web3 Buildathon', description: 'Decentralize the future', themes: ['Web3', 'Blockchain'], prize: '$30,000', participants: 890, deadline: '2024-12-20', location: 'SF', is_featured: true },
          { id: 3, title: 'FinTech Frontier', description: 'Revolutionize finance', themes: ['FinTech', 'AI'], prize: '$40,000', participants: 780, deadline: '2025-02-10', location: 'NYC', is_featured: true },
        ]);
      }
    };
    fetchData();
  }, []);

  const handleMiniVdClick = () => {
    setHasClicked(true);
    setCurrentIndex((prevIndex) => (prevIndex % totalVideos) + 1);
  };

  useGSAP(
    () => {
      if (hasClicked) {
        gsap.set('#next-video', { visibility: 'visible' });
        gsap.to('#next-video', {
          transformOrigin: 'center center',
          scale: 1,
          width: '100%',
          height: '100%',
          duration: 1,
          ease: 'power1.inOut',
          onStart: () => nextVdRef.current.play(),
        });
        gsap.from('#current-video', {
          transformOrigin: 'center center',
          scale: 0,
          duration: 1.5,
          ease: 'power1.inOut',
        });
      }
    },
    { dependencies: [currentIndex], revertOnUpdate: true }
  );

  useGSAP(() => {
    gsap.set('#video-frame', {
      clipPath: 'polygon(14% 0, 72% 0, 88% 90%, 0 95%)',
      borderRadius: '0% 0% 40% 10%',
    });
    gsap.from('#video-frame', {
      clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
      borderRadius: '0% 0% 0% 0%',
      ease: 'power1.inOut',
      scrollTrigger: {
        trigger: '#video-frame',
        start: 'center center',
        end: 'bottom center',
        scrub: true,
      },
    });

    // Animate hero text - translate only, content always visible
    gsap.from('.hero-text-line', {
      y: 40,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.2,
    });
  });

  const getVideoSrc = (index) => `videos/hero-${index}.mp4`;

  return (
    <div className="min-h-screen w-screen overflow-x-hidden bg-transparent">
      {/* HERO SECTION */}
      <div className="relative h-dvh w-screen overflow-hidden">
        {loading && (
          <div className="flex-center absolute z-[100] h-dvh w-screen overflow-hidden bg-transparent">
            <div className="three-body">
              <div className="three-body__dot"></div>
              <div className="three-body__dot"></div>
              <div className="three-body__dot"></div>
            </div>
          </div>
        )}

        {/* Global 3D background is behind this */}

        {/* Gradient overlays */}
        <div className="absolute inset-0 z-[1] bg-gradient-to-b from-transparent via-[#0a0a1a]/20 to-[#0a0a1a]/80" />
        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-violet-900/20 to-transparent" />

        {/* Video Frame */}
        <div
          id="video-frame"
          className="relative z-10 h-dvh w-screen overflow-hidden rounded-lg bg-blue-75"
        >
          <div>
            <div className="mask-clip-path absolute-center absolute z-50 size-64 cursor-pointer overflow-hidden rounded-lg">
              <VideoPreview>
                <div
                  onClick={handleMiniVdClick}
                  className="origin-center scale-50 opacity-0 transition-all duration-500 ease-in hover:scale-100 hover:opacity-100"
                >
                  <video
                    ref={nextVdRef}
                    src={getVideoSrc((currentIndex % totalVideos) + 1)}
                    loop
                    muted
                    id="current-video"
                    className="size-64 origin-center scale-150 object-cover object-center"
                    onLoadedData={handleVideoLoad}
                  />
                </div>
              </VideoPreview>
            </div>

            <video
              ref={nextVdRef}
              src={getVideoSrc(currentIndex)}
              loop
              muted
              id="next-video"
              className="absolute-center invisible absolute z-20 size-64 object-cover object-center"
              onLoadedData={handleVideoLoad}
            />
            <video
              src={getVideoSrc(currentIndex === totalVideos - 1 ? 1 : currentIndex)}
              autoPlay
              loop
              muted
              className="absolute left-0 top-0 size-full object-cover object-center opacity-40"
              onLoadedData={handleVideoLoad}
            />
          </div>

          {/* Hero bottom text */}
          <h1 className="special-font hero-heading absolute bottom-5 right-5 z-40 text-blue-75">
            H<b>A</b>CK
          </h1>

          {/* Hero Main Content */}
          <div className="absolute left-0 top-0 z-40 size-full">
              <div className="mt-24 px-5 sm:px-10 max-w-3xl">
              <div className="hero-text-line">
                <span className="inline-block rounded-full bg-violet-600/30 px-4 py-1.5 text-sm font-general uppercase text-violet-200 border border-violet-500/50 mb-6 drop-shadow-lg backdrop-blur-md">
                  🚀 Find Your Perfect Hackathon
                </span>
              </div>
              <h1 className="hero-text-line special-font hero-heading text-white leading-none drop-shadow-2xl">
                <b>H</b>ack
              </h1>
              <h1 className="hero-text-line special-font hero-heading text-white leading-none -mt-4 drop-shadow-2xl">
                F<b>i</b>nder
              </h1>
              <p className="hero-text-line mb-10 max-w-xl font-robert-regular text-blue-50 opacity-90 text-lg sm:text-2xl leading-relaxed drop-shadow-md">
                Connect with elite developers, analyze your GitHub skills via our AI engine, and deploy the perfect hackathon team based on raw data.
              </p>
              <div className="hero-text-line flex flex-wrap gap-4">
                <Link to="/github-analysis">
                  <button className="group relative z-10 flex items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-8 py-4 text-white font-general text-sm sm:text-base uppercase hover:opacity-90 transition-all shadow-[0_0_30px_rgba(139,92,246,0.3)]">
                    <FaGithub size={18} />
                    <span className="font-bold tracking-wider">Analyze GitHub</span>
                    <TiLocationArrow size={18} />
                  </button>
                </Link>
                <Link to="/hackathons">
                  <button className="group relative z-10 flex items-center gap-3 overflow-hidden rounded-full border border-white/30 bg-white/10 px-8 py-4 text-white font-general text-sm sm:text-base uppercase hover:bg-white/20 transition-all backdrop-blur-md shadow-xl">
                    <FiSearch size={18} />
                    <span className="tracking-wider">Browse Hackathons</span>
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <h1 className="special-font hero-heading absolute bottom-5 right-5 text-black z-0">
          H<b>A</b>CK
        </h1>
      </div>

      {/* STATS SECTION */}
      <div id="about" className="relative w-screen bg-black/40 backdrop-blur-sm py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <AnimatedTitle
              title="Your skills, <b>a</b>mplified <br /> by <b>c</b>ommunity"
              containerClass="!text-white text-center"
            />
            <p className="mt-4 font-circular-web text-white/60 max-w-xl mx-auto">
              HackFinder analyzes your GitHub repos to extract your skills and matches you with the perfect hackathons and teams
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mb-20">
            <StatCard value={stats.users} label="Developers" icon={FiCode} color="bg-violet-600" />
            <StatCard value={stats.teams} label="Teams" icon={FiUsers} color="bg-cyan-600" />
            <StatCard value={stats.hackathons} label="Hackathons" icon={FiZap} color="bg-pink-600" />
            <StatCard value={Math.round(stats.users * 0.7)} label="Matches Made" icon={FiSearch} color="bg-amber-600" />
          </div>

          {/* How it works - Bento Grid */}
          <div className="mb-20">
            <p className="font-general text-sm uppercase text-violet-400 mb-2 text-center">How It Works</p>
            <h2 className="font-zentry font-black text-4xl md:text-6xl text-white text-center mb-12">
              Three steps to your <b>dream</b> team
            </h2>

            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                { step: '01', title: 'Connect GitHub', desc: 'Link your GitHub account and we analyze your repositories to extract your tech skills automatically.', icon: FaGithub, color: 'from-violet-600/20 to-violet-600/5', border: 'border-violet-500/20' },
                { step: '02', title: 'Find Hackathons', desc: 'Browse curated hackathons matched to your skill profile. Filter by themes, prizes, and timeline.', icon: FiSearch, color: 'from-cyan-600/20 to-cyan-600/5', border: 'border-cyan-500/20' },
                { step: '03', title: 'Build Your Team', desc: 'Join or create teams. Our synergy algorithm ensures complementary skills boost your team\'s power score.', icon: FiUsers, color: 'from-pink-600/20 to-pink-600/5', border: 'border-pink-500/20' },
              ].map((item, i) => (
                <div key={i} className={`group relative overflow-hidden rounded-2xl border ${item.border} bg-gradient-to-br ${item.color} p-8 hover:-translate-y-2 transition-all duration-300`}>
                  <div className="absolute top-4 right-4 font-zentry text-6xl font-black text-white/5">{item.step}</div>
                  <div className="flex size-12 items-center justify-center rounded-full bg-white/10 mb-4">
                    <item.icon className="text-white text-xl" />
                  </div>
                  <h3 className="font-zentry font-black text-2xl text-white mb-3">{item.title}</h3>
                  <p className="font-circular-web text-white/60 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FEATURED HACKATHONS */}
      <div className="relative w-screen bg-black/60 backdrop-blur-sm py-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <p className="font-general text-sm uppercase text-violet-400 mb-2">🏆 Don't Miss Out</p>
              <h2 className="font-zentry font-black text-4xl md:text-6xl text-white">
                Featured <b>H</b>ackathons
              </h2>
            </div>
            <Link to="/hackathons" className="hidden md:flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm text-white/60 hover:text-white hover:border-white/40 transition-all">
              View All <FiArrowRight />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {featuredHackathons.map((h, i) => <HackCard key={i} hackathon={h} />)}
          </div>

          <div className="text-center mt-8 md:hidden">
            <Link to="/hackathons" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm text-white/60 hover:text-white transition-all">
              View All Hackathons <FiArrowRight />
            </Link>
          </div>
        </div>
      </div>

      {/* FEATURES BENTO GRID */}
      <section className="bg-black/60 backdrop-blur-sm pb-52">
        <div className="container mx-auto px-3 md:px-10">
          <div className="px-5 py-32">
            <p className="font-circular-web text-lg text-blue-50">
              Into the Hacker Universe
            </p>
            <p className="max-w-md font-circular-web text-lg text-blue-50 opacity-50">
              A vibrant ecosystem where developers, designers, and innovators converge to build the future, one hackathon at a time.
            </p>
          </div>

          <BentoTilt className="border-hsla relative mb-7 h-96 w-full overflow-hidden rounded-md md:h-[65vh]">
            <BentoCard
              src="videos/feature-1.mp4"
              title={<>skill <b>m</b>atching</>}
              description="Our AI-powered algorithm analyzes your GitHub repos and maps your expertise to hackathon requirements."
              isComingSoon={false}
            />
          </BentoTilt>

          <div className="grid h-[135vh] w-full grid-cols-2 grid-rows-3 gap-7">
            <BentoTilt className="bento-tilt_1 row-span-1 md:col-span-1 md:row-span-2">
              <BentoCard
                src="videos/feature-2.mp4"
                title={<>tea<b>m</b> syn<b>e</b>rgy</>}
                description="Dynamic synergy scoring that increases as complementary skills join your team."
                isComingSoon={false}
              />
            </BentoTilt>

            <BentoTilt className="bento-tilt_1 row-span-1 ms-32 md:col-span-1 md:ms-0">
              <BentoCard
                src="videos/feature-3.mp4"
                title={<><b>g</b>itHub <b>a</b>nalysis</>}
                description="Deep analysis of your public repositories to surface your hidden technical strengths."
                isComingSoon={false}
              />
            </BentoTilt>

            <BentoTilt className="bento-tilt_1 me-14 md:col-span-1 md:me-0">
              <BentoCard
                src="videos/feature-4.mp4"
                title={<>real<b>-</b>time</>}
                description="Live team formation and hackathon updates, keeping you ahead of deadlines."
                isComingSoon={false}
              />
            </BentoTilt>

            <BentoTilt className="bento-tilt_2">
              <div className="flex size-full flex-col justify-between bg-gradient-to-br from-violet-600 to-violet-900 p-5">
                <h1 className="bento-title special-font max-w-64 text-white">
                  Jo<b>i</b>n the c<b>o</b>mmunity.
                </h1>
                <Link to="/signup" className="flex items-center gap-2 text-white/80 hover:text-white transition-colors">
                  <TiLocationArrow className="scale-[3] self-end m-5" />
                </Link>
              </div>
            </BentoTilt>

            <BentoTilt className="bento-tilt_2">
              <video
                src="videos/feature-5.mp4"
                loop
                muted
                autoPlay
                className="size-full object-cover object-center"
              />
            </BentoTilt>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <div className="relative w-screen bg-gradient-to-b from-black to-violet-950/50 py-32">
        <div className="container mx-auto px-4 text-center">
          <AnimatedTitle
            title="Ready to find your <b>h</b>ackathon? <br /> <b>S</b>tart building today."
            containerClass="!text-white text-center mb-8"
          />
          <p className="font-circular-web text-white/60 max-w-xl mx-auto mb-10">
            Connect your GitHub, get your skill analysis, and join a team that will amplify your impact.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/signup">
              <button className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-8 py-4 text-white font-general text-sm uppercase hover:opacity-90 transition-all shadow-lg shadow-violet-500/30">
                <FaGithub size={16} />
                Get Started Free
                <FiArrowRight size={16} />
              </button>
            </Link>
            <Link to="/people">
              <button className="group relative flex items-center gap-2 overflow-hidden rounded-full border border-white/20 bg-white/5 px-8 py-4 text-white font-general text-sm uppercase hover:bg-white/10 transition-all backdrop-blur-sm">
                <FiUsers size={16} />
                Meet Developers
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroPage;
