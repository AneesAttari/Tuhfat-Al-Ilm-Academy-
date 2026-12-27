import React, { useState, useRef, useEffect, useCallback } from 'react';
import { BookOpen } from 'lucide-react';
import heroQuranEditorialImg from '../assets/images/hero_quran_editorial_1798363055667.jpg';

interface Hero3DStageProps {
  onExploreCourses?: () => void;
}

export const Hero3DStage: React.FC<Hero3DStageProps> = ({ onExploreCourses }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [imgError, setImgError] = useState(false);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(motionQuery.matches);
      const motionListener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      motionQuery.addEventListener('change', motionListener);

      const touchQuery = window.matchMedia('(hover: none)');
      setIsTouchDevice(touchQuery.matches);
      const touchListener = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);
      touchQuery.addEventListener('change', touchListener);

      return () => {
        motionQuery.removeEventListener('change', motionListener);
        touchQuery.removeEventListener('change', touchListener);
      };
    }
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || isTouchDevice || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (rafId.current) cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(() => {
        setCoords({
          x: parseFloat(Math.max(-1, Math.min(1, x)).toFixed(3)),
          y: parseFloat(Math.max(-1, Math.min(1, y)).toFixed(3))
        });
        setIsHovered(true);
      });
    },
    [prefersReducedMotion, isTouchDevice]
  );

  const handlePointerLeave = useCallback(() => {
    if (rafId.current) cancelAnimationFrame(rafId.current);
    setCoords({ x: 0, y: 0 });
    setIsHovered(false);
  }, []);

  const rotX = isHovered && !prefersReducedMotion ? -coords.y * 4.5 : 0;
  const rotY = isHovered && !prefersReducedMotion ? coords.x * 5.5 : 0;
  const lightX = 50 + coords.x * 30;
  const lightY = 40 + coords.y * 28;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => !isTouchDevice && setIsHovered(true)}
      onPointerLeave={handlePointerLeave}
      className="relative w-full max-w-[360px] sm:max-w-[400px] lg:max-w-[420px] h-full mx-auto [perspective:1400px] select-none group"
    >
      {/* Subtle golden outer halo echoing the arched window light */}
      <div
        className="absolute -inset-3 rounded-t-[999px] rounded-b-3xl bg-gradient-to-b from-[#D9B44A]/22 via-[#D9B44A]/8 to-transparent blur-2xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Arch Silhouette Frame with gentle compositor-only perspective tilt */}
      <div
        style={{
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`,
          transition: isHovered
            ? 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        className="relative w-full h-full will-change-transform"
      >
        {/* Outer fine gold hairline arch frame */}
        <div className="relative h-full p-2 sm:p-2.5 rounded-t-[999px] rounded-b-2xl border border-[#D9B44A]/50 bg-[#03261C]/65 shadow-[0_28px_64px_-16px_rgba(0,0,0,0.65)]">
          {/* Inner arched image viewport */}
          <div className="relative w-full h-full aspect-[3/4] lg:aspect-auto lg:min-h-[460px] rounded-t-[999px] rounded-b-xl overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#03261C] to-[#021912]">
            {!imgError ? (
              <img
                src={heroQuranEditorialImg}
                alt="A respectfully closed emerald and gold-embossed Quran resting on a hand-carved walnut wooden rehal beside warm brass lamp light."
                width={640}
                height={853}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#FAF9F5]">
                <BookOpen className="w-12 h-12 text-[#D9B44A] mb-4" aria-hidden="true" />
                <p className="font-serif-title text-lg tracking-wide text-[#E8C96D]">
                  Tuhfat Al-Ilm Academy
                </p>
                <p className="text-xs text-white/75 mt-2 max-w-[200px]">
                  Online Quran &amp; Islamic Studies
                </p>
              </div>
            )}

            {/* Dynamic subtle warm specular highlight on desktop hover */}
            <div
              style={{
                background: `radial-gradient(circle 280px at ${lightX}% ${lightY}%, rgba(232, 201, 109, 0.2) 0%, transparent 72%)`,
                opacity: isHovered ? 1 : 0,
                transition: 'opacity 200ms ease-out'
              }}
              className="absolute inset-0 pointer-events-none"
              aria-hidden="true"
            />

            {/* Measured bottom contrast scrim for crisp caption legibility */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#021A13]/92 via-[#021A13]/25 to-transparent pointer-events-none"
              aria-hidden="true"
            />

            {/* Bottom Editorial Caption inside the Arch */}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-center">
              <p className="font-arabic text-[#E8C96D] text-base sm:text-lg leading-snug">
                اقْرَأْ بِاسْمِ رَبِّكَ
              </p>
              <p className="text-xs sm:text-[13px] text-white/90 font-medium mt-1">
                Read in the name of your Lord
              </p>
              {onExploreCourses && (
                <button
                  type="button"
                  onClick={onExploreCourses}
                  className="mt-3 text-xs font-semibold text-[#E8C96D] hover:text-white underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Browse the syllabus &rarr;
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
