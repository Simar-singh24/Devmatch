import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 80;
const FRAME_PREFIX = '/animation_devmatch/Smooth_transition_cinematic_202604141627_';

/**
 * ScrollFrameAnimation – Apple-style scroll-driven image sequence animation.
 * Renders 80 cinematic frames on a canvas, scrubbing through them as the user scrolls.
 * Creates a stunning 3D animation effect in the hero section.
 * 
 * Accepts `children` which are rendered as a sticky overlay on top of the canvas.
 */
const ScrollFrameAnimation = ({ className = '', children }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const frameIndexRef = useRef({ value: 0 });
  const imagesRef = useRef([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const animFrameRef = useRef(null);

  // Build frame URL from index
  const getFrameUrl = useCallback((index) => {
    const paddedIndex = String(index).padStart(3, '0');
    return `${FRAME_PREFIX}${paddedIndex}.jpg`;
  }, []);

  // Draw a specific frame on canvas with cover-fit scaling
  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = imagesRef.current[frameIndex];
    if (!img || !img.complete) return;

    const dpr = window.devicePixelRatio || 1;
    const displayWidth = canvas.width / dpr;
    const displayHeight = canvas.height / dpr;

    // Cover-fit the image to the display dimensions
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = displayWidth / displayHeight;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (imgAspect > canvasAspect) {
      drawHeight = displayHeight;
      drawWidth = drawHeight * imgAspect;
      offsetX = (displayWidth - drawWidth) / 2;
      offsetY = 0;
    } else {
      drawWidth = displayWidth;
      drawHeight = drawWidth / imgAspect;
      offsetX = 0;
      offsetY = (displayHeight - drawHeight) / 2;
    }

    ctx.clearRect(0, 0, displayWidth, displayHeight);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }, []);

  // Handle canvas resize
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const parent = canvas.parentElement;
    const rect = parent.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); // reset transform
    ctx.scale(dpr, dpr);

    // Redraw current frame after resize
    drawFrame(Math.round(frameIndexRef.current.value));
  }, [drawFrame]);

  // Preload all frames
  useEffect(() => {
    let loaded = 0;
    const images = [];
    let cancelled = false;

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);
      img.onload = () => {
        if (cancelled) return;
        loaded++;
        setLoadProgress(Math.round((loaded / TOTAL_FRAMES) * 100));
        if (loaded === TOTAL_FRAMES) {
          setIsLoaded(true);
        }
      };
      img.onerror = () => {
        if (cancelled) return;
        loaded++;
        setLoadProgress(Math.round((loaded / TOTAL_FRAMES) * 100));
        if (loaded === TOTAL_FRAMES) setIsLoaded(true);
      };
      images.push(img);
    }
    imagesRef.current = images;

    return () => { cancelled = true; };
  }, [getFrameUrl]);

  // Set up canvas sizing
  useEffect(() => {
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  // Draw first frame when loaded and set up GSAP ScrollTrigger
  useEffect(() => {
    if (!isLoaded) return;

    // Draw first frame
    drawFrame(0);

    // GSAP scroll-driven animation
    const tween = gsap.to(frameIndexRef.current, {
      value: TOTAL_FRAMES - 1,
      ease: 'none',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: '+=400%', // 400% height for scrolling duration before next section appears
        scrub: 0.15,
        pin: true,
        anticipatePin: 1,
        onUpdate: () => {
          const index = Math.round(frameIndexRef.current.value);
          if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = requestAnimationFrame(() => drawFrame(index));
        },
      },
    });

    return () => {
      tween.kill();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isLoaded, drawFrame]);

  return (
    <div
      ref={containerRef}
      className={`relative h-screen w-full overflow-hidden ${className}`}
    >
      {/* Loading overlay */}
      {!isLoaded && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#0a0a1a]">
          <div className="relative mb-6">
            <svg className="animate-spin-slow" width="80" height="80" viewBox="0 0 80 80">
              <circle
                cx="40" cy="40" r="36"
                stroke="url(#gradient-ring)"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="180 180"
                className="animate-dash"
              />
              <defs>
                <linearGradient id="gradient-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7c3aed" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full transition-all duration-300"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
          <span className="mt-3 font-general text-xs uppercase tracking-[0.3em] text-white/40">
            Loading {loadProgress}%
          </span>
        </div>
      )}

      {/* Viewport — canvas + overlay children */}
      <div className="absolute inset-0 size-full overflow-hidden">
        {/* Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ imageRendering: 'auto' }}
        />

        {/* Cinematic overlay gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a1a] via-transparent to-transparent opacity-70 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a1a]/50 via-transparent to-[#0a0a1a]/30 pointer-events-none" />
        
        {/* Subtle vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(10,10,26,0.6) 100%)',
          }}
        />

        {/* Children overlay (hero text, buttons etc.) */}
        {children && (
          <div className="hero-overlay-content absolute inset-0 z-20">
            {children}
          </div>
        )}

        {/* Scroll-progress indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-30 pointer-events-none scroll-indicator">
          <div className="w-px h-8 bg-gradient-to-b from-transparent to-white/40 animate-pulse" />
          <span className="font-general text-[10px] uppercase tracking-[0.3em] text-white/30">
            Scroll
          </span>
        </div>
      </div>
    </div>
  );
};

export default ScrollFrameAnimation;
