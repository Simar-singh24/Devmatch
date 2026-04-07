import React, { Suspense, useState, useEffect } from 'react';
import Spline from '@splinetool/react-spline';
import CSSBackground from './CSSBackground';

class SplineErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, errorInfo) { console.error('Spline failed to load:', error, errorInfo); }
  render() {
    if (this.state.hasError) return <CSSBackground className="opacity-80" />;
    return this.props.children;
  }
}

const SplineBackground = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 3500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-[#0a0a1a] -z-10 pointer-events-none">
      {isLoading && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#0a0a1a] transition-opacity duration-1000">
          <div className="flex flex-col items-center gap-4">
            <div className="size-10 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
            <div className="font-zentry text-xs text-violet-400/60 uppercase tracking-widest animate-pulse">
              Initializing 3D Engine
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-0 w-full h-full z-10 mix-blend-screen pointer-events-none select-none scale-[1.02]">
        <SplineErrorBoundary>
          <Suspense fallback={null}>
            <Spline 
              scene="https://prod.spline.design/qE6N5kF7cQkC4b6r/scene.splinecode"
              onLoad={() => setIsLoading(false)}
              className="w-full h-full pointer-events-none opacity-50"
            />
          </Suspense>
        </SplineErrorBoundary>
      </div>
      
      <div className="fixed inset-0 bg-gradient-to-t from-[#0a0a1a] via-transparent to-transparent z-15 pointer-events-none" />
    </div>
  );
};

export default SplineBackground;
