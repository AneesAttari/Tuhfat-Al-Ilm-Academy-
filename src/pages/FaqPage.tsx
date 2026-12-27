import React, { useState } from 'react';
import { FAQS } from '../data/faqs';
import { InnerPageHero } from '../components/InnerPageHero';
import { HelpCircle, ChevronDown, ArrowRight, BookOpen, Phone } from 'lucide-react';
import { PageId } from '../types';

interface FaqPageProps {
  onNavigate?: (page: PageId, extra?: string) => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({ onNavigate }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const filteredFaqs = FAQS.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-[#FAF9F5] min-h-screen">
      <InnerPageHero
        metaItems={['Clear Answers for Parents & Students', 'Male & Female Tutors', 'Free 3-Day Trial']}
        title="Frequently Asked Questions"
        description="Have questions about our online Quran classes, scheduling, certified scholars, or Free 3-Day Trial? Find everything you need right here."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* Search Input */}
        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g. trial, female teachers, schedule, fees)..."
              className="w-full px-5 py-3.5 pl-12 rounded-2xl bg-white border border-[#E5E2D9] text-[#1E2320] text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] focus:border-transparent shadow-sm transition-all"
            />
            <HelpCircle className="w-5 h-5 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
          </div>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3.5">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={index}
                  className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen ? 'border-[#064E3B]/35 shadow-md ring-1 ring-[#064E3B]/15' : 'border-[#E5E2D9] hover:border-[#CBD5E1]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#064E3B] cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="text-base font-semibold text-[#1E2320] leading-snug">
                      {faq.question}
                    </span>
                    <span
                      className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-200 ${
                        isOpen ? 'bg-[#ECFDF5] text-[#064E3B] rotate-180' : 'bg-[#F3F4F6] text-[#6B7280]'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-3 text-sm text-[#4B5563] leading-relaxed border-t border-[#F3F4F6]">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-[#E5E2D9] p-8">
              <p className="text-base font-medium text-[#4B5563] mb-2">No matching questions found.</p>
              <p className="text-xs text-[#6B7280] mb-4">Feel free to message our admissions team directly via WhatsApp or email.</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-semibold text-[#064E3B] underline hover:text-[#043D2E] cursor-pointer"
              >
                Clear search query
              </button>
            </div>
          )}
        </div>

        {/* Call to Action Box */}
        <div className="mt-12 relative bg-[#03261C] rounded-3xl p-8 sm:p-10 text-[#FAF9F5] shadow-xl border border-[#D9B44A]/30 overflow-hidden">
          <div className="absolute inset-0 bg-islamic-pattern opacity-35 pointer-events-none" aria-hidden="true" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D9B44A]/55 to-transparent pointer-events-none" aria-hidden="true" />

          <div className="relative z-10 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif-title tracking-tight mb-3 [text-wrap:balance]">
              Still have questions about our classes?
            </h2>
            <p className="text-[#E2ECE7] text-sm sm:text-base leading-relaxed mb-6">
              Our academic advisors are available 24/7 to guide you through course selection, teacher pairing, and convenient scheduling for your child or yourself.
            </p>
            <div className="flex flex-col sm:flex-row gap-3.5">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D9B44A] hover:bg-[#E8C96D] text-[#03261C] font-bold text-sm transition-colors shadow-md cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Book a Free 3-Day Trial</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <a
                href="https://wa.me/923171503094?text=Assalamu%20Alaikum%2C%20I%20have%20questions%20about%20online%20Quran%20classes%20and%20the%20Free%203-Day%20Trial%20at%20Tuhfat%20Al-Ilm%20Academy."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#D9B44A]/40 hover:bg-white/10 text-[#FAF9F5] font-semibold text-sm transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E8C96D]" aria-hidden="true" />
                <span>WhatsApp Admissions</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
