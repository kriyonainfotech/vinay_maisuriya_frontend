import { useState } from 'react';
import { ArrowRight, CalendarDays, Compass, Globe, Instagram, Linkedin, Play, Stethoscope, Twitter, Wind, Youtube } from 'lucide-react';
import { isYoutubeHomepage, programDetailPath, programSlug, resolveDoctorYoutubeUrl } from '../../utils/publicNavigation';
import { getProgramKind } from '../../utils/programDetails';
import { getHeroCopy, isSectionVisible, publicHref } from '../../utils/siteSettings';
import { Button } from './Button';
import { PublicActionLink } from './PublicActionLink';
import { VideoPlayer } from './VideoPlayer';

const portraitOriginal = '/uploads/df427b98-12d9-423c-b858-5512e86f85d4-profile.jpg';
const portraitCutout = '/images/vinay-portrait-editorial.png';

const consultationIcons = new Map([
  ['homeopathy', Stethoscope],
  ['astrology', Compass],
  ['meditation', Wind],
]);

function renderSocialIcon(platform = '') {
  const key = platform.toLowerCase();
  if (key.includes('youtube')) return <Youtube size={16} aria-hidden="true" />;
  if (key.includes('instagram')) return <Instagram size={16} aria-hidden="true" />;
  if (key.includes('linkedin')) return <Linkedin size={16} aria-hidden="true" />;
  if (key === 'x' || key.includes('twitter')) return <Twitter size={16} aria-hidden="true" />;
  return <Globe size={16} aria-hidden="true" />;
}

export function HomeHero({ content, onBook, preview = false }) {
  const { hero, header, credentials, programs = [], siteSettings: settings } = content;
  const [cutoutUnavailable, setCutoutUnavailable] = useState(false);
  const copy = getHeroCopy(settings, hero?.copy, hero?.introVideoUrl);
  const primaryHref = publicHref(copy.heroPrimaryUrl);
  const videoHref = publicHref(copy.heroVideoUrl);
  const heroVideo = hero?.mediaType === 'video' && publicHref(hero.backgroundVideo);
  const showPortrait = isSectionVisible(settings, 'heroPortrait');
  const heroPortrait = hero?.backgroundImage || '/uploads/defaults/portrait-studio.jpg';
  const useCutout = heroPortrait === portraitOriginal && !cutoutUnavailable;
  const socialLinks = credentials?.socialLinks || [];
  const youtubeUrl = resolveDoctorYoutubeUrl(content);
  const Heading = preview ? 'h3' : 'h1';
  const brandName = header?.brandName?.trim();
  const headline = hero?.headline?.trim();
  const profileTitle = headline === `Meet ${brandName}` ? brandName : headline || brandName;
  const consultations = isSectionVisible(settings, 'programs')
    ? programs.filter((program) => program.title && getProgramKind(program) === 'consultation').slice(0, 3)
    : [];

  return (
    <section data-home-section="hero" className="vm-hero">
      <div className="vm-hero-stage">
        <div className={showPortrait ? 'container vm-hero-layout' : 'container vm-hero-layout vm-hero-layout--single'}>
          <div className="vm-hero-copy">
            {copy.heroKicker && <p className="vm-hero-kicker">{copy.heroKicker}</p>}
            <Heading className="vm-hero-title">{profileTitle}</Heading>
            {(copy.portraitBadge || copy.portraitSeal) && (
              <p className="vm-profile-role">{copy.portraitBadge || copy.portraitSeal}</p>
            )}
            {hero?.subheadline && <p className="vm-hero-sub">{hero.subheadline}</p>}
            <div className="vm-hero-actions">
              {hero?.primaryCta && (primaryHref ? (
                <PublicActionLink to={primaryHref} className="btn btn-primary btn-lg">
                  {hero.primaryCta}<ArrowRight size={17} aria-hidden="true" />
                </PublicActionLink>
              ) : (
                <Button variant="primary" size="lg" onClick={() => onBook?.()}>
                  {hero.primaryCta}<ArrowRight size={17} aria-hidden="true" />
                </Button>
              ))}
              {hero?.secondaryCta && (
                <PublicActionLink to={copy.heroSecondaryUrl} fallback="#programs" className="vm-hero-text-link">
                  {hero.secondaryCta}<ArrowRight size={16} aria-hidden="true" />
                </PublicActionLink>
              )}
              {videoHref && copy.heroVideoLabel && (
                <PublicActionLink to={videoHref} className="vm-hero-text-link">
                  <Play size={16} aria-hidden="true" />{copy.heroVideoLabel}
                </PublicActionLink>
              )}
            </div>
            {socialLinks.length > 0 && !isSectionVisible(settings, 'credentials') && (
              <div className="vm-hero-follow">
                {copy.connectLabel && <span>{copy.connectLabel}</span>}
                {socialLinks.map((social) => (
                  <a
                    key={social.id || social.platform}
                    href={isYoutubeHomepage(social.url) ? youtubeUrl : social.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.platform}
                  >
                    {renderSocialIcon(social.platform)}
                  </a>
                ))}
              </div>
            )}
          </div>

          {showPortrait && (heroVideo ? (
            <div className="vm-hero-media vm-hero-media--video">
              <VideoPlayer url={heroVideo} poster={heroPortrait} autoPlay={false} />
            </div>
          ) : (
            <div className={useCutout ? 'vm-hero-media vm-hero-media--cutout' : 'vm-hero-media'}>
              <img
                src={useCutout ? portraitCutout : heroPortrait}
                alt={brandName || 'Doctor portrait'}
                fetchPriority={preview ? 'auto' : 'high'}
                onError={useCutout ? () => setCutoutUnavailable(true) : undefined}
              />
            </div>
          ))}
        </div>
      </div>

      {(hero?.badge || consultations.length > 0) && (
        <div className="vm-hero-directory">
          <div className="container vm-hero-directory-inner">
            {hero?.badge && <p>{hero.badge}</p>}
            {consultations.length > 0 && (
              <nav className="vm-consultation-nav" aria-label="Consultation areas">
                <ul>
                  {consultations.map((program) => {
                    const Icon = consultationIcons.get(programSlug(program)) || CalendarDays;
                    return (
                      <li key={program.id || program.title}>
                        <PublicActionLink to={programDetailPath(program)}>
                          <Icon size={18} aria-hidden="true" />
                          <span>{program.title}</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </PublicActionLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}
          </div>
        </div>
      )}

      {hero?.stats?.length > 0 && (
        <div className="container">
          <dl className="vm-hero-stats">
            {hero.stats.map((stat) => (
              <div key={stat.id || stat.label}>
                <dt className="vm-stat-lbl">{stat.label}</dt>
                <dd className="vm-stat-val">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
