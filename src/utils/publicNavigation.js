export function programAnchor(program) {
  return `program-${program.id || program.title}`;
}

export function slugifyText(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/^service-/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function programSlug(program = {}) {
  return slugifyText(program.slug || program.title || program.id || 'program');
}

export function programDetailPath(program = {}) {
  return `/programs/${encodeURIComponent(programSlug(program))}`;
}

export function isYoutubeHomepage(url) {
  return /^https?:\/\/(?:www\.|m\.)?youtube\.com\/?(?:[?#].*)?$/i.test(url?.trim());
}

const DEFAULT_YOUTUBE_URL = 'https://www.youtube.com/@Vinay-Maisuriya';

export function resolveDoctorYoutubeUrl(siteContent) {
  const navLinks = siteContent?.header?.navLinks || [];
  const learningsLink = navLinks.find(
    (link) => link.id === 'nav-learnings' || link.label?.trim().toLowerCase() === 'learnings'
  );
  const socialLinks = siteContent?.credentials?.socialLinks || [];
  const youtubeSocial = socialLinks.find(
    (soc) => /youtube/i.test(soc.platform || '') || /youtu\.?be/i.test(soc.url || '')
  );
  return [learningsLink?.href, siteContent?.podcastsSection?.youtubeUrl, youtubeSocial?.url]
    .map((url) => url?.trim())
    .find((url) => /^https?:\/\/(?:[\w-]+\.)?(?:youtube\.com|youtu\.be)\//i.test(url) && !isYoutubeHomepage(url))
    || DEFAULT_YOUTUBE_URL;
}
