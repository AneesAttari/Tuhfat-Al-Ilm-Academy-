import React, { useState, useEffect } from 'react';
import { PageId, Teacher } from '../types';
import { ScrollReveal } from '../components/ScrollReveal';
import { Card3D } from '../components/Card3D';
import { InnerPageHero } from '../components/InnerPageHero';
import { GraduationCap, Award, Heart, ArrowRight, UserCheck, MessageCircle } from 'lucide-react';
import { getStoredTeachers, saveStoredTeachers } from '../data/teachers';

interface TeachersPageProps {
  onNavigate: (page: PageId, courseSlugOrName?: string) => void;
}

/** Formats names like "Qari Muhammad Anees" -> "Qari Anees" so buttons stay distinct. */
const shortTeacherName = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]} ${parts[parts.length - 1]}`;
  }
  return name.trim();
};

export const TeachersPage: React.FC<TeachersPageProps> = ({ onNavigate }) => {
  const [teachers, setTeachers] = useState<Teacher[]>(getStoredTeachers);

  useEffect(() => {
    setTeachers(getStoredTeachers());

    fetch('/api/teachers')
      .then((res) => {
        if (!res.ok) return null;
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return null;
        return res.json();
      })
      .then((data) => {
        if (data && data.teachers && Array.isArray(data.teachers) && data.teachers.length > 0) {
          setTeachers(data.teachers);
          saveStoredTeachers(data.teachers);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-[#FAF9F5]">
      <InnerPageHero
        metaItems={['Certified & Vetted Faculty', 'Male & Female Tutors', 'Free 3-Day Trial']}
        title="Our Qualified Teachers & Scholars"
        description="At Tuhfat Al-Ilm Academy, our instructors are certified Huffaz, Qaris, and Islamic Scholars chosen for their academic rigour, patience, and commitment to individual student progress."
      />

      <div className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Teacher Qualifications Standards */}
        <ScrollReveal direction="fade-up" delay={60}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-7 sm:p-8 rounded-3xl border border-[#E5E2D9] shadow-sm">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#064E3B] flex items-center justify-center">
                <Award className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-bold text-[#0F172A] text-base">Certified Sanad &amp; Ijazah</h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Instructors hold authentic chains of recitation and formal certification from reputable Islamic institutions.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#064E3B] flex items-center justify-center">
                <UserCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-bold text-[#0F172A] text-base">Dedicated Female Tutors</h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Qualified female Quran tutors available upon request for sisters, young girls, and young children.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#064E3B] flex items-center justify-center">
                <Heart className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-bold text-[#0F172A] text-base">Patient 1-on-1 Pedagogy</h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Gentle, encouraging environment designed to build confidence in learners of all age groups and backgrounds.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Faculty Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {teachers.filter((t) => t.active !== false).map((t, idx) => (
            <ScrollReveal key={t.id || idx} direction="fade-up" delay={idx * 80}>
              <Card3D tiltOptions={{ maxTilt: 5, scale: 1.015 }} className="h-full">
                <div className="h-full bg-white rounded-3xl border border-[#E5E2D9] hover:border-[#D9B44A]/50 p-7 flex flex-col justify-between shadow-sm hover:shadow-xl transition-all">
                  <div className="space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#03261C] text-[#FAF9F5] flex items-center justify-center font-serif-title font-bold text-xl shadow-md overflow-hidden shrink-0 [transform:translateZ(14px)]">
                      {t.photoUrl ? (
                        <img src={t.photoUrl} alt={t.name} width={56} height={56} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <span>{t.name.split(' ')[1]?.[0] || t.name[0] || 'Q'}</span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-[#0F172A]">{t.name}</h3>
                      <span className="text-xs font-semibold text-[#064E3B] block mt-0.5">{t.role}</span>
                    </div>

                    <div className="space-y-2 text-xs text-[#475569] bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E5E2D9] [transform:translateZ(8px)]">
                      <p className="flex items-center gap-1.5 font-medium">
                        <GraduationCap className="w-4 h-4 text-[#064E3B] shrink-0" aria-hidden="true" />
                        <span>{t.qualification}</span>
                      </p>
                      <p className="flex items-center gap-1.5 font-medium">
                        <Award className="w-4 h-4 text-[#B45309] shrink-0" aria-hidden="true" />
                        <span>{t.experience}</span>
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{t.desc}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#F1F5F9]">
                    <button
                      type="button"
                      onClick={() => onNavigate('contact')}
                      className="btn-tactile w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold text-[#064E3B] bg-[#ECFDF5] hover:bg-[#064E3B] hover:text-white rounded-xl border border-[#A7F3D0] transition-all cursor-pointer shadow-xs"
                    >
                      <span>Request Class with {shortTeacherName(t.name)}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </Card3D>
            </ScrollReveal>
          ))}
        </div>

        {/* CTA Box */}
        <ScrollReveal direction="fade-up">
          <div className="relative bg-[#03261C] text-[#FAF9F5] rounded-3xl p-8 sm:p-12 text-center max-w-4xl mx-auto space-y-4 shadow-xl border border-[#D9B44A]/30 overflow-hidden">
            <div className="absolute inset-0 bg-islamic-pattern opacity-35 pointer-events-none" aria-hidden="true" />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D9B44A]/55 to-transparent pointer-events-none" aria-hidden="true" />

            <div className="relative z-10 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold font-serif-title [text-wrap:balance]">
                Experience 1-on-1 Classes with Our Instructors
              </h2>
              <p className="text-sm sm:text-base text-[#E2ECE7] max-w-2xl mx-auto leading-relaxed">
                Start with a Free 3-Day Trial across any timezone worldwide with zero commitment or upfront payment.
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
                <a
                  href="https://wa.me/923171503094"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3.5 px-7 min-h-[48px] rounded-xl text-sm font-semibold text-[#FAF9F5] border border-[#D9B44A]/40 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#E8C96D]" aria-hidden="true" />
                  <span className="tabular-nums">WhatsApp +92 317 1503094</span>
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
