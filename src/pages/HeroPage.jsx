import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/all';
import { TiLocationArrow } from 'react-icons/ti';
import { FiCode, FiUsers, FiZap, FiSearch, FiArrowRight, FiGlobe, FiCpu, FiAward } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa';
import Button from '../components/Button';
import ScrollFrameAnimation from '../components/ScrollFrameAnimation';
import CSSBackground from '../components/CSSBackground';
import AnimatedTitle from '../components/AnimatedTitle';
import { BentoTilt, BentoCard } from '../components/Features';
import axios from 'axios';
import { API_BASE } from '../context/AuthContext';

gsap.registerPlugin(ScrollTrigger);

// Storyline chapters — content cards that appear/disappear synced with animation frames
const storylineChapters = [
  {
    startFrame: 16,
    endFrame: 33,
    step: '01',
    label: 'Discover',
    title: 'Discover Hackathons',
    description: 'Browse 100+ curated hackathons matched to your skills. AI-powered recommendations surface the best opportunities for your expertise.',
    position: 'left',
    icon: FiGlobe,
    highlight: { value: '100+', label: 'Active Hackathons' },
  },
  {
    startFrame: 36,
    endFrame: 54,
    step: '02',
    label: 'Analyze',
    title: 'AI-Powered Matching',
    description: 'Our engine deep-analyzes your GitHub repos — languages, frameworks, commit patterns — and maps your skills to the perfect team roles.',
    position: 'right',
    icon: FiCpu,
    highlight: { value: '98%', label: 'Match Accuracy' },
  },
  {
    startFrame: 57,
    endFrame: 76,
    step: '03',
    label: 'Collaborate',
    title: 'Build & Win Together',
    description: 'Form your dream team with complementary skills, collaborate in real-time, and ship projects that win. Your next big break starts here.',
    position: 'left',
    icon: FiAward,
    highlight: { value: '5,000+', label: 'Teams Formed' },
  },
];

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
    <div className="stat-card flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm hover:bg-white/10 transition-all shadow-[0_0_20px_rgba(0,0,0,0.3)]">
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
    <div className="hack-card-anim group relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0d0d1a] shadow-2xl hover:shadow-[0_0_40px_rgba(139,92,246,0.3)] transition-all duration-500 hover:-translate-y-2 flex flex-col h-full">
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

// 3D Parallax Popping Animated Element Component
const Step3DCard = ({ item }) => {
  const [transformStyle, setTransformStyle] = useState("");
  const itemRef = useRef(null);

  const handleMouseMove = (event) => {
    if (!itemRef.current) return;
    const { left, top, width, height } = itemRef.current.getBoundingClientRect();
    const relativeX = (event.clientX - left) / width;
    const relativeY = (event.clientY - top) / height;
    const tiltX = (relativeY - 0.5) * 30; // Strong 3D tilt
    const tiltY = (relativeX - 0.5) * -30;
    const newTransform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.05, 1.05, 1.05)`;
    setTransformStyle(newTransform);
  };

  const handleMouseLeave = () => {
    setTransformStyle("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)");
  };

  return (
    <div className="step-card relative w-full" style={{ perspective: '1000px' }}>
      <div 
        ref={itemRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`group relative h-full w-full rounded-2xl border ${item.border} bg-gradient-to-br ${item.color} p-8 transition-all duration-300 ease-out shadow-xl hover:shadow-[0_0_50px_rgba(139,92,246,0.3)]`}
        style={{ transform: transformStyle || 'perspective(1000px) rotateX(0deg) rotateY(0deg)', transformStyle: "preserve-3d" }}
      >
        {/* Glow overlay */}
        <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-2xl" />
        
        {/* 3D Popping Elements */}
        <div 
          className="absolute top-4 right-4 font-zentry text-7xl font-black text-white/5 transition-transform duration-300 pointer-events-none group-hover:text-white/20 group-hover:-translate-y-2 group-hover:translate-x-2"
          style={{ transform: 'translateZ(30px)' }}
        >
          {item.step}
        </div>
        
        <div 
          className="flex size-16 items-center justify-center rounded-full bg-white/10 mb-6 transition-transform duration-300 pointer-events-none shadow-[0_0_20px_rgba(255,255,255,0.1)] group-hover:shadow-[0_0_30px_rgba(139,92,246,0.6)]"
          style={{ transform: 'translateZ(80px)' }}
        >
          <item.icon className="text-white text-3xl" />
        </div>
        
        <h3 
          className="font-zentry font-black text-3xl text-white mb-4 transition-transform duration-300 pointer-events-none drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)]"
          style={{ transform: 'translateZ(50px)' }}
        >
          {item.title}
        </h3>
        
        <p 
          className="font-circular-web text-white/70 text-[15px] leading-relaxed transition-all duration-300 pointer-events-none group-hover:text-white"
          style={{ transform: 'translateZ(40px)' }}
        >
          {item.desc}
        </p>
      </div>
    </div>
  );
};

const HeroPage = () => {
  const [stats, setStats] = useState({ users: 1247, teams: 342, hackathons: 89 });
  const [featuredHackathons, setFeaturedHackathons] = useState([]);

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

  // Animate hero text overlay
  useGSAP(() => {
    // Staggered entrance for hero text elements
    gsap.from('.hero-text-line', {
      y: 60,
      opacity: 0,
      stagger: 0.12,
      duration: 1,
      ease: 'power3.out',
      delay: 0.8,
    });

    // Fade out hero content as the user scrolls into the animation
    gsap.to('.hero-overlay-content', {
      opacity: 0,
      y: -60,
      ease: 'power2.in',
      scrollTrigger: {
        trigger: '.scroll-frame-section',
        start: 'top top',
        end: '+=100%',
        scrub: true,
      },
    });

    // Fade out the scroll indicator quickly
    gsap.to('.scroll-indicator', {
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '.scroll-frame-section',
        start: 'top top',
        end: '+=30%',
        scrub: true,
      },
    });

    // Premium Parallax Effect for Backgrounds
    gsap.utils.toArray('.parallax-container').forEach(container => {
      const bg = container.querySelector('.parallax-bg');
      if (bg) {
        gsap.to(bg, {
          yPercent: 30, // move down by 30% of its height
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top bottom', // when top of container hits bottom of viewport
            end: 'bottom top',   // when bottom of container hits top of viewport
            scrub: true,
          }
        });
      }
    });

    // Smooth sliding of Stats Cards (staggered from bottom)
    gsap.from('.stat-card', {
      y: 50,
      opacity: 0,
      stagger: 0.15,
      duration: 1.2,
      ease: 'back.out(1.5)',
      scrollTrigger: {
        trigger: '.stats-grid',
        start: 'top 85%',
      }
    });

    // Cards sliding in from Left and Right (How it Works)
    gsap.utils.toArray('.step-card').forEach((card, i) => {
      // 3 cards, middle one comes from bottom, sides from left/right
      gsap.from(card, {
        x: i === 0 ? -120 : (i === 2 ? 120 : 0),
        y: i === 1 ? 80 : 0,
        opacity: 0,
        duration: 1.5,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
        }
      });
    });

    // Special premium reveal for Hackathon cards
    gsap.from('.hack-card-anim', {
      y: 100,
      scale: 0.95,
      opacity: 0,
      stagger: 0.2, // smoother stagger effect
      duration: 1.5,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: '.hackathons-grid',
        start: 'top 85%',
      }
    });

    // Bento Grid cards sliding in from left and right
    gsap.utils.toArray('.bento-anim').forEach((bento, i) => {
      gsap.from(bento, {
        x: i % 2 === 0 ? -150 : 150, // alternate left/right sliding
        y: 50,
        opacity: 0,
        duration: 1.5,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: bento,
          start: 'top 85%',
        }
      });
    });
  });

  return (
    <div className="min-h-screen w-screen overflow-x-hidden bg-transparent">
      {/* ======================== */}
      {/* HERO — 3D SCROLL FRAME ANIMATION */}
      {/* ======================== */}
      <div className="scroll-frame-section">
        <ScrollFrameAnimation chapters={storylineChapters}>
          {/* Hero text content — rendered inside the sticky frame */}
          <div className="flex h-full w-full items-center">
            <div className="mt-8 px-5 sm:px-10 md:px-16 max-w-3xl">
              <div className="hero-text-line">
                <span className="inline-block rounded-full bg-violet-600/30 px-4 py-1.5 text-sm font-general uppercase text-violet-200 border border-violet-500/50 mb-6 drop-shadow-lg backdrop-blur-md">
                  🚀 Find Your Perfect Hackathon
                </span>
              </div>
              <h1
                className="hero-text-line special-font hero-heading text-white leading-none drop-shadow-2xl"
                style={{ textShadow: '0 4px 40px rgba(0,0,0,0.7), 0 0 120px rgba(124,58,237,0.15)' }}
              >
                <b>D</b>ev
              </h1>
              <h1
                className="hero-text-line special-font hero-heading text-white leading-none -mt-4 drop-shadow-2xl"
                style={{ textShadow: '0 4px 40px rgba(0,0,0,0.7), 0 0 120px rgba(124,58,237,0.15)' }}
              >
                M<b>a</b>tch
              </h1>
              <p
                className="hero-text-line mb-10 max-w-xl font-robert-regular text-blue-50 opacity-90 text-lg sm:text-2xl leading-relaxed"
                style={{ textShadow: '0 2px 20px rgba(0,0,0,0.6)' }}
              >
                Connect with elite developers, analyze your GitHub skills via our AI engine, and deploy the perfect hackathon team.
              </p>
              <div className="hero-text-line flex flex-wrap gap-4">
                <Link to="/github-analysis">
                  <button className="group relative z-10 flex items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-8 py-4 text-white font-general text-sm sm:text-base uppercase hover:opacity-90 transition-all shadow-[0_0_30px_rgba(139,92,246,0.4)]">
                    <FaGithub size={18} />
                    <span className="font-bold tracking-wider">Analyze GitHub</span>
                    <TiLocationArrow size={18} />
                  </button>
                </Link>
                <Link to="/hackathons">
                  <button className="group relative z-10 flex items-center gap-3 overflow-hidden rounded-full border border-white/30 bg-black/30 px-8 py-4 text-white font-general text-sm sm:text-base uppercase hover:bg-white/20 transition-all backdrop-blur-md shadow-xl">
                    <FiSearch size={18} />
                    <span className="tracking-wider">Browse Hackathons</span>
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </ScrollFrameAnimation>
      </div>

      {/* STATS SECTION */}
      <div id="about" className="parallax-container relative w-screen bg-black/40 backdrop-blur-sm py-20 overflow-hidden">
        <div className="parallax-bg absolute -inset-y-1/4 inset-x-0 -z-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-violet-900/20 via-black/5 to-transparent blur-3xl opacity-60" />
        <div className="container mx-auto px-4 relative z-10 w-full">
          <div className="text-center mb-12">
            <AnimatedTitle
              title="Your skills, <b>a</b>mplified <br /> by <b>c</b>ommunity"
              containerClass="!text-white text-center"
            />
            <p className="mt-4 font-circular-web text-white/60 max-w-xl mx-auto">
              HackFinder analyzes your GitHub repos to extract your skills and matches you with the perfect hackathons and teams
            </p>
          </div>

          <div className="stats-grid grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mb-20">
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
                <Step3DCard key={i} item={item} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FEATURED HACKATHONS */}
      <div className="parallax-container relative w-screen bg-black/60 backdrop-blur-sm py-20 overflow-hidden">
        <div className="parallax-bg absolute -inset-y-1/2 inset-x-0 -z-10 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-cyan-900/10 via-black/10 to-transparent blur-3xl opacity-70" />
        <div className="container mx-auto px-4 relative z-10 w-full">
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

          <div className="hackathons-grid grid md:grid-cols-3 gap-6">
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

          <BentoTilt className="bento-anim border-hsla relative mb-7 h-96 w-full overflow-hidden rounded-md md:h-[65vh]">
            <BentoCard
              src="videos/feature-1.mp4"
              title={<>skill <b>m</b>atching</>}
              description="Our AI-powered algorithm analyzes your GitHub repos and maps your expertise to hackathon requirements."
              isComingSoon={false}
            />
          </BentoTilt>

          <div className="grid h-[135vh] w-full grid-cols-2 grid-rows-3 gap-7">
            <BentoTilt className="bento-anim bento-tilt_1 row-span-1 md:col-span-1 md:row-span-2">
              <BentoCard
                src="videos/feature-2.mp4"
                title={<>tea<b>m</b> syn<b>e</b>rgy</>}
                description="Dynamic synergy scoring that increases as complementary skills join your team."
                isComingSoon={false}
              />
            </BentoTilt>

            <BentoTilt className="bento-anim bento-tilt_1 row-span-1 ms-32 md:col-span-1 md:ms-0">
              <BentoCard
                src="videos/feature-3.mp4"
                title={<><b>g</b>itHub <b>a</b>nalysis</>}
                description="Deep analysis of your public repositories to surface your hidden technical strengths."
                isComingSoon={false}
              />
            </BentoTilt>

            <BentoTilt className="bento-anim bento-tilt_1 me-14 md:col-span-1 md:me-0">
              <BentoCard
                src="videos/feature-4.mp4"
                title={<>real<b>-</b>time</>}
                description="Live team formation and hackathon updates, keeping you ahead of deadlines."
                isComingSoon={false}
              />
            </BentoTilt>

            <BentoTilt className="bento-anim bento-tilt_2">
              <div className="flex size-full flex-col justify-between bg-gradient-to-br from-violet-600 to-violet-900 p-5">
                <h1 className="bento-title special-font max-w-64 text-white">
                  Jo<b>i</b>n the c<b>o</b>mmunity.
                </h1>
                <Link to="/signup" className="flex items-center gap-2 text-white/80 hover:text-white transition-colors">
                  <TiLocationArrow className="scale-[3] self-end m-5" />
                </Link>
              </div>
            </BentoTilt>

            <BentoTilt className="bento-anim bento-tilt_2">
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
