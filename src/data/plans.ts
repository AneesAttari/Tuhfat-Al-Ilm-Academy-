export interface TuitionPlan {
  id: string;
  name: string;
  frequency: string;
  classesPerMonth: number;
  sessionLength: string;
  /** Edit this number anytime to update your displayed monthly rate. */
  priceUsd: number;
  summary: string;
  features: string[];
  recommended?: boolean;
}

/**
 * Editable monthly tuition plans for Tuhfat Al-Ilm Academy.
 * Adjust prices, class frequencies, or sibling discount notes right here.
 */
export const TUITION_PLANS: TuitionPlan[] = [
  {
    id: 'foundation',
    name: 'Foundation',
    frequency: '2 Days / Week',
    classesPerMonth: 8,
    sessionLength: '30 min',
    priceUsd: 30,
    summary: 'Steady weekly pace for young beginners, weekend learners, or busy working adults.',
    features: [
      '8 live 1-on-1 sessions per month',
      'Dedicated male or female teacher',
      'Noorani Qaida, Nazra, or Islamic Studies',
      'Free 3-Day Trial with no card required'
    ]
  },
  {
    id: 'standard',
    name: 'Standard',
    frequency: '3 Days / Week',
    classesPerMonth: 12,
    sessionLength: '30 min',
    priceUsd: 45,
    summary: 'Our most balanced routine for steady Quran reading, Tajweed, and daily habit building.',
    features: [
      '12 live 1-on-1 sessions per month',
      'Dedicated male or female teacher',
      'Structured progress updates for parents',
      'Flexible rescheduling across time zones',
      'Free 3-Day Trial with no card required'
    ],
    recommended: true
  },
  {
    id: 'intensive',
    name: 'Intensive & Hifz',
    frequency: '5 Days / Week',
    classesPerMonth: 20,
    sessionLength: '30 min',
    priceUsd: 65,
    summary: 'Daily consistency ideal for Hifz-ul-Quran memorization and rapid fluency improvement.',
    features: [
      '20 live 1-on-1 sessions per month',
      'Daily Sabaq, Sabaqi & Manzil tracking',
      'Senior Hafiz or Qari instructor',
      'Flexible weekday schedules worldwide',
      'Free 3-Day Trial with no card required'
    ]
  }
];

export const SIBLING_DISCOUNT_NOTE = '10% sibling discount available for families enrolling 2 or more children';
export const PLAN_BILLING_NOTE = 'Displayed rates are indicative USD monthly plans and can be adjusted for your local currency or custom family schedules.';
