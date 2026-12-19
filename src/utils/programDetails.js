import { programSlug, slugifyText } from './publicNavigation.js';

const DEFAULT_PROGRAM_DETAILS = {
  homeopathy: {
    slug: 'homeopathy',
    badge: '1-on-1 Consultation',
    duration: '45 mins',
    format: 'Online / In-Person',
    image: '/images/editorial/program-homeopathy.jpg',
    imageAlt: 'Amber vials and a ceramic mortar on a clinic shelf',
    overview:
      'Homeopathic care looks beyond isolated symptoms to understand the root pattern behind what you are experiencing. During your consultation with Dr. Vinay Maisuriya, you have unhurried time to discuss acute or long-standing concerns, ask how homeopathic remedies work alongside your current routine, and receive a clear, structured care plan.',
    includedTitle: 'What Is Included in a Homeopathy Consultation',
    highlights: [
      'Comprehensive constitutional case-taking covering physical symptoms, sleep, digestion, energy, and stress patterns',
      'Review of your medical history, ongoing medications, and recent lab or clinical reports',
      'Individualized homeopathic remedy selection tailored to your specific constitution',
      'Clear dosage schedule, potency guidance, and safety instructions',
      'Practical lifestyle and daily habit recommendations to support recovery',
      'Guidance on expected timelines and when to schedule follow-up reviews',
    ],
    topics: [
      {
        title: 'Chronic & Recurring Concerns',
        description:
          'Long-standing allergies, migraines, respiratory sensitivities, skin issues, and digestive imbalances.',
      },
      {
        title: 'Stress, Sleep & Energy',
        description:
          'Addressing fatigue, burnout recovery, irregular sleep cycles, and stress-linked physical symptoms.',
      },
      {
        title: 'Immunity & Family Wellness',
        description:
          'Gentle constitutional support for seasonal resilience and overall day-to-day vitality.',
      },
      {
        title: 'Integrative Guidance',
        description:
          'Understanding how homeopathy fits thoughtfully alongside your existing medical care.',
      },
    ],
    processSteps: [
      {
        title: 'Share Your Case Background',
        description:
          'Note your primary symptoms, duration, and any medical reports or current prescriptions before the session.',
      },
      {
        title: 'In-Depth 1-on-1 Evaluation',
        description:
          'Dr. Vinay Maisuriya walks through your physical, mental, and lifestyle patterns to identify the root picture.',
      },
      {
        title: 'Personalized Remedy & Follow-Up Plan',
        description:
          'Receive clear guidance on remedy usage, what changes to observe, and how follow-ups are structured.',
      },
    ],
    preparation: [
      'A brief list of your main health concerns and when they started',
      'Recent medical reports, test results, or prescriptions you are currently taking',
      'Observations on your sleep, appetite, energy levels, and what makes symptoms better or worse',
    ],
    faqs: [
      {
        question: 'Can I take homeopathy alongside existing conventional medicines?',
        answer:
          'In most situations, yes. Share all current medications during your consultation so your guidance is coordinated safely and clearly.',
      },
      {
        question: 'What happens during the first consultation?',
        answer:
          'The first session focuses on detailed case-taking so Dr. Vinay Maisuriya understands both your immediate symptoms and broader health history before outlining next steps.',
      },
      {
        question: 'Are online homeopathy consultations available?',
        answer:
          'Yes. Consultations are available via Google Meet, Zoom, or Phone Call, as well as in-person by appointment.',
      },
    ],
  },
  astrology: {
    slug: 'astrology',
    badge: 'Personal Reading',
    duration: '45 mins',
    format: 'Google Meet / Zoom / Phone',
    image: '/images/editorial/program-astrology.jpg',
    imageAlt: 'Vedic chart and brass compass beside clothbound books',
    overview:
      'An astrology consultation with Dr. Vinay Maisuriya is grounded, reflective, and practical. Rather than vague predictions, the session translates your Janam Kundali, Dasha cycles, and planetary transits into clear perspective on your strengths, recurring patterns, and favorable windows for key decisions.',
    includedTitle: 'What Is Included in an Astrology Consultation',
    highlights: [
      'Complete Janam Kundali (birth chart) analysis including Ascendant, Moon sign, and key planetary yogas',
      'Review of your active Mahadasha, Antardasha, and significant upcoming transits',
      'Focused insights on career, business, finances, relationships, or life transitions',
      'Identification of core strengths, timing windows, and recurring life patterns',
      'Dedicated Q&A time for your specific personal or professional questions',
      'Practical, grounded alignment and mindset takeaways you can apply immediately',
    ],
    topics: [
      {
        title: 'Career, Business & Growth',
        description:
          'Evaluating role changes, leadership transitions, entrepreneurial timing, and long-term direction.',
      },
      {
        title: 'Relationships & Compatibility',
        description:
          'Understanding interpersonal dynamics, partnership harmony, and timing around marriage or family milestones.',
      },
      {
        title: 'Life Transitions & Timing',
        description:
          'Navigating major planetary shifts, relocation decisions, and periods of uncertainty with clarity.',
      },
      {
        title: 'Self-Understanding & Purpose',
        description:
          'Recognizing natural inclinations, strengths, and lessons reflected in your natal chart.',
      },
    ],
    processSteps: [
      {
        title: 'Submit Birth Details & Questions',
        description:
          'Provide your date, exact time, and place of birth along with the 2–3 key areas you want to focus on.',
      },
      {
        title: 'Chart & Timing Walkthrough',
        description:
          'Explore your natal chart, current Dasha period, and transits in clear, everyday language.',
      },
      {
        title: 'Q&A & Practical Takeaways',
        description:
          'Discuss your specific questions and leave with structured clarity on timing and next steps.',
      },
    ],
    preparation: [
      'Date of birth, exact time of birth (as accurate as possible), and city/place of birth',
      'A clear list of 2 to 4 specific questions or life areas you wish to explore',
      'A notebook or quiet space to capture timing windows and key insights',
    ],
    faqs: [
      {
        question: 'What if I am not completely sure about my exact birth time?',
        answer:
          'Share the closest estimated time you have and mention it in your booking notes so we can discuss what level of chart precision is possible.',
      },
      {
        question: 'How many topics can we cover in one session?',
        answer:
          'Most sessions comfortably cover an overall chart & timing overview plus 2 to 4 focused questions in depth.',
      },
      {
        question: 'Is the consultation predictive or guidance-oriented?',
        answer:
          'It combines traditional chart and Dasha timing analysis with practical, grounded guidance to help you make informed decisions.',
      },
    ],
  },
  meditation: {
    slug: 'meditation',
    badge: 'Guided Practice',
    duration: '45 mins',
    format: 'Live Guided Session',
    image: '/images/editorial/program-meditation.jpg',
    imageAlt: 'Meditation cushion beside a softly lit studio window',
    overview:
      'Many people struggle with meditation because they try rigid techniques that do not match their temperament or daily routine. With Dr. Vinay Maisuriya, you learn approachable breathwork, posture, and awareness practices tailored to your starting point—whether you are a complete beginner or looking to deepen an existing habit.',
    includedTitle: 'What Is Included in a Meditation Session',
    highlights: [
      'Assessment of your current routine, stress levels, and previous experience with meditation',
      'Live guided breathwork and awareness practice tailored to your comfort level',
      'Techniques for handling racing thoughts, restlessness, and mental fatigue',
      'A realistic 10-to-20 minute daily meditation routine designed around your schedule',
      'Posture, breathing, and environment setup tips for effortless consistency',
      'Recommendations for progressing your practice steadily over the coming weeks',
    ],
    topics: [
      {
        title: 'Starting From Scratch',
        description:
          'Simple, structured foundational practices for beginners without overwhelm or complicated rules.',
      },
      {
        title: 'Stress Relief & Mental Clarity',
        description:
          'Calming nervous-system overload, improving emotional balance, and resetting after demanding workdays.',
      },
      {
        title: 'Deepening Consistency',
        description:
          'Overcoming common plateaus, irregular habits, and distractions when restarting a lapsed practice.',
      },
      {
        title: 'Focus & Presence in Daily Life',
        description:
          'Carrying steadiness and mindful attention from your cushion into work, leadership, and relationships.',
      },
    ],
    processSteps: [
      {
        title: 'Understand Your Starting Point',
        description:
          'Discuss your daily schedule, goals, and any challenges you have faced with meditation so far.',
      },
      {
        title: 'Guided Practice Together',
        description:
          'Experience a calm, step-by-step guided session with real-time adjustments for breath and posture.',
      },
      {
        title: 'Build Your Daily Routine',
        description:
          'Leave with a clear, practical daily structure you can maintain on busy weekdays and weekends alike.',
      },
    ],
    preparation: [
      'A quiet, comfortable spot where you can sit undisturbed for the duration of the session',
      'Comfortable clothing and a chair or cushion that supports an upright, relaxed posture',
      'No prior meditation experience is needed—just bring your questions and curiosity',
    ],
    faqs: [
      {
        question: 'I cannot stop my thoughts when I close my eyes. Can I still meditate?',
        answer:
          'Yes. Meditation is not about forcing thoughts to stop; it is about learning how to relate to them calmly. We cover practical techniques specifically for busy minds.',
      },
      {
        question: 'How much time do I need each day to see benefits?',
        answer:
          'Even 10 to 15 consistent minutes a day makes a meaningful difference. We tailor the routine to a duration you can realistically sustain.',
      },
      {
        question: 'Do I need to sit cross-legged on the floor?',
        answer:
          'Not at all. Sitting comfortably in a supportive chair with an upright spine works wonderfully.',
      },
    ],
  },
  'type-2-diabetes': {
    id: "course-reverse-diabetes",
    slug: "type-2-diabetes",
    badge: "Doctor-Led Course",
    title: "Type 2 Diabetes Essentials",
    summary: "A 12-week course with Dr. Vinay Maisuriya on everyday meals, movement, and understanding your blood sugar readings.",
    description: "Build a routine that fits real life. Explore how meals, activity, sleep, and stress fit into type 2 diabetes care, and learn how to bring useful questions and tracking notes to your care team.",
    overview: "Designed for adults living with type 2 diabetes and caregivers who want to understand the day-to-day decisions involved in care. The course is educational. Take medicines as prescribed and discuss any treatment changes with your prescribing clinician.",
    duration: "12 Weeks",
    format: "Online Course + Guided Q&A",
    price: "",
    image: '/images/editorial/diabetes-course.jpg',
    imageAlt: 'Balanced Indian lunch with a course notebook',
    includedTitle: "What You’ll Learn",
    highlights: [
      "Blood sugar, insulin resistance, and the role of HbA1c",
      "Building balanced meals around familiar, home-cooked foods",
      "Making room for movement, rest, and stress management",
      "Keeping a glucose and habit log for follow-up visits",
      "Turning common diabetes myths into questions for your care team"
    ],
    topics: [
      {
        title: "Make sense of your readings",
        description: "Learn what HbA1c and home glucose readings measure, and which patterns are worth discussing at your next appointment."
      },
      {
        title: "Plan meals you can repeat",
        description: "Work through familiar meal examples, portions, and practical swaps for busy weekdays and family meals."
      },
      {
        title: "Fit movement into your day",
        description: "Explore ways to build activity into your schedule and how to discuss exercise safety with your care team."
      },
      {
        title: "Build a follow-up routine",
        description: "Organize questions about your readings, sleep, stress, and medicines so you can review them with your clinician."
      }
    ],
    processSteps: [
      {
        title: "Start with your current routine",
        description: "Note your usual meals, activity, and any readings you already collect as part of your care plan."
      },
      {
        title: "Work through the modules",
        description: "Use the meal, movement, and tracking examples to identify changes that fit your circumstances."
      },
      {
        title: "Bring your questions to Q&A",
        description: "Review course topics and prepare questions to take to your own diabetes care team."
      }
    ],
    preparation: [
      "Bring a notebook or a digital habit log",
      "Keep a recent HbA1c result or glucose log handy if you already have one",
      "Write down your top questions about meals, movement, or tracking"
    ],
    faqs: [
      {
        question: "Can I take the course if I use insulin or other diabetes medicines?",
        answer: "Yes. Follow your prescribed treatment plan and discuss changes to activity, meals, or medication with your clinician."
      },
      {
        question: "Are the meal examples useful for vegetarian or Indian home cooking?",
        answer: "Yes. The course uses familiar home-cooked meals to show how portions and food combinations can be adapted."
      },
      {
        question: "How do I ask about joining the course?",
        answer: "Use Book a Course Call to ask about availability, the schedule, and whether the course fits what you’re looking for."
      }
    ]
  },
};

const DIABETES_COURSE_ID = 'course-reverse-diabetes';
const LEGACY_DIABETES_SLUG = 'reverse-type-2-diabetes-naturally';
const LEGACY_DIABETES_TITLE = /^Reverse Type 2 Diabetes Naturally(?:\s*[–—-]\s*Cut Off All Medications)?$/i;

export function upgradeProgramInterest(interest) {
  return LEGACY_DIABETES_TITLE.test(interest?.trim())
    ? DEFAULT_PROGRAM_DETAILS['type-2-diabetes'].title
    : interest;
}

export function upgradeLegacyProgram(program) {
  if (program.useCustomDetails || program.id !== DIABETES_COURSE_ID || !LEGACY_DIABETES_TITLE.test(program.title?.trim())) {
    return program;
  }

  const updated = DEFAULT_PROGRAM_DETAILS['type-2-diabetes'];
  return {
    ...program,
    title: updated.title,
    slug: !program.slug || program.slug === LEGACY_DIABETES_SLUG ? updated.slug : program.slug,
    summary: updated.summary,
    description: updated.description,
    overview: updated.overview,
    includedTitle: updated.includedTitle,
    highlights: updated.highlights,
    topics: updated.topics,
    processSteps: updated.processSteps,
    preparation: updated.preparation,
    faqs: updated.faqs,
  };
}

export function getProgramKind(program) {
  return program.kind || (/\bcourse\b/i.test([program.badge, program.format].join(' ')) ? 'course' : 'consultation');
}

export function getProgramBadge(program) {
  const badge = program.badge || '';
  if (getProgramKind(program) === 'course' && program.groupSessions?.length &&
      (!badge || /^1[-–‑ ]on[-–‑ ]1 consultation$/i.test(badge.trim()))) {
    return 'Group course';
  }
  return badge;
}

const courseCurrency = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
});

export function getProgramPriceLabel(program) {
  if (!program) return '';
  if (getProgramKind(program) === 'course' && program.priceInPaise != null) {
    return program.priceInPaise === 0 ? 'Free' : courseCurrency.format(program.priceInPaise / 100);
  }
  return program.price || '';
}

export function getProgramActionDefaults(program, copy) {
  const isCourse = getProgramKind(program) === 'course';
  const grouped = isCourse && program.groupSessions?.length;
  const title = program.title?.trim();

  return {
    bookingLabel: grouped ? 'Book a Group Session' : isCourse ? copy.courseBookingLabel : title ? `Book ${title} Consultation` : 'Book a Consultation',
    askLabel: copy.programAskLabel,
    inquiryLabel: copy.programInquiryLabel,
    inquiryUrl: copy.programContactUrl,
    closingHeading: isCourse ? copy.courseClosingHeading : title ? `Schedule Your ${title} Session` : 'Schedule Your Session',
    closingText: isCourse ? copy.courseClosingText : copy.consultationClosingText,
  };
}

export function getFeaturedPrograms(programs, programsSection, settings) {
  let ids = programsSection?.featuredProgramIds;
  if (!ids && settings?.copy?.featuredProgramIds != null) {
    try {
      ids = JSON.parse(settings.copy.featuredProgramIds);
    } catch {
      // Older content only stores one featured program ID.
    }
  }

  if (Array.isArray(ids)) {
    const byId = new Map(programs.map((program) => [program.id, program]));
    return [...new Set(ids)].map((id) => byId.get(id)).filter((program) => program?.title);
  }

  const featuredId = programsSection?.featuredProgramId ?? DIABETES_COURSE_ID;
  const featured = programs.find((program) => program.id && program.id === featuredId);
  return featured?.title ? [featured] : [];
}

export function enrichProgram(program = {}) {
  program = upgradeLegacyProgram(program);
  const key = programSlug(program);
  const fallback = program.id === DIABETES_COURSE_ID
    ? DEFAULT_PROGRAM_DETAILS['type-2-diabetes']
    : DEFAULT_PROGRAM_DETAILS[key] || DEFAULT_PROGRAM_DETAILS[slugifyText(program.title)] || {};
  const detail = (field, empty = '') => program.useCustomDetails
    ? program[field] ?? empty
    : program[field]?.length ? program[field] : fallback[field] ?? empty;

  return {
    ...fallback,
    ...program,
    slug: program.slug || fallback.slug || key,
    badge: detail('badge'),
    duration: detail('duration'),
    format: detail('format'),
    image: detail('image'),
    imageAlt: program.imageAlt || fallback.imageAlt || program.title || '',
    overview: detail('overview', program.description || program.summary || ''),
    includedTitle:
      program.includedTitle ||
      fallback.includedTitle ||
      `What Is Included in ${program.title || 'This Consultation'}`,
    highlights: detail('highlights', []),
    topics: detail('topics', []),
    processSteps: detail('processSteps', []),
    preparation: detail('preparation', []),
    faqs: detail('faqs', []),
  };
}

export function getEnrichedPrograms(programs = []) {
  return programs.map(enrichProgram);
}

export function findProgramBySlug(programs = [], slug = '') {
  let decoded;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    return null;
  }
  const normalized = slugifyText(decoded);
  const match = programs.find((item) => {
    const candidates = [
      item.slug,
      item.id,
      item.title,
      programSlug(item),
    ].filter(Boolean);
    if (item.id === DIABETES_COURSE_ID) {
      candidates.push('type-2-diabetes', LEGACY_DIABETES_SLUG, `${LEGACY_DIABETES_SLUG}-cut-off-all-medications`);
    }
    return candidates.some((c) => slugifyText(c) === normalized || String(c) === slug);
  });
  return match ? enrichProgram(match) : null;
}
