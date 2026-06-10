import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 80;
const FRAME_PREFIX = '/animation_devmatch/Smooth_transition_cinematic_202604141627_';

/**
 * ScrollFrameAnimation – Apple-style scroll-driven image sequence animation with storyline overlays.
 * Renders 80 cinematic frames on a canvas, scrubbing through them as the user scrolls.
 * Storyline content cards pop up and fade — ALL driven by direct DOM manipulation (no React re-renders).
 *
 * Props:
 *   - chapters: Array of story chapter objects with startFrame, endFrame, title, description, position
 *   - children: Optional overlay content (hero text) rendered on top
 *   - className: Additional CSS classes
 */
const ScrollFrameAnimation = ({ className = '', children, chapters = [] }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const frameIndexRef = useRef({ value: 0 });
  const imagesRef = useRef([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const animFrameRef = useRef(null);
  // Refs for each storyline card DOM element — avoids React re-renders
  const cardRefs = useRef([]);

  // Build frame URL from index
  const getFrameUrl = useCallback((index) => {
    const paddedIndex = String(index).padStart(3, '0');
    return `${FRAME_PREFIX}${paddedIndex}.jpg`;
  }, []);

  // Draw a specific frame on canvas — HD: draw at full physical resolution
  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = imagesRef.current[frameIndex];
    if (!img || !img.complete) return;

    // Reset transform to draw at native physical resolution
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Maximize image quality rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const canvasW = canvas.width;
    const canvasH = canvas.height;

    // Cover-fit the image to the FULL canvas (physical pixels)
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = canvasW / canvasH;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (imgAspect > canvasAspect) {
      drawHeight = canvasH;
      drawWidth = drawHeight * imgAspect;
      offsetX = (canvasW - drawWidth) / 2;
      offsetY = 0;
    } else {
      drawWidth = canvasW;
      drawHeight = drawWidth / imgAspect;
      offsetX = 0;
      offsetY = (canvasH - drawHeight) / 2;
    }

    ctx.clearRect(0, 0, canvasW, canvasH);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }, []);

  // Update storyline card visibility — pure DOM manipulation, no React state
  const updateCards = useCallback((frame) => {
    chapters.forEach((chapter, i) => {
      const el = cardRefs.current[i];
      if (!el) return;

      const { startFrame, endFrame } = chapter;
      const range = endFrame - startFrame;
      let progress;

      if (frame < startFrame) progress = 0;
      else if (frame > endFrame) progress = 1.01; // past end
      else progress = (frame - startFrame) / range;

      // Fade in over first 15%, hold, fade out over last 15%
      const fadeInEnd = 0.15;
      const fadeOutStart = 0.85;

      let opacity, translateY, scale;

      if (progress <= 0 || progress >= 1) {
        opacity = 0;
        translateY = progress <= 0 ? 40 : -30;
        scale = 0.95;
      } else if (progress < fadeInEnd) {
        const t = progress / fadeInEnd;
        const ease = t * t * (3 - 2 * t); // smoothstep
        opacity = ease;
        translateY = 40 * (1 - ease);
        scale = 0.95 + 0.05 * ease;
      } else if (progress > fadeOutStart) {
        const t = (progress - fadeOutStart) / (1 - fadeOutStart);
        const ease = t * t * (3 - 2 * t);
        opacity = 1 - ease;
        translateY = -30 * ease;
        scale = 1 - 0.05 * ease;
      } else {
        opacity = 1;
        translateY = 0;
        scale = 1;
      }

      // Direct DOM style update — no React re-render
      el.style.opacity = opacity;
      el.style.transform = `translateY(${translateY}px) scale(${scale})`;
      el.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
      el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
    });
  }, [chapters]);

  // Handle canvas resize
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const parent = canvas.parentElement;
    const rect = parent.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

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

    // Draw first frame + set initial card states
    drawFrame(0);
    updateCards(0);

    // Calculate snap points based on chapter midpoints
    const snapPoints = [0];
    chapters.forEach(ch => {
      const midFrame = (ch.startFrame + ch.endFrame) / 2;
      snapPoints.push(midFrame / (TOTAL_FRAMES - 1));
    });
    snapPoints.push(1); // snap to the end

    // GSAP scroll-driven animation — higher scrub = smoother interpolation
    const tween = gsap.to(frameIndexRef.current, {
      value: TOTAL_FRAMES - 1,
      ease: 'none',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: '+=400%',
        scrub: 0.6, // smoother scrubbing
        pin: true,
        anticipatePin: 1,
        snap: {
          snapTo: snapPoints,
          duration: { min: 0.3, max: 0.8 },
          delay: 0.1, // wait 0.1s after scroll stops to snap
          ease: 'power2.inOut',
        },
        onUpdate: () => {
          const rawValue = frameIndexRef.current.value;
          const index = Math.round(rawValue);

          // Update storyline cards via direct DOM (no React re-render!)
          updateCards(rawValue);

          // Draw canvas frame via rAF
          if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = requestAnimationFrame(() => drawFrame(index));
        },
      },
    });

    return () => {
      tween.kill();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isLoaded, drawFrame, updateCards, chapters]);

  // Position config for card placement
  const positionClasses = {
    left: 'left-6 sm:left-10 md:left-16 lg:left-24 top-1/2 -translate-y-1/2',
    right: 'right-6 sm:right-10 md:right-16 lg:right-24 top-1/2 -translate-y-1/2',
    center: 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
    'bottom-center': 'left-1/2 bottom-16 sm:bottom-24 -translate-x-1/2',
  };

  const widthClasses = {
    left: 'max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg',
    right: 'max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg',
    center: 'max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl',
    'bottom-center': 'max-w-sm sm:max-w-md md:max-w-lg',
  };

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

      {/* Viewport — canvas + overlays */}
      <div className="absolute inset-0 size-full overflow-hidden bg-black">
        {/* Canvas — HD rendering */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ 
            imageRendering: 'high-quality',
            filter: 'contrast(1.08) saturate(1.15) brightness(1.05)'
          }}
        />

        {/* Subtle cinematic overlays — kept extremely light for HD clarity */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a1a] via-transparent to-transparent opacity-30 pointer-events-none" />

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, transparent 50%, rgba(10,10,26,0.4) 100%)',
          }}
        />

        {/* Children overlay (hero text, buttons etc.) */}
        {children && (
          <div className="hero-overlay-content absolute inset-0 z-20">
            {children}
          </div>
        )}

        {/* Storyline chapter overlays — rendered once, updated via refs */}
        {chapters.map((chapter, index) => (
          <div
            key={index}
            ref={(el) => { cardRefs.current[index] = el; }}
            className={`storyline-card absolute z-30 ${positionClasses[chapter.position] || positionClasses.left} ${widthClasses[chapter.position] || widthClasses.left}`}
            style={{
              opacity: 0,
              visibility: 'hidden',
              willChange: 'opacity, transform',
              pointerEvents: 'none',
              transition: 'none',
            }}
          >
            <div className="storyline-card-inner relative overflow-hidden rounded-2xl md:rounded-3xl border border-white/[0.08] bg-black/40 backdrop-blur-xl shadow-[0_8px_64px_rgba(0,0,0,0.5)]">
              {/* Accent glow line at top */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-400/60 to-transparent" />

              {/* Subtle corner glows */}
              <div className="absolute -top-20 -left-20 w-40 h-40 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-cyan-600/8 rounded-full blur-3xl pointer-events-none" />

              <div className="relative p-5 sm:p-6 md:p-8">
                {/* Step indicator */}
                {chapter.step && (
                  <div className="flex items-center gap-3 mb-4">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-violet-500/30 to-cyan-500/20 border border-white/10 text-xs font-bold text-violet-300 font-general uppercase tracking-widest">
                      {chapter.step}
                    </span>
                    {chapter.label && (
                      <span className="font-general text-[10px] sm:text-xs uppercase tracking-[0.25em] text-white/40">
                        {chapter.label}
                      </span>
                    )}
                  </div>
                )}

                {/* Icon */}
                {chapter.icon && (
                  <div className="mb-4 flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/10 border border-white/10 shadow-lg shadow-violet-500/10">
                    <chapter.icon className="text-violet-300 text-xl" />
                  </div>
                )}

                {/* Title */}
                <h3
                  className="font-zentry font-black text-2xl sm:text-3xl md:text-4xl text-white mb-3 leading-tight"
                  style={{ textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}
                >
                  {chapter.title}
                </h3>

                {/* Description */}
                <p
                  className="font-circular-web text-sm sm:text-base md:text-lg text-white/70 leading-relaxed"
                  style={{ textShadow: '0 1px 10px rgba(0,0,0,0.4)' }}
                >
                  {chapter.description}
                </p>

                {/* Optional highlight stat */}
                {chapter.highlight && (
                  <div className="mt-5 flex items-center gap-3 rounded-xl bg-white/[0.04] border border-white/[0.06] px-4 py-3">
                    <span className="text-2xl font-zentry font-black bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                      {chapter.highlight.value}
                    </span>
                    <span className="text-xs font-general uppercase tracking-wider text-white/40">
                      {chapter.highlight.label}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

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
