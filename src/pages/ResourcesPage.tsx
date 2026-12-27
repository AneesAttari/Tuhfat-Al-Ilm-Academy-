import React from 'react';
import { PageId } from '../types';
import { ScrollReveal } from '../components/ScrollReveal';
import { InnerPageHero } from '../components/InnerPageHero';
import { BookOpen, CheckCircle2, Sparkles, ArrowRight, Sun, Compass } from 'lucide-react';

interface ResourcesPageProps {
  onNavigate: (page: PageId, courseSlugOrName?: string) => void;
}

export const ResourcesPage: React.FC<ResourcesPageProps> = ({ onNavigate }) => {
  const resources = [
    {
      title: 'Foundational Qaida & Phonetics Overview',
      category: 'Nazra & Beginners',
      courseSlug: 'quran-reading',
      icon: BookOpen,
      desc: 'Summary of Arabic letter articulation points (Makharij), Harakat, Tanween, and Sukoon rules for beginners starting their Quran journey.',
      items: [
        'Alphabet recognition & single-letter sounds',
        'Rules of Harakat (Fatha, Kasra, Damma)',
        'Madd rules and connecting letters into words'
      ]
    },
    {
      title: 'Essential Tajweed Rules Cheat Sheet',
      category: 'Tajweed-o-Qirat',
      courseSlug: 'tajweed',
      icon: Sparkles,
      desc: 'Quick reference guide for rules of Noon Saakin & Tanween (Izhar, Idgham, Iqlab, Ikhfa) and Meem Saakin conventions.',
      items: [
        'Rules of Noon Saakin & Tanween',
        'Ghunnah, Qalqalah & Sifaat al-Huroof',
        'Rules of Waqf (stopping) and resuming recitation'
      ]
    },
    {
      title: 'Authentic Daily Protection Duas (Hisn al-Muslim)',
      category: 'Dua & Sunnah',
      courseSlug: 'dua-and-sunnah',
      icon: Sun,
      desc: 'Essential morning and evening supplications, prayers for leaving home, entering the mosque, eating, and seeking forgiveness.',
      items: [
        'Morning & evening protective Adhkar',
        'Daily duas for meals, travel & sleep',
        'Supplications for anxiety, distress & guidance'
      ]
    },
    {
      title: 'Step-by-Step Salah / Namaz Guide',
      category: 'Basic Islamic Knowledge',
      courseSlug: 'basic-islamic-knowledge',
      icon: Compass,
      desc: 'Clear, illustrated summary of Wudu, Ghusl, posture rules, Tashahhud, and Dua Qunoot for daily prayers.',
      items: [
        'Method of Wudu & Taharah',
        '5 Daily Salah positions & recitations',
        'Common prayer mistakes and how to avoid them'
      ]
    }
  ];

  return (
    <div className="bg-[#FAF9F5]">
      <InnerPageHero
        metaItems={['Free Learning Library', 'Qaida, Tajweed & Duas', 'Free 3-Day Trial']}
        title="Islamic Learning Resources & Guides"
        description="Request free study guides, Tajweed rules summaries, daily supplications, and Salah reference materials curated by Tuhfat Al-Ilm Academy."
      />

      <div className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Resource Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {resources.map((res, idx) => {
            const IconComp = res.icon;
            return (
              <ScrollReveal key={idx} direction="fade-up" delay={idx * 70}>
                <article className="h-full bg-white rounded-3xl border border-[#E5E2D9] p-7 sm:p-8 flex flex-col justify-between shadow-sm hover:border-[#D9B44A]/50 hover:shadow-md transition-all">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#064E3B] flex items-center justify-center">
                        <IconComp className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-semibold text-[#064E3B]">
                        {res.category}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-[#0F172A]">{res.title}</h2>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{res.desc}</p>

                    <ul className="space-y-2 pt-2 border-t border-[#F1F5F9]">
                      {res.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="text-xs sm:text-sm text-[#334155] flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-4 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('contact', res.title)}
                      className="inline-flex items-center gap-2 py-2.5 px-4 text-xs font-bold text-[#064E3B] bg-[#ECFDF5] hover:bg-[#064E3B] hover:text-white rounded-xl border border-[#A7F3D0] transition-colors cursor-pointer"
                    >
                      <span>Request Free Study Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('courses')}
                      className="inline-flex items-center gap-1 text-xs text-[#475569] hover:text-[#064E3B] font-semibold transition-colors cursor-pointer"
                    >
                      <span>Browse Courses</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Enroll Banner */}
        <ScrollReveal direction="fade-up">
          <div className="relative bg-[#03261C] text-[#FAF9F5] rounded-3xl p-8 sm:p-12 border border-[#D9B44A]/30 shadow-xl text-center max-w-4xl mx-auto space-y-4 overflow-hidden">
            <div className="absolute inset-0 bg-islamic-pattern opacity-35 pointer-events-none" aria-hidden="true" />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D9B44A]/55 to-transparent pointer-events-none" aria-hidden="true" />

            <div className="relative z-10 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold font-serif-title [text-wrap:balance]">
                Want 1-on-1 Guided Lessons with a Certified Teacher?
              </h2>
              <p className="text-sm sm:text-base text-[#E2ECE7] max-w-2xl mx-auto leading-relaxed">
                Our structured courses pair you with a personal instructor to master these guides with direct correction during live online sessions.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3.5 px-7 min-h-[48px] rounded-xl text-sm font-bold text-[#03261C] bg-[#D9B44A] hover:bg-[#E8C96D] shadow-md transition-colors cursor-pointer"
                >
                  <span>Book a Free 3-Day Trial</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3.5 px-7 min-h-[48px] rounded-xl text-sm font-semibold text-[#FAF9F5] border border-[#D9B44A]/40 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span>Explore All Courses</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
