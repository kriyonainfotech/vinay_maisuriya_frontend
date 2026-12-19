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
    accent: ['Accent color (hex)', ''], ink: ['Dark brand color (hex)', ''],
    background: ['Page background color (hex)', ''],
    heroBlue: ['Hero sky-blue base color (hex)', ''],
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

function hexColor(value) {
  return /^#[\da-f]{6}$/i.test(value?.trim()) ? value.trim() : '';
}

export function getSiteTheme(settings) {
  const copy = getSiteCopy(settings);
  const fonts = {
    sans: "'Plus Jakarta Sans', sans-serif",
    serif: "'Cormorant Garamond', Georgia, serif",
    system: 'system-ui, sans-serif',
  };
  return Object.fromEntries(Object.entries({
    '--site-accent': hexColor(copy.accent),
    '--site-ink': hexColor(copy.ink),
    '--site-background': hexColor(copy.background),
    '--site-hero-blue': hexColor(copy.heroBlue),
    '--site-hero-mid': hexColor(copy.heroBlue) ? 'color-mix(in srgb, var(--site-hero-blue) 76%, #a7c6db)' : '',
    '--site-font': fonts[copy.font],
  }).filter(([, value]) => value));
}
