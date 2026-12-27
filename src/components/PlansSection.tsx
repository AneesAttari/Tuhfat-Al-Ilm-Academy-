import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageId } from '../types';
import { TUITION_PLANS, SIBLING_DISCOUNT_NOTE, PLAN_BILLING_NOTE, TuitionPlan } from '../data/plans';
import { ScrollReveal } from './ScrollReveal';
import { trackEvent } from '../utils/analytics';

interface PlansSectionProps {
  onNavigate: (page: PageId, courseSlugOrName?: string) => void;
}

export const PlansSection: React.FC<PlansSectionProps> = ({ onNavigate }) => {
  const handleSelectPlan = (plan: TuitionPlan) => {
    trackEvent('plan_selected', { plan: plan.id, price_usd: plan.priceUsd });
    const planLabel = `${plan.name} Plan (${plan.frequency}, $${plan.priceUsd}/month)`;
    onNavigate('contact', `plan:${planLabel}`);
  };

  return (
    <section id="tuition-plans" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
      <ScrollReveal direction="fade-up">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs font-semibold text-[#064E3B] tracking-wide">
            Simple Monthly Tuition
          </span>
          <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1.5 tracking-tight [text-wrap:balance]">
            Transparent 1-on-1 Class Plans
          </h2>
          <p className="text-sm sm:text-base text-[#475569] mt-2">
            Every plan begins with a Free 3-Day Trial—meet your teacher and confirm your schedule before paying anything.
          </p>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
        {TUITION_PLANS.map((plan, idx) => {
          const isRecommended = Boolean(plan.recommended);
          return (
            <ScrollReveal key={plan.id} direction="fade-up" delay={idx * 70}>
              <article
                className={`relative h-full rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all ${
                  isRecommended
                    ? 'bg-[#03261C] text-[#FAF9F5] border border-[#D9B44A]/55 shadow-xl overflow-hidden'
                    : 'bg-white text-[#0F172A] border border-[#E5E2D9] shadow-sm hover:border-[#D9B44A]/50 hover:shadow-md'
                }`}
              >
                {isRecommended && (
                  <>
                    <div
                      className="absolute inset-0 bg-islamic-pattern opacity-30 pointer-events-none"
                      aria-hidden="true"
                    />
                    <div
                      className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D9B44A]/70 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />
                  </>
                )}

                <div className="relative z-10 space-y-5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className={isRecommended ? 'text-[#E8C96D]' : 'text-[#064E3B]'}>
                        {plan.frequency}
                      </span>
                      {isRecommended && (
                        <span className="text-[#D1FAE5]/90">Most Chosen</span>
                      )}
                    </div>
                    <h3 className={`text-xl font-bold font-serif-title ${isRecommended ? 'text-[#FAF9F5]' : 'text-[#0F172A]'}`}>
                      {plan.name}
                    </h3>
                    <p className={`text-xs sm:text-sm leading-relaxed ${isRecommended ? 'text-[#E2ECE7]' : 'text-[#475569]'}`}>
                      {plan.summary}
                    </p>
                  </div>

                  <div className={`py-4 border-y ${isRecommended ? 'border-white/15' : 'border-[#E5E2D9]'}`}>
                    <div className="flex items-baseline gap-1.5">
                      <span className={`text-4xl font-bold font-serif-title tabular-nums ${isRecommended ? 'text-[#E8C96D]' : 'text-[#03261C]'}`}>
                        ${plan.priceUsd}
                      </span>
                      <span className={`text-xs font-medium ${isRecommended ? 'text-[#D1FAE5]/85' : 'text-[#64748B]'}`}>
                        / month
                      </span>
                    </div>
                    <p className={`mt-1 text-xs tabular-nums ${isRecommended ? 'text-[#D1FAE5]/80' : 'text-[#64748B]'}`}>
                      {plan.classesPerMonth} classes · {plan.sessionLength} each
                    </p>
                  </div>

                  <ul className="space-y-2.5 text-xs sm:text-sm">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${isRecommended ? 'text-[#E8C96D]' : 'text-[#059669]'}`}
                          aria-hidden="true"
                        />
                        <span className={isRecommended ? 'text-[#E2ECE7]' : 'text-[#334155]'}>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 pt-7 mt-auto">
                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    className={`btn-tactile w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 min-h-[48px] rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                      isRecommended
                        ? 'bg-[#D9B44A] hover:bg-[#E8C96D] text-[#03261C] shadow-md'
                        : 'bg-[#064E3B] hover:bg-[#043D2E] text-white shadow-xs'
                    }`}
                  >
                    <span>Start Free 3-Day Trial</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Quiet Unboxed Reassurance Line */}
      <ScrollReveal direction="fade-up" delay={140}>
        <div className="mt-8 text-center space-y-1.5">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-[#064E3B]">
            <span>{SIBLING_DISCOUNT_NOTE}</span>
            <span aria-hidden="true" className="text-[#D9B44A]">·</span>
            <span>No credit card for trial</span>
            <span aria-hidden="true" className="text-[#D9B44A]">·</span>
            <span>Flexible rescheduling</span>
          </div>
          <p className="text-xs text-[#64748B] max-w-2xl mx-auto">
            {PLAN_BILLING_NOTE}
          </p>
        </div>
      </ScrollReveal>
    </section>
  );
};
