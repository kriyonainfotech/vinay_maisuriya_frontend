export const HOME_SECTIONS = {
  hero: 'Hero', spotlight: 'Featured course', bio: 'Short bio',
  statement: 'Philosophy', credentials: 'Credentials and socials', awards: 'Awards', programs: 'Programs',
  testimonials: 'Testimonials', videos: 'Featured videos', contact: 'Contact form',
};

export const OTHER_SECTIONS = {
  heroPortrait: 'Homepage hero portrait',
  aboutHero: 'About page hero', aboutPractice: 'About practice intro',
  aboutStories: 'About story chapters', aboutStats: 'About statistics', aboutPhilosophy: 'About philosophy',
  aboutMedia: 'About awards and media', aboutQuote: 'About featured quote', aboutEvents: 'About events',
  aboutClosing: 'About contact block',
};

export const HERO_COPY_FIELDS = {
  heroKicker: ['Hero kicker', 'Holistic Health Care & Medical Guidance'],
  portraitBadge: ['Portrait badge', 'Homeopathic Physician'],
  portraitSeal: ['Portrait seal', 'Health Care'],
  connectLabel: ['Social links label', 'Connect'],
  heroPrimaryUrl: ['Hero primary button destination (blank opens booking)', ''],
  heroSecondaryUrl: ['Hero secondary button destination', '#programs'],
  heroVideoLabel: ['Intro video button', 'Watch the Introduction'],
  heroVideoUrl: ['Intro video URL', ''],
  heroShowCopy: ['Show headline and description beside the portrait', 'false', 'boolean'],
  heroPortraitSource: ['Use the saved portrait', ''],
};

export const GALLERY_COPY_FIELDS = {
  galleryImage1: ['First photo', '/images/editorial/home-clinic-gallery.jpg', 'image'],
  galleryCaption1: ['First caption', 'Consultation Space'],
  galleryImage2: ['Second photo', '/images/editorial/home-astrology-gallery.jpg', 'image'],
  galleryCaption2: ['Second caption', 'Vedic Astrology'],
  galleryImage3: ['Third photo', '/images/editorial/home-meditation-gallery.jpg', 'image'],
  galleryCaption3: ['Third caption', 'Quiet Meditation'],
};

export const COPY_FIELDS = {
  Homepage: {
    homeVideoWatchLabel: ['Homepage video popup button', 'Watch / Listen Episode'],
    contactDatePlaceholder: ['Contact date placeholder', 'Preferred Date'],
    practiceStripLabel: ['Hero credentials strip caption', 'Homeopath, Vedic Astrologer & Meditation Guide'],
    awardsLabel: ['Homepage awards heading', 'Recognition'],
    credentialsLabel: ['Homepage credentials heading fallback', 'Credentials & Social Links'],
    directoryLabel: ['Service directory heading', 'All Consultations & Courses'],
    reviewsOpenLabel: ['Read review button', 'Read review'],
  },
  'Featured course': {
    featuredLabel: ['Featured section label', 'Featured Program'],
    featuredHeadline: ['Spotlight headline (blank uses the selected program title)', ''],
    featuredSummary: ['Spotlight description (blank uses the selected program summary)', '', 'textarea'],
    featuredMeta: ['Spotlight caption (blank uses program duration, format, and price)', ''],
    featuredImage: ['Spotlight cover (blank uses the first selected program image)', '', 'image'],
    featuredCoverTitle: ['Spotlight cover title (blank uses the selected program title)', ''],
    featuredBookingLabel: ['Spotlight booking button (blank hides the booking button)', ''],
    featuredButton: ['Featured details button', 'View Details'],
    featuredUrl: ['First featured course destination (blank opens course details)', ''],
  },
  About: {
    practiceFocus: ['Consultation areas', 'Dr. Maisuriya’s homeopathy consultations cover chronic and lifestyle-related concerns, including thyroid conditions, PCOD, hormonal concerns, allergies, and skin conditions such as psoriasis and eczema. Consultations include a review of symptoms, medical history, and daily habits, with an individualized plan and regular follow-up.', 'textarea'],
    aboutMediaLabel: ['Media section label', 'Credentials & Media'],
    aboutStoriesLabel: ['Story chapters heading', 'The Practice & Approach'],
    aboutEventsLabel: ['Events section label', 'Speaking & Guidance'],
    aboutYoutubeLabel: ['YouTube button', 'YouTube Channel'],
    aboutClosingLabel: ['Closing section label', 'Connect & Learn'],
    aboutContactUrl: ['Contact button destination', '/#contact'],
  },
  YouTube: {
    learningExternalWatchLabel: ['Video popup external button', 'Watch on YouTube'],
    youtubeButton: ['YouTube button', 'Browse Videos on YouTube'],
  },
  Programs: {
    programOverviewHeading: ['Overview heading', 'What to Expect'],
    programTopicsHeading: ['Consultation topics heading', 'What You Can Discuss'],
    courseTopicsHeading: ['Course topics heading', 'What the Course Covers'],
    programWorkflowHeading: ['Workflow heading', 'How It Works'],
    programPrepHeading: ['Preparation heading', 'How to Prepare'],
    programFaqHeading: ['FAQ heading', 'Frequently Asked Questions'],
    programTopicsLabel: ['Topics section label', 'Areas Covered'],
    programFaqLabel: ['FAQ section label', 'Common Questions'],
    programClosingLabel: ['Closing section label', 'Ready to Begin?'],
    programAskLabel: ['Ask a question button', 'Ask a Question First'],
    programInquiryLabel: ['Send inquiry button', 'Send an Inquiry'],
    consultationClosingText: ['Consultation closing text', 'Choose a convenient date, time slot, and meeting mode, or send an inquiry if you would like to ask a question beforehand.', 'textarea'],
    programRelatedHeading: ['Related services heading', 'Explore Other Services'],
    courseBookingLabel: ['Course booking button', 'Book a Course Call'],
    courseClosingHeading: ['Course closing heading', 'Interested in Joining the Course?'],
    courseClosingText: ['Course closing text', 'Book a call to ask about availability, the schedule, and whether the course fits your needs.', 'textarea'],
    programContactUrl: ['Inquiry button destination', '/#contact'],
  },
  'Shared buttons': {
    closeLabel: ['Close button', 'Close'],
    videoPlayerTitle: ['Video player title', 'Video Player'],
    externalVideoMessage: ['External video message', 'Open the video on its original website.'],
  },
  'Booking form': {
    bookingHeading: ['Inline booking heading', 'Appointments'],
    bookingDescription: ['Inline booking introduction', 'Choose a service, meeting mode, and available time.'],
    bookingSlotsLabel: ['Inline time slots heading', 'Available Time Slots (IST)'],
    bookingSubtitle: ['Subtitle (use {brand} for the brand name)', 'Schedule directly with {brand}.'],
    bookingNameLabel: ['Name label', 'Full Name'],
    bookingNamePlaceholder: ['Name placeholder', 'e.g. Rohan Malhotra'],
    bookingEmailLabel: ['Email label', 'Email Address'],
    bookingEmailPlaceholder: ['Email placeholder', 'you@example.com'],
    bookingPhoneLabel: ['Phone label', 'Phone Number'],
    bookingPhonePlaceholder: ['Phone placeholder', '+91 98765 43210'],
    bookingProgramLabel: ['Program label', 'Program / Track'],
    bookingMeetingLabel: ['Meeting mode label', 'Meeting Mode'],
    bookingDurationLabel: ['Duration label', 'Duration'],
    bookingDateLabel: ['Date label', 'Preferred Date'],
    bookingTimeLabel: ['Time label', 'Time Slot'],
    bookingNotesLabel: ['Notes label', 'Session Goals / Notes'],
    bookingNotesPlaceholder: ['Notes placeholder', 'Share your goals or questions ahead of the call...'],
    bookingCancelLabel: ['Cancel button', 'Cancel'],
    bookingSubmitLabel: ['Submit button', 'Confirm Booking'],
    bookingSuccessTitle: ['Confirmation title', 'Session Confirmed'],
    bookingSuccessMessage: ['Confirmation text (use {date} and {time})', 'Booked for {date} at {time}.'],
    bookingErrorTitle: ['Error title', 'Booking Failed'],
    bookingNoPrograms: ['Message when no programs are available', 'No bookable programs are currently available.'],
  },
  'Inquiry form': {
    inquiryNameLabel: ['Name field label', 'Full Name'],
    inquiryEmailLabel: ['Email field label', 'Email Address'],
    inquiryTopicLabel: ['Topic field label', 'Topic'],
    inquiryPhoneLabel: ['Phone field label', 'Phone (Optional)'],
    inquiryMessageLabel: ['Message field label', 'Message'],
  },
  'Search & sharing': {
    homeSeoTitle: ['Homepage search title', ''], homeSeoDescription: ['Homepage description', '', 'textarea'],
    aboutSeoTitle: ['About search title', ''], aboutSeoDescription: ['About description', '', 'textarea'],
    shareImage: ['Social sharing image', '', 'image'], favicon: ['Browser tab icon', '', 'image'],
  },
  Appearance: {
    headerButtonUrl: ['Header button destination (blank uses the booking section)', ''],
    accent: ['Accent color (hex)', ''],
    ink: ['Dark brand color (hex)', ''],
    background: ['Page background color (hex)', ''],
    heroBlue: ['Hero sky-blue base color (hex)', ''],
    surface: ['Section tint color (hex)', ''],
    muted: ['Secondary text color (hex)', ''],
    border: ['Border color (hex)', ''],
    secondary: ['Secondary highlight color (hex)', ''],
    font: ['Typography preset', '', 'font'],
  },
};

const defaults = Object.fromEntries([HERO_COPY_FIELDS, GALLERY_COPY_FIELDS, ...Object.values(COPY_FIELDS)].flatMap((fields) =>
  Object.entries(fields).map(([key, [, value]]) => [key, value])));

export function getSiteCopy(settings) {
  return { ...defaults, ...settings?.copy };
}

export function getHeroCopy(settings, draft, legacyIntroUrl = '') {
  return {
    ...getSiteCopy(settings),
    heroVideoUrl: settings?.copy?.heroVideoUrl ?? legacyIntroUrl,
    ...draft,
  };
}

export function isSectionVisible(settings, key) {
  return !settings?.hiddenSections?.includes(key);
}

export function getHomeOrder(settings) {
  const keys = Object.keys(HOME_SECTIONS);
  return [...new Set([...(settings?.homeOrder || []).filter((key) => Object.hasOwn(HOME_SECTIONS, key)), ...keys])];
}

export function publicHref(value, fallback = '') {
  const href = value?.trim();
  return /^(?:https?:\/\/[^\s]+|\/(?![\\/])[^\\\s]*|#[^\s]*)$/i.test(href) ? href : fallback;
}

export function getHeaderLogo(header, legacyLogo) {
  const logo = publicHref(header?.logo ?? legacyLogo);
  return logo.startsWith('#') ? '' : logo;
}

export const FONT_OPTIONS = {
  '': 'Current site fonts',
  sans: 'Plus Jakarta Sans',
  serif: 'Cormorant Garamond',
  system: 'System fonts',
};

export const DEFAULT_PALETTE = {
  accent: '#1f4152',
  heroBlue: '#4b7490',
  secondary: '#2e5b4f',
  ink: '#1d262d',
  muted: '#52606b',
  background: '#ffffff',
  surface: '#f3f5f9',
  border: '#d6dee6',
};

export const COLOR_PALETTE_KEYS = Object.keys(DEFAULT_PALETTE);

export const COLOR_PALETTE_FIELDS = [
  { key: 'accent', label: 'Primary / Accent', description: 'Buttons, announcement bar, footer & kickers' },
  { key: 'heroBlue', label: 'Hero Gradient Base', description: 'Top sky tint behind your portrait' },
  { key: 'secondary', label: 'Secondary Highlight', description: 'Review stars, badges & success accents' },
  { key: 'ink', label: 'Heading & Body Text', description: 'Main titles and paragraph copy' },
  { key: 'muted', label: 'Muted Text', description: 'Captions, labels & descriptions' },
  { key: 'background', label: 'Page Background', description: 'Main canvas and card surfaces' },
  { key: 'surface', label: 'Section Tint', description: 'Alternating bands & quote cards' },
  { key: 'border', label: 'Borders & Dividers', description: 'Card outlines and hairlines' },
];

export const COLOR_PALETTE_PRESETS = [
  {
    id: 'default',
    name: 'Default (Editorial Blue)',
    description: 'Original calm blue & paper look',
    colors: {},
    swatches: ['#1f4152', '#4b7490', '#2e5b4f', '#f3f5f9', '#ffffff'],
  },
  {
    id: 'sage-healing',
    name: 'Sage Healing',
    description: 'Botanical homeopathy greens',
    colors: {
      accent: '#234d42',
      heroBlue: '#4d7c6f',
      secondary: '#7a6338',
      ink: '#1a2824',
      muted: '#4f625c',
      background: '#fdfdfb',
      surface: '#f2f6f3',
      border: '#d2ddd7',
    },
  },
  {
    id: 'warm-terracotta',
    name: 'Warm Terracotta',
    description: 'Earthy warmth & linen neutrals',
    colors: {
      accent: '#6d3a2c',
      heroBlue: '#9d6856',
      secondary: '#3c5e4c',
      ink: '#2b1e1a',
      muted: '#695750',
      background: '#fffcf9',
      surface: '#f7f0ea',
      border: '#e2d4c8',
    },
  },
  {
    id: 'royal-indigo',
    name: 'Royal Indigo',
    description: 'Deep Vedic indigo & dusk blue',
    colors: {
      accent: '#2c335e',
      heroBlue: '#566094',
      secondary: '#8f6a2e',
      ink: '#1b1f33',
      muted: '#555b75',
      background: '#ffffff',
      surface: '#f3f4fa',
      border: '#d6d9e8',
    },
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidian & Gold',
    description: 'Executive slate with warm gold',
    colors: {
      accent: '#182133',
      heroBlue: '#46546b',
      secondary: '#b4822a',
      ink: '#111827',
      muted: '#4b5563',
      background: '#ffffff',
      surface: '#f4f4f6',
      border: '#d8dce3',
    },
  },
  {
    id: 'plum-serenity',
    name: 'Plum Serenity',
    description: 'Meditative plum & soft mist',
    colors: {
      accent: '#4a2d4c',
      heroBlue: '#7b587d',
      secondary: '#386259',
      ink: '#241a25',
      muted: '#625363',
      background: '#fdfcfd',
      surface: '#f6f2f6',
      border: '#ded4df',
    },
  },
  {
    id: 'ocean-teal',
    name: 'Ocean Teal',
    description: 'Crisp coastal teal & mist',
    colors: {
      accent: '#164e54',
      heroBlue: '#3b8088',
      secondary: '#9a6b2f',
      ink: '#152527',
      muted: '#4a6063',
      background: '#ffffff',
      surface: '#f0f6f6',
      border: '#cfe0e1',
    },
  },
];

export function hexColor(value) {
  return /^#[\da-f]{6}$/i.test(value?.trim()) ? value.trim().toLowerCase() : '';
}

function contrastOnColor(hex) {
  const clean = hexColor(hex);
  if (!clean) return '';
  const r = parseInt(clean.slice(1, 3), 16) / 255;
  const g = parseInt(clean.slice(3, 5), 16) / 255;
  const b = parseInt(clean.slice(5, 7), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.62 ? '#1d262d' : '#ffffff';
}

export function getActivePaletteId(copy) {
  const normalized = Object.fromEntries(COLOR_PALETTE_KEYS.map((key) => [key, hexColor(copy?.[key])]));
  const hasOverrides = Object.values(normalized).some(Boolean);
  if (!hasOverrides) return 'default';
  const match = COLOR_PALETTE_PRESETS.find(
    (preset) => preset.id !== 'default' && COLOR_PALETTE_KEYS.every((key) => normalized[key] === hexColor(preset.colors[key]))
  );
  return match ? match.id : 'custom';
}

export function hasCustomColors(copy) {
  return COLOR_PALETTE_KEYS.some((key) => Boolean(hexColor(copy?.[key])));
}

export function getSiteTheme(settings) {
  const copy = getSiteCopy(settings);
  const accent = hexColor(copy.accent);
  const ink = hexColor(copy.ink);
  const background = hexColor(copy.background);
  const heroBlue = hexColor(copy.heroBlue);
  const surface = hexColor(copy.surface);
  const muted = hexColor(copy.muted);
  const border = hexColor(copy.border);
  const secondary = hexColor(copy.secondary);
  const fonts = {
    sans: "'Plus Jakarta Sans', sans-serif",
    serif: "'Cormorant Garamond', Georgia, serif",
    system: 'system-ui, sans-serif',
  };
  return Object.fromEntries(Object.entries({
    '--site-accent': accent,
    '--site-accent-hover': accent ? `color-mix(in srgb, ${accent} 80%, #000000)` : '',
    '--site-on-accent': accent ? contrastOnColor(accent) : '',
    '--site-ink': ink,
    '--site-background': background,
    '--site-surface': surface,
    '--site-strip': surface ? `color-mix(in srgb, ${surface} 93%, ${ink || '#1d262d'})` : '',
    '--site-strip-top': surface ? `color-mix(in srgb, ${surface} 62%, ${background || '#ffffff'})` : '',
    '--site-muted': muted,
    '--site-border': border,
    '--site-secondary': secondary,
    '--site-hero-blue': heroBlue,
    '--site-hero-mid': heroBlue ? `color-mix(in srgb, ${heroBlue} 78%, #ffffff)` : '',
    '--site-hero-low': heroBlue ? `color-mix(in srgb, ${heroBlue} 52%, #e8eef4)` : '',
    '--site-hero-fade': heroBlue ? `color-mix(in srgb, ${heroBlue} 22%, ${surface || '#edf1f6'})` : '',
    '--site-hero-soft': heroBlue ? `color-mix(in srgb, ${heroBlue} 10%, #ffffff)` : '',
    '--site-hero-pale': heroBlue ? `color-mix(in srgb, ${heroBlue} 16%, #eef2f6)` : '',
    '--site-font': fonts[copy.font],
  }).filter(([, value]) => value));
}
