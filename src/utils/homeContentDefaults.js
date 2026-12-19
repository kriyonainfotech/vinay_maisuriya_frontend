const OLD_STATEMENT_SUBTEXT =
  'Choose the topic you’d like to discuss when you contact Dr. Vinay Maisuriya.';
const OLD_ABOUT_PARAGRAPH =
  'Dr. Vinay Maisuriya is a homeopathy practitioner and astrologer who also guides meditation.';
const OLD_CRED_ITEMS = [
  'Homeopathy consultations',
  'Astrology consultations',
  'Meditation guidance',
];

function isSameList(a = [], b = []) {
  return a.length === b.length && a.every((item, idx) => item === b[idx]);
}

export function enrichHomeContent(siteContent = {}) {
  const hero = siteContent.hero || {};
  const statement = siteContent.statement || {};
  const about = siteContent.about || {};
  const credentials = siteContent.credentials || {};
  const programsSection = siteContent.programsSection || {};

  const enrichedHero = {
    ...hero,
    stats:
      hero.stats ?? [
            { id: 'st-1', value: '12+ Yrs', label: 'Clinical & Holistic Practice' },
            { id: 'st-2', value: '10,000+', label: 'Consultations Guided' },
            { id: 'st-3', value: '1-on-1', label: 'Online & In-Person Care' },
          ],
  };

  const enrichedStatement = {
    ...statement,
    subtext:
      statement.subtext == null || statement.subtext === OLD_STATEMENT_SUBTEXT
        ? 'Physical well-being, life timing, and mental stillness are deeply connected. Choose the area where you seek clarity and receive unhurried, personalized 1-on-1 guidance from Dr. Vinay Maisuriya.'
        : statement.subtext,
  };

  const isSparseAbout =
    !about.paragraphs ||
    (about.paragraphs.length === 1 && about.paragraphs[0] === OLD_ABOUT_PARAGRAPH);

  const enrichedAbout = {
    ...about,
    paragraphs: isSparseAbout
      ? [
          'Dr. Vinay Maisuriya is a classical homeopathy practitioner, Vedic astrologer, and meditation guide who helps individuals move past surface-level fixes toward lasting balance. He also works as a fitness and wellness coach, offering guidance on nutrition, exercise, and everyday habits.',
          'His homeopathy practice focuses on chronic and lifestyle-related concerns, including thyroid conditions, PCOD, hormonal concerns, allergies, and skin conditions. Consultations include an individualized plan and follow-up.',
          'Through Jyotish Shastra and practical meditation mentoring, he also supports clients navigating career transitions, personal decisions, and daily mental overwhelm with calm, grounded perspective.',
        ]
      : about.paragraphs,
    bioModalHighlights:
      !about.bioModalHighlights || isSameList(about.bioModalHighlights, OLD_CRED_ITEMS)
        ? [
            'Classical constitutional homeopathy for acute & chronic concerns',
            'Grounded Janam Kundali & Dasha timing consultations',
            'Approachable 1-on-1 meditation guidance for busy schedules',
            'Available online worldwide and in-person by appointment',
          ]
        : about.bioModalHighlights,
  };

  const enrichedCredentials = {
    ...credentials,
    items:
      !credentials.items || isSameList(credentials.items, OLD_CRED_ITEMS)
        ? [
            'Unhurried 45-minute 1-on-1 consultations',
            'Constitutional homeopathy & root-cause review',
            'Vedic birth chart (Kundali) & Dasha analysis',
            'Tailored daily meditation & breathwork routines',
            'Clear preparation checklist & follow-up guidance',
            'Online via Meet / Zoom / Phone or In-Person',
          ]
        : credentials.items,
  };

  const enrichedProgramsSection = {
    ...programsSection,
    subtitle:
      programsSection.subtitle ??
      'Select a service below to view full details on what is included, how the session works, and how to prepare.',
  };

  return {
    ...siteContent,
    hero: enrichedHero,
    statement: enrichedStatement,
    about: enrichedAbout,
    credentials: enrichedCredentials,
    programsSection: enrichedProgramsSection,
  };
}
