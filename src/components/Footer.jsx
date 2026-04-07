import { Link } from 'react-router-dom';
import { FiZap, FiGithub, FiTwitter, FiLinkedin } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="relative bg-black border-t border-white/5 py-16 overflow-hidden">
      {/* Subtle gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-violet-950/20 to-transparent pointer-events-none" />

      <div className="relative z-10 container mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500">
                <FiZap className="text-white" />
              </div>
              <span className="font-zentry font-black text-xl text-white">HackFinder</span>
            </Link>
            <p className="text-xs text-white/40 leading-relaxed font-circular-web">
              Find your perfect hackathon. Analyze your skills. Build your dream team.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-general uppercase text-white/60 mb-4">Platform</h4>
            <ul className="space-y-2.5">
              {[
                { name: 'Hackathons', href: '/hackathons' },
                { name: 'People', href: '/people' },
                { name: 'Teams', href: '/teams' },
                { name: 'GitHub Analysis', href: '/github-analysis' },
              ].map(link => (
                <li key={link.name}>
                  <Link to={link.href} className="text-xs text-white/40 hover:text-white transition-colors">{link.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-xs font-general uppercase text-white/60 mb-4">Account</h4>
            <ul className="space-y-2.5">
              {[
                { name: 'Dashboard', href: '/dashboard' },
                { name: 'Login', href: '/login' },
                { name: 'Sign Up', href: '/signup' },
              ].map(link => (
                <li key={link.name}>
                  <Link to={link.href} className="text-xs text-white/40 hover:text-white transition-colors">{link.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-general uppercase text-white/60 mb-4">Connect</h4>
            <div className="flex gap-3">
              {[
                { icon: FaGithub, href: '#' },
                { icon: FiTwitter, href: '#' },
                { icon: FiLinkedin, href: '#' },
              ].map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  className="flex size-8 items-center justify-center rounded-full border border-white/10 text-white/40 hover:text-white hover:border-white/30 transition-all"
                >
                  <social.icon size={14} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/20 font-circular-web">
            © 2024 HackFinder. Built with ❤️ for the hacker community.
          </p>
          <p className="text-xs text-white/20">
            Powered by GitHub API + SQLite
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
