import React from 'react';

interface InnerPageHeroProps {
  metaItems?: string[];
  title: React.ReactNode;
  description: string;
  children?: React.ReactNode;
  className?: string;
}

export const InnerPageHero: React.FC<InnerPageHeroProps> = ({
  metaItems = [],
  title,
  description,
  children,
  className = ''
}) => {
  return (
    <section
      className={`relative bg-[#03261C] text-[#FAF9F5] border-b border-[#D9B44A]/35 overflow-hidden ${className}`}
    >
      {/* Subtle architectural emerald depth & fine gold top rule */}
      <div className="absolute inset-0 bg-islamic-pattern opacity-45 pointer-events-none" aria-hidden="true" />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#021E16]/85 via-[#03261C]/80 to-[#021A13]/92 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[640px] h-[260px] rounded-full bg-[#D9B44A]/10 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D9B44A]/45 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          {metaItems.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-medium text-[#D1FAE5]/85">
              {metaItems.map((item, idx) => (
                <React.Fragment key={item}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#D9B44A]">
                      ·
                    </span>
                  )}
                  <span>{item}</span>
                </React.Fragment>
              ))}
            </div>
          )}

          <h1 className="font-serif-title font-bold text-[clamp(1.875rem,3.6vw,3.1rem)] leading-[1.15] tracking-[0.01em] text-[#FAF9F5] [text-wrap:balance]">
            {title}
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-[#E2ECE7] leading-relaxed max-w-2xl mx-auto">
            {description}
          </p>

          {children && <div className="pt-2">{children}</div>}
        </div>
      </div>
    </section>
  );
};
