import React, { useState, useEffect, useMemo } from 'react';
import { Course, PageId } from '../types';
import { COURSES as DEFAULT_COURSES } from '../data/courses';
import { CourseCard } from '../components/CourseCard';
import { InnerPageHero } from '../components/InnerPageHero';
import { ScrollReveal } from '../components/ScrollReveal';
import { trackEvent } from '../utils/analytics';
import { safeGetJson } from '../lib/apiSafe';
import {
  Search,
  BookOpen,
  ArrowRight,
  MessageCircle,
  X,
  Filter
} from 'lucide-react';

interface CoursesPageProps {
  onNavigate: (page: PageId, courseSlugOrName?: string) => void;
}

export const CoursesPage: React.FC<CoursesPageProps> = ({ onNavigate }) => {
  const [courses, setCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(false);

  // Fetch dynamically published courses from the database if available
  useEffect(() => {
    setLoading(true);
    safeGetJson('/api/courses')
      .then((data) => {
        if (data && data.courses && Array.isArray(data.courses) && data.courses.length > 0) {
          setCourses(data.courses);
        }
      })
      .catch(() => {
        // Graceful fallback to DEFAULT_COURSES
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Compute unique categories
  const categories = useMemo(() => {
    const cats = ['All'];
    courses.forEach((c) => {
      if (c.category && !cats.includes(c.category)) {
        cats.push(c.category);
      }
    });
    return cats;
  }, [courses]);

  // Filter courses by search query and category
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesCategory = selectedCategory.toLowerCase() === 'all' || course.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        course.name.toLowerCase().includes(q) ||
        course.shortDesc.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        (course.whatYouLearn && course.whatYouLearn.some((w) => w.toLowerCase().includes(q)));
      return matchesCategory && matchesSearch;
    });
  }, [courses, selectedCategory, searchQuery]);

  return (
    <div className="space-y-12 lg:space-y-16 pb-20">
      {/* 1. UNIFIED DEEP-EMERALD HERO HEADER */}
      <InnerPageHero
        metaItems={['9 Structured Courses', '1-on-1 Live Classes', 'Free 3-Day Trial']}
        title={
          <>
            Our Certified <span className="text-[#E8C96D]">Online Courses</span>
          </>
        }
        description="Explore structured 1-on-1 Quran and Islamic Studies programs designed for children, beginners, and adults across global time zones."
      >
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#D1FAE5]/90 pt-1">
          <span>Male &amp; Female Teachers</span>
          <span aria-hidden="true" className="text-[#D9B44A]">·</span>
          <span>Flexible Schedules</span>
          <span aria-hidden="true" className="text-[#D9B44A]">·</span>
          <span>Personalised Pace</span>
        </div>
      </InnerPageHero>

      {/* 2. COURSES DIRECTORY CONTROLS (Search & Filter) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses by name or topic..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl text-sm border border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#064E3B] focus:border-[#064E3B] transition-all bg-[#FAF9F5]/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#94A3B8] hover:text-[#334155] rounded-md"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Results Counter */}
            <div className="flex items-center gap-3 self-center sm:self-auto">
              <div className="text-xs sm:text-sm font-semibold text-[#64748B] flex items-center gap-1.5">
                <span>Showing</span>
                <span className="font-bold text-[#064E3B] tabular-nums">{filteredCourses.length}</span>
                <span>of {courses.length} courses</span>
              </div>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="pt-2 border-t border-[#F1F5F9] flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <span className="text-xs font-semibold text-[#94A3B8] shrink-0 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Category:</span>
            </span>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#064E3B] text-white shadow-xs'
                      : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#E2E8F0]/70'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. ALL 9 COURSE CARDS GRID (Reference Layout: faizanonline.net/courses style) */}
        {filteredCourses.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
            {filteredCourses.map((course, index) => (
              <ScrollReveal
                key={course.id}
                direction="fade-up"
                delay={Math.min((index % 3) * 100, 300)}
              >
                <CourseCard
                  course={course}
                  onNavigate={onNavigate}
                  priority={index < 3}
                  index={index}
                />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          /* Empty Search State */
          <div className="mt-12 text-center py-16 bg-white rounded-3xl border border-[#E2E8F0] p-8 max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] text-[#064E3B] flex items-center justify-center mx-auto">
              <BookOpen className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-[#0F172A]">No courses found</h3>
            <p className="text-sm text-[#64748B]">
              No courses matched your query &ldquo;{searchQuery}&rdquo;. Try another term or reset your category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-[#064E3B] bg-[#ECFDF5] hover:bg-[#D1FAE5] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* 4. ADMISSIONS ADVISORY & FREE 3-DAY TRIAL BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="fade-up">
          <div className="relative overflow-hidden bg-[#03261C] border border-[#D9B44A]/35 text-[#FAF9F5] rounded-3xl p-8 sm:p-12 shadow-xl">
            <div className="absolute inset-0 bg-islamic-pattern opacity-40 pointer-events-none" aria-hidden="true" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#021E16]/90 via-[#03261C]/82 to-[#021A13]/85 pointer-events-none" aria-hidden="true" />

            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="text-xs font-semibold tracking-wide text-[#E8C96D]">
                Free 3-Day Trial Evaluation
              </span>
              <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#FAF9F5] tracking-tight [text-wrap:balance]">
                Not sure which course is right for you or your child?
              </h2>
              <p className="text-sm sm:text-base text-[#E2ECE7] leading-relaxed">
                Start with a Free 3-Day Trial. Our certified instructors will evaluate current recitation,
                discuss your learning goals, and recommend the right curriculum plan with zero commitment.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('trial_click', { source: 'courses_page' });
                    onNavigate('contact');
                  }}
                  className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3 px-7 text-sm font-bold text-[#03261C] bg-[#D9B44A] hover:bg-[#E6C667] rounded-xl shadow transition-colors cursor-pointer"
                >
                  <span>Book a Free 3-Day Trial</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={`https://wa.me/923171503094?text=${encodeURIComponent(
                    'Assalamu Alaikum, I would like guidance on choosing the right course and booking a Free 3-Day Trial at Tuhfat Al-Ilm Academy.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3 px-6 text-sm font-semibold text-[#FAF9F5] bg-white/10 hover:bg-white/16 border border-white/25 hover:border-[#D9B44A]/60 rounded-xl transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#6EE7B7]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
