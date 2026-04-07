/**
 * CSS-only animated background - works everywhere, no WebGL required
 * Falls back gracefully when GPU is unavailable
 */
const CSSBackground = ({ className = '' }) => (
  <div className={`absolute inset-0 overflow-hidden ${className}`} style={{ zIndex: 0 }}>
    {/* Base gradient */}
    <div className="absolute inset-0" style={{
      background: 'radial-gradient(ellipse at 20% 50%, rgba(124,58,237,0.18) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(6,182,212,0.12) 0%, transparent 55%), radial-gradient(ellipse at 50% 90%, rgba(236,72,153,0.08) 0%, transparent 50%)',
    }} />
    {/* Animated orbs */}
    {[
      { size: 400, x: '10%', y: '20%', color: 'rgba(124,58,237,0.12)', delay: '0s', duration: '8s' },
      { size: 300, x: '70%', y: '10%', color: 'rgba(6,182,212,0.10)', delay: '2s', duration: '10s' },
      { size: 250, x: '80%', y: '60%', color: 'rgba(236,72,153,0.08)', delay: '4s', duration: '7s' },
      { size: 200, x: '30%', y: '70%', color: 'rgba(124,58,237,0.08)', delay: '1s', duration: '9s' },
      { size: 180, x: '55%', y: '40%', color: 'rgba(6,182,212,0.07)', delay: '3s', duration: '11s' },
    ].map((orb, i) => (
      <div
        key={i}
        className="absolute rounded-full pointer-events-none"
        style={{
          width: orb.size,
          height: orb.size,
          left: orb.x,
          top: orb.y,
          background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
          filter: 'blur(40px)',
          animation: `float-orb ${orb.duration} ease-in-out ${orb.delay} infinite alternate`,
          transform: 'translate(-50%, -50%)',
        }}
      />
    ))}
    {/* Small sparkling dots */}
    {Array.from({ length: 30 }).map((_, i) => (
      <div
        key={`dot-${i}`}
        className="absolute rounded-full pointer-events-none"
        style={{
          width: Math.random() * 3 + 1,
          height: Math.random() * 3 + 1,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          background: i % 3 === 0 ? 'rgba(124,58,237,0.6)' : i % 3 === 1 ? 'rgba(6,182,212,0.6)' : 'rgba(236,72,153,0.5)',
          animation: `twinkle ${2 + Math.random() * 3}s ease-in-out ${Math.random() * 3}s infinite alternate`,
          boxShadow: i % 3 === 0 ? '0 0 4px rgba(124,58,237,0.8)' : '0 0 4px rgba(6,182,212,0.8)',
        }}
      />
    ))}
    {/* Grid lines */}
    <div className="absolute inset-0 pointer-events-none" style={{
      backgroundImage: 'linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px)',
      backgroundSize: '60px 60px',
    }} />
  </div>
);

export default CSSBackground;
