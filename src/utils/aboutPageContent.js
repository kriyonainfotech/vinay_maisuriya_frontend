const DEFAULT_STORIES = [
  {
    id: 'dr-clinical-journey',
    label: 'Chapter 01 • Medical Foundation',
    title: 'A Root-Cause Approach to Classical Homeopathy',
    summary:
      'Trained in classical homeopathy, Dr. Vinay Maisuriya takes an unhurried, whole-person view—listening carefully to physical symptoms, medical history, sleep, and emotional patterns rather than rushing through surface labels.',
    details:
      'Over years of clinical practice, Dr. Vinay Maisuriya observed that lasting wellness rarely comes from suppressing isolated symptoms. Every consultation gives patients space to share their complete health story—covering constitution, triggers, past treatments, and daily habits—so remedies and lifestyle guidance are individualized.',
    bullets: [
      'Deep constitutional case-taking for chronic and recurring concerns',
      'Careful review of medical reports, lifestyle, and sleep cycles',
      'Gentle, individualized remedy guidance with clear follow-ups',
    ],
    image: '/images/editorial/clinical-notes.jpg',
    imageAlt: 'Consultation desk with a linen notebook and tea',
    buttonLabel: 'Read Clinical Approach',
    bookingService: 'Homeopathy',
  },
  {
    id: 'dr-patient-first',
    label: 'Chapter 02 • Patient-First Care',
    title: 'Building an Unhurried, Trust-Based Practice',
    summary:
      'From first-time consultations to long-term wellness guidance, Dr. Maisuriya designed his practice around clarity, empathy, and transparent expectations so every person understands their next step.',
    details:
      'Whether meeting in person or online across time zones, patients receive structured clarity: what is driving the imbalance, how to prepare, what to observe between sessions, and how daily routines reinforce healing.',
    bullets: [
      'Unhurried 45-minute one-on-one consultations',
      'Worldwide online appointments via Google Meet, Zoom, or Phone',
      'Clear, jargon-free explanation of care timelines and milestones',
    ],
    image: '/images/editorial/workshop-notes.jpg',
    imageAlt: 'Notebook and cards laid out on a wooden table',
    buttonLabel: 'Explore Practice Values',
    bookingService: 'Homeopathy',
  },
  {
    id: 'dr-astrology-insight',
    label: 'Chapter 03 • Vedic Wisdom',
    title: 'Integrating Jyotish Shastra for Life Direction & Timing',
    summary:
      'Alongside his clinical work, Dr. Maisuriya spent years studying Vedic astrology to help individuals navigate career shifts, relationships, and major life transitions with steadiness instead of fear.',
    details:
      'Rather than creating superstition or anxiety, Dr. Vinay Maisuriya approaches Janam Kundali and Dasha analysis as a reflective map of strengths, timing windows, and recurring patterns—empowering grounded, thoughtful decisions.',
    bullets: [
      'Birth chart, Ascendant, and active Dasha / transit interpretation',
      'Practical insights for career, business, family, and timing',
      'Calm, solution-oriented Q&A without fear-based claims',
    ],
    image: '/images/about-astrology.jpg',
    imageAlt: 'Hand-drawn astrology birth chart in an open notebook',
    buttonLabel: 'Explore Jyotish Philosophy',
    bookingService: 'Astrology',
  },
  {
    id: 'dr-meditation-teaching',
    label: 'Chapter 04 • Inner Stillness',
    title: 'Making Meditation Practical for Modern Schedules',
    summary:
      'Through personal guidance and workshops, Dr. Maisuriya helps professionals, parents, and beginners establish steady daily meditation habits without withdrawing from everyday responsibilities.',
    details:
      'Many people abandon meditation because they try rigid methods that clash with busy schedules. Dr. Vinay Maisuriya teaches approachable breathwork, posture, and awareness practices designed to fit into 10 to 20 minutes a day.',
    bullets: [
      'Beginner-friendly breathwork and awareness techniques',
      'Practical strategies for handling racing thoughts and stress',
      'Sustainable daily routines built around real workdays',
    ],
    image: '/images/about-meditation.jpg',
    imageAlt: 'Meditation cushion on a woven mat in a quiet sunlit room',
    buttonLabel: 'Read Meditation Approach',
    bookingService: 'Meditation',
  },
  {
    id: 'dr-talks-workshops',
    label: 'Chapter 05 • Public Education',
    title: 'Speaking, Workshops & Holistic Community Programs',
    summary:
      'Dr. Vinay Maisuriya regularly leads educational sessions and community discussions on preventive wellness, emotional resilience, and mindful living across diverse audiences.',
    details:
      'His talks translate complex concepts from holistic health and contemplative philosophy into everyday practices that families, entrepreneurs, and working professionals can apply immediately.',
    bullets: [
      'Interactive Q&A workshops on holistic health and stress recovery',
      'Guided group meditation and breathwork introductions',
      'Practical frameworks connecting physical vitality and mental clarity',
    ],
    image: '/images/editorial/public-talks.jpg',
    imageAlt: 'Lecture hall with blue seats and a lectern',
    buttonLabel: 'View Speaking Highlights',
  },
  {
    id: 'dr-digital-outreach',
    label: 'Chapter 06 • Digital Teachings',
    title: 'Sharing Knowledge Through YouTube & Direct Guidance',
    summary:
      'To make authentic guidance accessible beyond one-on-one appointments, Dr. Maisuriya shares educational talks and Q&A videos on YouTube covering homeopathy, astrology, and meditation.',
    details:
      'Viewers can explore his perspective, understand how consultations work, and learn practical everyday insights before ever booking a personal session.',
    bullets: [
      'Educational YouTube talks on homeopathy, astrology, and meditation',
      'Clear answers to common patient and seeker questions',
      'Accessible guidance for audiences across India and abroad',
    ],
    image: '/images/editorial/digital-teaching.jpg',
    imageAlt: 'Microphone and headphones on a teaching desk',
    buttonLabel: 'Learn More',
  },
];

const DEFAULT_STATS = [
  { id: 'ab-stat-1', value: '12+ Years', label: 'Clinical & Holistic Practice' },
  { id: 'ab-stat-2', value: '10,000+', label: 'Consultations & Sessions Guided' },
  { id: 'ab-stat-3', value: '3 Pillars', label: 'Homeopathy • Astrology • Meditation' },
  { id: 'ab-stat-4', value: 'Worldwide', label: 'Online & In-Person Guidance' },
];

const DEFAULT_PHILOSOPHY = {
  eyebrow: 'Core Philosophy',
  title: 'Healing Begins When We Listen to the Whole Person',
  text: 'True well-being is rarely found in quick fixes. By honoring physical constitution through homeopathy, life timing through Vedic insight, and mental steadiness through meditation, Dr. Vinay Maisuriya helps individuals move from confusion to calm, purposeful clarity.',
};

const DEFAULT_MEDIA = {
  title: 'Awards, Recognition & Features',
  items: [
    {
      id: 'dr-media-1',
      label: 'Wellness Recognition',
      title: 'Leadership Excellence Award',
      summary:
        'Recognized for patient-centered holistic care and integrating classical homeopathy with preventive lifestyle guidance.',
      details:
        'Honored at the National Wellness Summit for dedication to unhurried constitutional care and community health education.',
      image: '/images/editorial/recognition.jpg',
      imageAlt: 'Illustrative photograph of a glass award',
      buttonLabel: 'Read Recognition',
    },
    {
      id: 'dr-media-2',
      label: 'Keynote & Talks',
      title: 'Featured Wellness Speaker',
      summary:
        'Invited to speak on stress resilience, daily mindfulness, and root-cause well-being for modern professionals and families.',
      details:
        'Shared practical frameworks bridging physical energy, emotional steadiness, and thoughtful decision-making.',
      image: '/uploads/defaults/hero-keynote.jpg',
      imageAlt: 'Dr. Vinay Maisuriya speaking on stage',
      buttonLabel: 'View Details',
    },
    {
      id: 'dr-media-3',
      label: 'Digital Community',
      title: 'YouTube Teachings & Reflections',
      summary:
        'Educational video series helping viewers understand homeopathic principles, Vedic chart cycles, and daily meditation.',
      details:
        'Designed to demystify holistic practices and answer real questions with clarity, warmth, and depth.',
      image: '/images/editorial/media-recording.jpg',
      imageAlt: 'Microphone in a recording studio',
      buttonLabel: 'Explore Talks',
    },
  ],
};

const DEFAULT_QUOTE = {
  quote:
    'When you understand your body’s patterns, respect the season of life you are in, and quiet the noise of the mind—clarity becomes your natural state.',
  author: 'Dr. Vinay Maisuriya',
  role: 'Homeopathic Physician • Vedic Astrologer • Meditation Guide',
  image: '/images/about-practice.jpg',
};

const DEFAULT_EVENTS = {
  title: 'Sessions, Workshops & Events',
  subtitle: 'Highlights from live talks, guided meditation circles, and holistic health consultations.',
  items: [
    {
      id: 'ev-1',
      title: 'Holistic Wellness & Stress Resilience Seminar',
      caption: 'Addressing root causes of burnout, sleep disruption, and constitutional balance.',
      image: '/images/editorial/seminar.jpg',
    },
    {
      id: 'ev-2',
      title: 'Guided Mindfulness & Breathwork Workshop',
      caption: 'Practical 15-minute daily meditation tools for working professionals and beginners.',
      image: '/images/editorial/breathwork.jpg',
    },
    {
      id: 'ev-3',
      title: 'Interactive Homeopathy & Lifestyle Q&A',
      caption: 'Helping individuals and families understand individualized constitutional care.',
      image: '/images/editorial/homeopathy-questions.jpg',
    },
  ],
};

export function getAboutPageContent(siteContent) {
  const { header } = siteContent;
  return {
    aboutPageIntro: siteContent.aboutPageIntro ?? {
      eyebrow: 'About the Doctor',
      title: header?.brandName && header.brandName !== 'Vinay Maisuriya' ? header.brandName : 'Dr. Vinay Maisuriya',
      subtitle: 'Homeopathic Physician, Vedic Astrologer & Meditation Guide',
      image: '/images/editorial/vinay-portrait.jpg',
      imageAlt: 'Dr. Vinay Maisuriya studio portrait',
      exploreLabel: 'Read His Story',
    },
    aboutPagePractice: siteContent.aboutPagePractice ?? {
      practiceTitle: 'Meet Dr. Vinay Maisuriya',
      practiceText:
        'Dr. Vinay Maisuriya is a classical homeopathy practitioner, Vedic astrologer, and meditation guide committed to helping individuals find lasting clarity in health, life decisions, and inner calm.\n\nWith an unhurried, personal approach, he looks beyond surface symptoms to help people understand root patterns and build steady, practical habits.\n\nHe also works as a fitness and wellness coach, offering guidance on nutrition, exercise, and everyday habits.',
      practiceImage: '/uploads/defaults/portrait-lifestyle.jpg',
      practiceImageAlt: 'Portrait of Dr. Vinay Maisuriya',
    },
    aboutPageStories: siteContent.aboutPageStories ?? DEFAULT_STORIES,
    aboutPageStats: siteContent.aboutPageStats ?? DEFAULT_STATS,
    aboutPagePhilosophy: siteContent.aboutPagePhilosophy ?? DEFAULT_PHILOSOPHY,
    aboutPageMedia: siteContent.aboutPageMedia ?? DEFAULT_MEDIA,
    aboutPageQuote: siteContent.aboutPageQuote ?? DEFAULT_QUOTE,
    aboutPageEvents: siteContent.aboutPageEvents ?? DEFAULT_EVENTS,
    aboutPageClosing: siteContent.aboutPageClosing ?? {
      title: 'Connect with Dr. Vinay Maisuriya',
      text: 'Choose a consultation topic and time, or send a message if you would like to ask a question first.',
      bookingLabel: 'Book a Consultation',
      contactLabel: 'Send an Inquiry',
    },
  };
}
