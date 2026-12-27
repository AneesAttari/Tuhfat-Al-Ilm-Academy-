import React, { useState, useEffect } from 'react';
import { PageId, Course, Announcement, Teacher } from '../types';
import { COURSES as DEFAULT_COURSES } from '../data/courses';
import { DEFAULT_TEACHERS, getStoredTeachers } from '../data/teachers';
import { FAQS } from '../data/faqs';
import { trackEvent } from '../utils/analytics';
import { ScrollReveal } from '../components/ScrollReveal';
import { CourseCard } from '../components/CourseCard';
import { Card3D } from '../components/Card3D';
import { Hero3DStage } from '../components/Hero3DStage';
import { InteractiveHowItWorks } from '../components/InteractiveHowItWorks';
import { PlansSection } from '../components/PlansSection';
import {
  ArrowRight,
  MessageCircle,
  BookOpen,
  GraduationCap,
  Clock,
  Users,
  ShieldCheck,
  Bell,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Award,
  Calendar,
  CheckCircle2,
  Baby,
  UserCheck,
  Mail,
  Phone
} from 'lucide-react';
import heroBackdropImg from '../assets/images/hero_sanctuary_backdrop_1798363055593.jpg';
const mosqueImg = '/images/peaceful_mosque_courtyard.webp';
import { safeGetJson } from '../lib/apiSafe';

const HERO_PATHWAYS = [
  {
    id: 'children' as const,
    label: 'Children (4+)',
    summary: 'Gentle Qaida, Nazra recitation, daily duas, and Islamic manners taught with patience.',
    ctaLabel: 'Children’s Path',
    targetCourse: 'childrens-islamic-education'
  },
  {
    id: 'adults' as const,
    label: 'Adults',
    summary: 'Correct pronunciation, practical Tajweed rules, Quran translation, and daily Fiqh at your pace.',
    ctaLabel: 'Tajweed & Adults',
    targetCourse: 'tajweed'
  },
  {
    id: 'hifz' as const,
    label: 'Hifz Track',
    summary: 'Structured memorization plans with daily Sabaq, Sabqi, and Manzil revision cycles.',
    ctaLabel: 'Hifz Program',
    targetCourse: 'hifz'
  }
];

interface HomePageProps {
  onNavigate: (page: PageId, courseSlugOrName?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [courses, setCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [teachers, setTeachers] = useState<Teacher[]>(getStoredTeachers);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [courseCategoryFilter, setCourseCategoryFilter] = useState<'all' | 'recitation' | 'studies'>('all');
  const [heroPathwayId, setHeroPathwayId] = useState<'children' | 'adults' | 'hifz'>('children');
  const [heroBackdropFailed, setHeroBackdropFailed] = useState(false);

  const activeHeroPathway =
    HERO_PATHWAYS.find((p) => p.id === heroPathwayId) ?? HERO_PATHWAYS[0];

  // Load published courses, teachers, and announcements dynamically from database
  useEffect(() => {
    safeGetJson('/api/courses')
      .then((data) => {
        if (data && data.courses && Array.isArray(data.courses) && data.courses.length > 0) {
          setCourses(data.courses);
        }
      })
      .catch(() => {});

    safeGetJson('/api/teachers')
      .then((data) => {
        if (data && data.teachers && Array.isArray(data.teachers) && data.teachers.length > 0) {
          setTeachers(data.teachers);
        }
      })
      .catch(() => {});

    safeGetJson('/api/announcements')
      .then((data) => {
        if (data && data.announcements && Array.isArray(data.announcements)) {
          setAnnouncements(data.announcements);
        }
      })
      .catch(() => {});
  }, []);

  // Filter courses for concrete exploration
  const filteredCourses = courses.filter((c) => {
    if (courseCategoryFilter === 'recitation') {
      return (
        c.category.toLowerCase().includes('recitation') ||
        c.category.toLowerCase().includes('memorization') ||
        c.category.toLowerCase().includes('tajweed') ||
        c.slug.includes('quran') ||
        c.slug.includes('hifz') ||
        c.slug.includes('tajweed')
      );
    }
    if (courseCategoryFilter === 'studies') {
      return (
        c.category.toLowerCase().includes('curriculum') ||
        c.category.toLowerCase().includes('essentials') ||
        c.category.toLowerCase().includes('spiritual') ||
        c.category.toLowerCase().includes('youth') ||
        c.slug.includes('islamic') ||
        c.slug.includes('islah') ||
        c.slug.includes('dua') ||
        c.slug.includes('children')
      );
    }
    return true;
  });

  // Showcase up to 6 courses on homepage
  const displayedCourses = filteredCourses.slice(0, 6);

  // 6 Top FAQs for the homepage FAQ preview
  const previewFaqs = FAQS.slice(0, 6);

  // Top 3 faculty members to feature
  const featuredTeachers = (teachers.length > 0 ? teachers : DEFAULT_TEACHERS).slice(0, 3);

  const handleScrollToCourses = () => {
    trackEvent('course_cta_click', { page: '/' });
    const target = document.getElementById('featured-courses');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate('courses');
    }
  };

  return (
    <div className="space-y-16 lg:space-y-24 overflow-x-clip">
      {/* 0. Announcement Notice + 1. Hero grouped cleanly so there is no gap above the hero */}
      <div>
      {announcements.length > 0 && (
        <aside aria-label="Announcement" className="bg-[#021E16] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 text-xs text-[#E2ECE7]">
            <div className="flex items-center gap-2.5 min-w-0">
              <Bell className="w-3.5 h-3.5 text-[#D9B44A] shrink-0" aria-hidden="true" />
              <p className="truncate">
                <strong className="text-[#FAF9F5] font-semibold">{announcements[0].title}</strong>
                <span aria-hidden="true" className="mx-2 text-[#D9B44A]">·</span>
                <span className="text-[#D1FAE5]/85">{announcements[0].short_text}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="hidden sm:inline-flex items-center gap-1 font-semibold text-[#E8C96D] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Inquire</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </aside>
      )}

      {/* 1. HERO SECTION: Full-Bleed Deep-Emerald & Golden-Hour Architectural Showcase */}
      <section className="relative bg-[#03261C] text-[#FAF9F5] border-b border-[#D9B44A]/35 overflow-hidden">
        {/* Full-Bleed Architectural Sanctuary Backdrop */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {!heroBackdropFailed && (
            <img
              src={heroBackdropImg}
              alt=""
              className="w-full h-full object-cover object-center scale-[1.01]"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setHeroBackdropFailed(true)}
            />
          )}
          {/* Measured emerald contrast scrim keeping golden mashrabiya light visible on the right */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#021E16]/90 via-[#03261C]/82 to-[#021A13]/94 lg:bg-gradient-to-r lg:from-[#021E16]/96 lg:via-[#03261C]/82 lg:to-[#03261C]/52" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D9B44A]/45 to-transparent" />
        </div>

        {/* Main Hero Split Container */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 lg:pt-16 pb-10 sm:pb-12 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Editorial Content Column */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5 sm:space-y-6 text-center lg:text-left">
              {/* Sacred Invocation & Unboxed Academy Line */}
              <div className="space-y-2">
                <p className="font-arabic text-[#E8C96D] text-lg sm:text-xl tracking-wide select-none">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-medium text-[#D1FAE5]/85">
                  <span>Online Quran Academy</span>
                  <span aria-hidden="true" className="text-[#D9B44A]">·</span>
                  <span>Live 1-on-1 Classes</span>
                  <span aria-hidden="true" className="text-[#D9B44A]">·</span>
                  <span>Worldwide</span>
                </div>
              </div>

              {/* Expressive Display Headline */}
              <h1 className="font-serif-title font-bold text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.1] tracking-[0.01em] text-[#FAF9F5] [text-wrap:balance]">
                <span className="block">Learn the Quran.</span>
                <span className="block text-[#E8C96D] mt-1">Understand Islam.</span>
              </h1>

              {/* Clear Value Proposition */}
              <p className="text-sm sm:text-base lg:text-lg text-[#E2ECE7] leading-relaxed max-w-[58ch] mx-auto lg:mx-0">
                Personalised 1-on-1 lessons in Tajweed, Nazra, Hifz, and Islamic Studies for children and adults — taught patiently by certified Huffaz and scholars across global time zones.
              </p>

              {/* Focused CTA Cluster */}
              <div className="pt-1 space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="btn-tactile inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] text-sm font-bold text-[#03261C] bg-[#D9B44A] hover:bg-[#E6C667] active:bg-[#C9A23A] rounded-xl shadow-[0_12px_28px_-8px_rgba(217,180,74,0.45)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#03261C] whitespace-nowrap shrink-0"
                  >
                    <span>Book a Free 3-Day Trial</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <a
                    href="https://wa.me/923171503094?text=Assalamu%20Alaikum%2C%20I%20would%20like%20to%20inquire%20about%20online%20classes%20at%20Tuhfat%20Al-Ilm%20Academy."
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('whatsapp_click', { page: '/' })}
                    className="btn-tactile inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm font-semibold text-[#FAF9F5] bg-white/10 hover:bg-white/16 border border-white/25 hover:border-[#D9B44A]/60 rounded-xl backdrop-blur-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#03261C] whitespace-nowrap shrink-0"
                    aria-label="Contact Tuhfat Al-Ilm Academy on WhatsApp (opens in new tab)"
                  >
                    <MessageCircle className="w-4 h-4 text-[#6EE7B7]" aria-hidden="true" />
                    <span>WhatsApp Admissions</span>
                  </a>
                </div>

                <div className="flex items-center justify-center lg:justify-start">
                  <button
                    type="button"
                    onClick={handleScrollToCourses}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#E8C96D] hover:text-white transition-colors py-1 cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="underline underline-offset-4">View 9 Courses &amp; Syllabus &rarr;</span>
                  </button>
                </div>
              </div>

              {/* Interactive Quick-Path Selector (Segmented Control — zero static pills) */}
              <div className="pt-3 border-t border-white/12 max-w-xl mx-auto lg:mx-0 w-full">
                <div
                  role="tablist"
                  aria-label="Choose a learning pathway"
                  className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-[#021A13]/75 border border-white/15 w-full sm:w-auto"
                >
                  {HERO_PATHWAYS.map((pathway) => {
                    const isActive = pathway.id === heroPathwayId;
                    return (
                      <button
                        key={pathway.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setHeroPathwayId(pathway.id)}
                        className={`px-2 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] text-center ${
                          isActive
                            ? 'bg-[#D9B44A] text-[#03261C] shadow-xs'
                            : 'text-[#D1FAE5]/85 hover:text-white hover:bg-white/8'
                        }`}
                      >
                        {pathway.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-center sm:text-left">
                  <p className="text-xs sm:text-[13px] text-[#E2ECE7]/90 leading-relaxed max-w-md mx-auto sm:mx-0">
                    {activeHeroPathway.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('course-detail', activeHeroPathway.targetCourse)}
                    className="inline-flex items-center justify-center sm:justify-start gap-1 text-xs font-semibold text-[#E8C96D] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{activeHeroPathway.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Arched Editorial Portrait Frame */}
            <div className="lg:col-span-5 flex items-stretch justify-center">
              <Hero3DStage onExploreCourses={handleScrollToCourses} />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Highlight Strip Anchoring the Hero Base */}
        <div className="relative border-t border-white/12 bg-[#021A13]/72 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <dl className="grid grid-cols-2 lg:grid-cols-4">
              <div className="py-4 sm:py-5 pr-4 lg:pr-6 border-b border-r lg:border-b-0 border-white/10">
                <dt className="text-xs text-[#A7F3D0]/80 font-medium">Structured Curriculum</dt>
                <dd className="mt-0.5 text-lg sm:text-xl font-bold text-[#FAF9F5] tabular-nums">9 Courses</dd>
              </div>
              <div className="py-4 sm:py-5 pl-4 lg:px-6 border-b lg:border-b-0 lg:border-r border-white/10">
                <dt className="text-xs text-[#A7F3D0]/80 font-medium">Individual Focus</dt>
                <dd className="mt-0.5 text-lg sm:text-xl font-bold text-[#FAF9F5] tabular-nums">1-on-1 Live</dd>
              </div>
              <div className="py-4 sm:py-5 pr-4 lg:px-6 border-r border-white/10">
                <dt className="text-xs text-[#A7F3D0]/80 font-medium">Qualified Faculty</dt>
                <dd className="mt-0.5 text-lg sm:text-xl font-bold text-[#FAF9F5]">Male &amp; Female</dd>
              </div>
              <div className="py-4 sm:py-5 pl-4 lg:pl-6">
                <dt className="text-xs text-[#A7F3D0]/80 font-medium">Flexible Time Zones</dt>
                <dd className="mt-0.5 text-lg sm:text-xl font-bold text-[#FAF9F5]">USA · UK · Gulf</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
      </div>

      {/* 2. LEARNING PATHWAYS: CONCRETE TEACHING OPTIONS FOR CHILDREN & ADULTS (Nielsen Norman Group Principle) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="fade-up">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="text-xs font-semibold text-[#064E3B] tracking-wide">
              Tailored Instruction
            </span>
            <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1.5 tracking-tight [text-wrap:balance]">
              Learning Options for Children &amp; Adults
            </h2>
            <p className="text-sm sm:text-base text-[#475569] mt-2">
              Teaching methods, class paces, and schedules are specifically adapted for every age group and starting level.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Children Pathway */}
          <ScrollReveal direction="fade-up" delay={0}>
            <Card3D tiltOptions={{ maxTilt: 5, scale: 1.015 }} className="h-full">
              <div className="h-full bg-white rounded-2xl p-6 sm:p-7 border border-[#E2E8F0] shadow-xs hover:border-[#D9B44A]/40 flex flex-col justify-between transition-colors">
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] text-[#064E3B] border border-[#A7F3D0] flex items-center justify-center [transform:translateZ(12px)] shadow-xs">
                    <Baby className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">Programs for Children (Ages 4+)</h3>
                    <p className="text-xs font-semibold text-[#064E3B] mt-0.5">Patient, Engaging &amp; Step-by-Step</p>
                  </div>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Young learners begin with basic Arabic letter recognition and Makharij through the Qaida, moving steadily toward fluent Nazra Quran recitation with daily duas and Islamic manners (Adaab).
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#334155] pt-1">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>Gentle, encouraging guidance tailored to young attention spans</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>Daily Sunnah duas, Kalimahs, and practical Islamic morals</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>Regular feedback shared directly with parents</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-6 mt-6 border-t border-[#F1F5F9]">
                  <button
                    type="button"
                    onClick={() => onNavigate('course-detail', 'childrens-islamic-education')}
                    className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl text-xs sm:text-sm font-semibold text-[#064E3B] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] transition-colors cursor-pointer"
                  >
                    <span>Explore Children’s Curriculum</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Card3D>
          </ScrollReveal>

          {/* Adult Learners Pathway */}
          <ScrollReveal direction="fade-up" delay={120}>
            <Card3D tiltOptions={{ maxTilt: 5, scale: 1.015 }} className="h-full">
              <div className="h-full bg-white rounded-2xl p-6 sm:p-7 border border-[#E2E8F0] shadow-xs hover:border-[#D9B44A]/40 flex flex-col justify-between transition-colors">
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] flex items-center justify-center [transform:translateZ(12px)] shadow-xs">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">Programs for Adult Learners</h3>
                    <p className="text-xs font-semibold text-[#1E40AF] mt-0.5">Flexible, Respectful &amp; Thorough</p>
                  </div>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Adult brothers and sisters can correct their recitation pronunciation, master Tajweed rules, memorize Surahs, or study Quran translation with contextual meaning at convenient times.
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#334155] pt-1">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>Tajweed correction for clear, melodious recitation in Salah</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>Quran Translation &amp; essential Fiqh of daily worship</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>Flexible morning or evening schedules aligned with work routines</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-6 mt-6 border-t border-[#F1F5F9]">
                  <button
                    type="button"
                    onClick={() => onNavigate('course-detail', 'tajweed')}
                    className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl text-xs sm:text-sm font-semibold text-[#1E40AF] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] transition-colors cursor-pointer"
                  >
                    <span>Explore Tajweed &amp; Adult Courses</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Card3D>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. FEATURED COURSES SHOWCASE: ACTUAL CURRICULUM PROGRAMS */}
      <section id="featured-courses" className="bg-white py-14 sm:py-16 border-y border-[#E5E2D9] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="fade-up">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold text-[#064E3B] tracking-wide">
                  Authentic Curriculum
                </span>
                <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1 tracking-tight [text-wrap:balance]">
                  Featured Quran &amp; Islamic Courses
                </h2>
                <p className="text-sm text-[#475569] mt-1 max-w-xl">
                  Each program is taught one-to-one with structured lesson plans and measurable milestones.
                </p>
              </div>

              {/* Functional interactive category tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F1F5F9] rounded-xl self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setCourseCategoryFilter('all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    courseCategoryFilter === 'all'
                      ? 'bg-white text-[#064E3B] font-bold shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  All Programs
                </button>
                <button
                  type="button"
                  onClick={() => setCourseCategoryFilter('recitation')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    courseCategoryFilter === 'recitation'
                      ? 'bg-white text-[#064E3B] font-bold shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  Quran &amp; Tajweed
                </button>
                <button
                  type="button"
                  onClick={() => setCourseCategoryFilter('studies')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    courseCategoryFilter === 'studies'
                      ? 'bg-white text-[#064E3B] font-bold shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  Islamic Studies
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Grid of Actual Course Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
            {displayedCourses.map((course, index) => (
              <ScrollReveal key={course.id} direction="fade-up" delay={(index % 3) * 80}>
                <CourseCard
                  course={course}
                  onNavigate={onNavigate}
                  priority={index < 3}
                  index={index}
                />
              </ScrollReveal>
            ))}
          </div>

          {/* Link to view all 9 courses */}
          <ScrollReveal direction="fade-up" delay={150}>
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#064E3B] hover:text-[#043D2E] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-xl transition-colors cursor-pointer"
              >
                <span>View All 9 Academy Programs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. HOW ONLINE LEARNING WORKS: INTERACTIVE 4-STEP VISUAL EXPERIENCE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="fade-up">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="text-xs font-semibold text-[#064E3B] tracking-wide">
              Guided 4-Step Process
            </span>
            <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1.5 tracking-tight [text-wrap:balance]">
              How Online Classes Work
            </h2>
            <p className="text-sm sm:text-base text-[#475569] mt-2">
              From your initial inquiry to regular lessons, beginning your education with us is simple, guided, and interactive.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal direction="fade-up" delay={60}>
          <InteractiveHowItWorks onNavigate={onNavigate} />
        </ScrollReveal>
      </section>

      {/* 5. FACULTY TRANSPARENCY: MEET OUR QUALIFIED TEACHERS (Real Faculty from Data) */}
      <section className="bg-white py-14 sm:py-16 border-y border-[#E5E2D9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="fade-up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-semibold text-[#064E3B] tracking-wide">
                  Verified Faculty
                </span>
                <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1 tracking-tight [text-wrap:balance]">
                  Qualified Teachers &amp; Scholars
                </h2>
                <p className="text-sm text-[#475569] mt-1 max-w-xl">
                  Our instructors are certified Huffaz, Qaris, and Islamic Scholars with years of structured online teaching experience.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('teachers')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#064E3B] hover:text-[#043D2E] cursor-pointer self-start sm:self-auto"
              >
                <span>View Full Faculty Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </ScrollReveal>

          {/* 3 Real Instructors from verified teachers.ts */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {featuredTeachers.map((teacher, idx) => (
              <ScrollReveal key={teacher.id || idx} direction="fade-up" delay={idx * 90}>
                <Card3D tiltOptions={{ maxTilt: 5, scale: 1.015 }} className="h-full">
                  <article className="h-full bg-[#FAF9F5] p-6 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-[#D9B44A]/40 flex flex-col justify-between transition-colors">
                    <div className="space-y-3">
                      <div className="w-12 h-12 rounded-xl bg-[#ECFDF5] text-[#064E3B] border border-[#A7F3D0] flex items-center justify-center font-bold text-base [transform:translateZ(10px)] shadow-xs">
                        {teacher.name.split(' ').slice(1, 3).map((n) => n[0]).join('') || 'TI'}
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-[#0F172A]">{teacher.name}</h3>
                        <p className="text-xs font-semibold text-[#064E3B]">{teacher.role}</p>
                      </div>

                      <div className="space-y-1.5 pt-1 text-xs text-[#475569]">
                        <div className="flex items-center gap-2">
                          <Award className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                          <span>{teacher.qualification}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                          <span>{teacher.experience}</span>
                        </div>
                      </div>

                      <p className="text-xs text-[#64748B] leading-relaxed pt-2 border-t border-[#E5E2D9]">
                        {teacher.desc}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#E5E2D9] flex items-center justify-between text-xs text-[#64748B]">
                      <span className="font-medium text-[#064E3B]">{teacher.specialty.split(',')[0]}</span>
                      <span>1-on-1 Classes</span>
                    </div>
                  </article>
                </Card3D>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5B. PLANS & TUITION (Simple, editable monthly 1-on-1 plans) */}
      <PlansSection onNavigate={onNavigate} />

      {/* 6. ABOUT THE ACADEMY (Institutional Mission & Respectful Atmosphere) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <ScrollReveal direction="fade-right">
              <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] shadow-md bg-white p-2">
                <img
                  src={mosqueImg}
                  alt="A peaceful mosque courtyard in soft natural daylight representing the serene environment of Tuhfat Al-Ilm Academy."
                  width={600}
                  height={450}
                  className="w-full h-auto aspect-[4/3] object-cover rounded-xl"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <ScrollReveal direction="fade-left" delay={50}>
              <span className="text-xs font-semibold text-[#064E3B] tracking-wide">
                Institutional Mission
              </span>
              <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1 [text-wrap:balance]">
                Dedicated to Authentic Quranic Knowledge from Home
              </h2>
            </ScrollReveal>

            <ScrollReveal direction="fade-left" delay={120}>
              <p className="text-base text-[#334155] leading-relaxed">
                Tuhfat Al-Ilm Academy is an online Islamic academy founded to make structured Quranic reading, Tajweed, and foundational Islamic understanding accessible to families across the globe.
              </p>
            </ScrollReveal>

            <ScrollReveal direction="fade-left" delay={180}>
              <p className="text-sm text-[#475569] leading-relaxed">
                We believe learning the Holy Quran requires patience, individualized feedback, and reverence. Whether a child is learning to connect Arabic letters for the first time or an adult is perfecting their recitation rhythm, our instructors ensure every lesson is conducted with gentleness and academic rigour.
              </p>
            </ScrollReveal>

            <ScrollReveal direction="fade-left" delay={240}>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-[#064E3B] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-xl transition-colors cursor-pointer"
                >
                  <span>Learn More About the Academy</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS PREVIEW (Accessible Accordion) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="fade-up">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-semibold text-[#064E3B] tracking-wide">
              Common Questions
            </span>
            <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1.5 tracking-tight [text-wrap:balance]">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#475569] mt-2">
              Straightforward answers to common questions about class setup, schedules, and learning methods.
            </p>
          </div>
        </ScrollReveal>

        <div className="space-y-3">
          {previewFaqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <ScrollReveal key={idx} direction="fade-up" delay={idx * 60}>
                <div className="border border-[#E2E8F0] rounded-2xl bg-white overflow-hidden transition-colors">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full text-left p-5 min-h-[52px] flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#0F172A] hover:bg-[#FAF9F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${idx}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <HelpCircle className="w-4 h-4 text-[#064E3B] shrink-0" aria-hidden="true" />
                      <span>{faq.question}</span>
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-[#064E3B] shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-[#94A3B8] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-answer-${idx}`}
                      className="p-5 pt-0 text-sm text-[#475569] leading-relaxed bg-[#FAF9F5]/40 border-t border-[#E2E8F0]/60"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        <ScrollReveal direction="fade-up" delay={120}>
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => onNavigate('faq')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#064E3B] hover:underline cursor-pointer min-h-[44px]"
            >
              <span>View All Academy FAQs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </ScrollReveal>
      </section>

      {/* 8. FINAL ENROLLMENT & CONTACT SECTION (Matched to Hero Deep-Emerald & Antique Gold) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <ScrollReveal direction="zoom-in" duration={600}>
          <div className="relative overflow-hidden bg-[#03261C] border border-[#D9B44A]/35 text-[#FAF9F5] rounded-3xl p-8 sm:p-12 text-center shadow-xl space-y-6">
            <div className="absolute inset-0 bg-islamic-pattern opacity-40 pointer-events-none" aria-hidden="true" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#021E16]/75 to-[#021A13]/90 pointer-events-none" aria-hidden="true" />

            <div className="relative space-y-6">
              <span className="text-xs tracking-wide text-[#E8C96D] font-semibold">
                Begin Your Studies
              </span>
              <h2 className="font-serif-title text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#FAF9F5] max-w-2xl mx-auto [text-wrap:balance]">
                Ready to Begin Your Quran and Islamic Studies?
              </h2>
              <p className="text-sm sm:text-base text-[#E2ECE7] max-w-xl mx-auto leading-relaxed">
                Start with a Free 3-Day Trial to meet your teacher, evaluate your current level, and choose weekly class times that fit your family.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] text-sm font-bold text-[#03261C] bg-[#D9B44A] hover:bg-[#E6C667] rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96D]"
                >
                  <span>Book a Free 3-Day Trial</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="https://wa.me/923171503094?text=Assalamu%20Alaikum%2C%20I%20would%20like%20to%20book%20a%20Free%203-Day%20Trial%20at%20Tuhfat%20Al-Ilm%20Academy."
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { page: '/' })}
                  className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm font-semibold text-[#FAF9F5] bg-white/10 hover:bg-white/16 border border-white/25 hover:border-[#D9B44A]/60 rounded-xl transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="Direct WhatsApp inquiry with admissions (opens in new tab)"
                >
                  <MessageCircle className="w-4 h-4 text-[#6EE7B7]" />
                  <span>WhatsApp Admissions</span>
                </a>
              </div>

              {/* Direct Verified Contact Coordinates */}
              <div className="pt-4 border-t border-white/12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#D1FAE5]/90">
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-[#D9B44A]" />
                  <span>+92 309 6794698</span>
                </span>
                <span aria-hidden="true" className="text-[#D9B44A]">·</span>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#D9B44A]" />
                  <span>tuhfatalilmacademy@gmail.com</span>
                </span>
                <span aria-hidden="true" className="text-[#D9B44A]">·</span>
                <span>Online Classes Worldwide</span>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
