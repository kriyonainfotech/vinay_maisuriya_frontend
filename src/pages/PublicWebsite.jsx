import { Children, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, ExternalLink, Pause, Play, Star } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { CardSlider } from '../components/ui/CardSlider';
import { EditorialHeroPortrait } from '../components/ui/EditorialHeroPortrait';
import { EditorialSiteFooter, EditorialSiteHeader, getEditorialLinks } from '../components/ui/EditorialSiteChrome';
import { HomeContactForms } from '../components/ui/HomeContactForms';
import { Modal } from '../components/ui/Modal';
import { PublicActionLink } from '../components/ui/PublicActionLink';
import { VideoPlayer } from '../components/ui/VideoPlayer';
import { useSiteContent } from '../context/SiteContentContext';

import { usePublicPageAnchor } from '../hooks/usePublicPageAnchor';
import { enrichHomeContent } from '../utils/homeContentDefaults';
import { enrichProgram, getFeaturedPrograms, getProgramKind, getProgramPriceLabel } from '../utils/programDetails';
import { isYoutubeHomepage, programAnchor, programDetailPath, resolveDoctorYoutubeUrl } from '../utils/publicNavigation';
import { getHeroCopy, getHomeOrder, getSiteCopy, isSectionVisible, publicHref } from '../utils/siteSettings';
import './PublicWebsite.css';
import './EditorialHome.css';

const disciplines = [
  { id: 'homeopathy', label: 'Homeopathy', image: '/images/editorial/directory-homeopathy.jpg' },
  { id: 'astrology', label: 'Astrology', image: '/images/editorial/directory-astrology.jpg' },
  { id: 'meditation', label: 'Meditation', image: '/images/editorial/directory-meditation.jpg' },
];

const coursePhoto = '/images/editorial/diabetes-course.jpg';
const defaultProgramImages = new Set([
  '/images/editorial/program-homeopathy.jpg',
  '/images/editorial/program-astrology.jpg',
  '/images/editorial/program-meditation.jpg',
  coursePhoto,
]);
function HomeHeader({ content, links, bookingLink }) {
  const { announcement, header, hero, siteSettings } = content;
  const copy = getSiteCopy(siteSettings);
  const heroCopy = getHeroCopy(siteSettings, hero?.copy, hero?.introVideoUrl);
  const customAction = publicHref(copy.headerButtonUrl);
  const action = {
    href: customAction || publicHref(heroCopy.heroPrimaryUrl) || bookingLink,
    label: header?.ctaLabel || hero?.primaryCta,
  };
  const showCopy = heroCopy.heroShowCopy === 'true';
  const showPortrait = isSectionVisible(siteSettings, 'heroPortrait');
  const video = showPortrait && hero?.mediaType === 'video' && publicHref(hero.backgroundVideo);

  return (
    <EditorialSiteHeader announcement={announcement} brand={header?.brandName || hero?.headline || 'Dr. Vinay Maisuriya'}
      header={header} legacyLogo={copy.brandLogo} nameOnly={copy.headerNameOnly === 'true'} links={links} action={action} home>
      {isSectionVisible(siteSettings, 'hero') && (showPortrait || showCopy) && (
        <div className={showCopy ? 'eh-hero eh-hero--with-copy' : 'eh-hero'}>
          <div className="eh-watermark" aria-hidden="true">
            {(header?.monogram ?? 'VM').slice(0, 2).split('').map((letter, index) => <span key={index}>{letter}</span>)}
          </div>
          {showCopy && (
            <div className="eh-hero-editorial-copy">
              {heroCopy.heroKicker && <p className="eh-kicker">{heroCopy.heroKicker}</p>}
              {hero?.headline && <h2>{hero.headline}</h2>}
              {hero?.subheadline && <p>{hero.subheadline}</p>}
              {hero?.badge && <p className="eh-kicker">{hero.badge}</p>}
              {(heroCopy.portraitBadge || heroCopy.portraitSeal) && <p className="eh-kicker">{heroCopy.portraitBadge || heroCopy.portraitSeal}</p>}
              <div className="eh-actions">
                {action.href && hero?.primaryCta && <PublicActionLink className="eh-pill" to={action.href}>{hero.primaryCta}</PublicActionLink>}
                {hero?.secondaryCta && publicHref(heroCopy.heroSecondaryUrl) && <PublicActionLink className="eh-text-button" to={heroCopy.heroSecondaryUrl}>{hero.secondaryCta}</PublicActionLink>}
                {heroCopy.heroVideoLabel && publicHref(heroCopy.heroVideoUrl) && <PublicActionLink className="eh-text-button" to={heroCopy.heroVideoUrl}>{heroCopy.heroVideoLabel}</PublicActionLink>}
              </div>
            </div>
          )}
          {video && <div className="eh-hero-video"><VideoPlayer url={video} poster={hero.backgroundImage} autoPlay={false} /></div>}
          {showPortrait && !video && <EditorialHeroPortrait image={hero?.backgroundImage} brand={header?.brandName}
            useSavedImage={heroCopy.heroPortraitSource === 'saved'} />}
        </div>
      )}
    </EditorialSiteHeader>
  );
}

function HomeSections({ settings, children }) {
  const byKey = new Map();
  Children.forEach(children, (section) => {
    if (section) byKey.set(section.props['data-home-section'], section);
  });
  const order = getHomeOrder(settings).filter((key) => isSectionVisible(settings, key) && byKey.has(key));
  const adjacent = Math.abs(order.indexOf('testimonials') - order.indexOf('videos')) === 1 &&
    order.includes('testimonials') && order.includes('videos');
  return order.map((key, index) => {
    if (!adjacent || !['testimonials', 'videos'].includes(key)) return byKey.get(key);
    if (['testimonials', 'videos'].includes(order[index - 1])) return null;
    return (
      <div className="eh-band eh-band--border" key="learnings-band">
        <div className="eh-container eh-learnings-grid">{byKey.get(key)}{byKey.get(order[index + 1])}</div>
      </div>
    );
  });
}

function PracticeStrip({ content, copy }) {
  const stats = content.hero?.stats || [];
  if (!copy.practiceStripLabel && !stats.length) return null;
  const solo = !stats.length || !copy.practiceStripLabel;
  return (
    <section data-home-section="hero" className="eh-practice-strip" aria-label="Practice credentials">
      <div className={solo ? 'eh-container eh-container--solo' : 'eh-container'}>
        {copy.practiceStripLabel && <p>{copy.practiceStripLabel}</p>}
        {stats.length > 0 && <dl>
          {stats.map((stat) => <div key={stat.id || stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}
        </dl>}
      </div>
    </section>
  );
}

function HomeInfo({ title, children }) {
  if (!title) return null;
  return (
    <details className="eh-home-info">
      <summary>{title}</summary>
      {children}
    </details>
  );
}

function categoryOf(program) {
  const description = [program.slug, program.title, program.category, program.track].filter(Boolean).join(' ').toLowerCase();
  if (getProgramKind(program) === 'course' && /meditat|mind.body/.test(description)) return 'meditation';
  return disciplines.find(({ id }) => description.includes(id))?.id;
}

function getDirectoryPhoto(program) {
  if (program.image && !defaultProgramImages.has(program.image)) return { src: program.image, alt: program.imageAlt || '' };
  const categoryPhoto = disciplines.find(({ id }) => id === categoryOf(program))?.image;
  return { src: program.image === coursePhoto ? '/images/editorial/directory-diabetes.jpg' : categoryPhoto || program.image, alt: '' };
}

function ServicesBand({ programs, section, cardLabel, copy }) {
  const [filter, setFilter] = useState('all');
  const choices = [{ id: 'all', label: 'All' }, ...disciplines, { id: 'course', label: 'Courses' }];
  const visiblePrograms = programs.filter((program) => filter === 'all' ||
    (filter === 'course' ? getProgramKind(program) === 'course' : categoryOf(program) === filter));
  const gallery = [1, 2, 3].map((id) => ({
    id,
    src: section?.gallery?.['galleryImage' + id] ?? copy['galleryImage' + id],
    caption: section?.gallery?.['galleryCaption' + id] ?? copy['galleryCaption' + id],
  })).filter((photo) => photo.src);
  const visibleChoices = choices.filter(({ id }) => id === 'all' || programs.some((program) =>
    id === 'course' ? getProgramKind(program) === 'course' : categoryOf(program) === id));

  const renderServiceCard = (program, loopCopy = false) => {
    const { src, alt } = getDirectoryPhoto(program);
    return (
      <article
        key={`${loopCopy ? 'loop-' : ''}${program.id || program.title}`}
        id={loopCopy ? undefined : programAnchor(program)}
        className="eh-card eh-service"
        aria-hidden={loopCopy || undefined}
      >
        {src && (
          <img className="eh-service-media" src={src} alt={loopCopy ? '' : alt} loading="lazy" />
        )}
        <div className="eh-service-body">
          <div>
            {program.badge && <p className="eh-kicker">{program.badge}</p>}
            <h3>{program.title}</h3>
            <p>{program.summary}</p>
          </div>
          <div>
            <p className="eh-service-meta">{[program.duration, program.format, getProgramPriceLabel(program)].filter(Boolean).join(' · ')}</p>
            <Link
              className="eh-text-button"
              to={programDetailPath(program)}
              aria-label={loopCopy ? undefined : cardLabel + ' ' + program.title}
              tabIndex={loopCopy ? -1 : undefined}
            >
              {cardLabel}<ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="services" className="eh-band eh-band--cool eh-band--border">
      <div className="eh-container">
        <div className="eh-section-head">
          {section?.eyebrow && <p className="eh-kicker">{section.eyebrow}</p>}
          {section?.title && <h2>{section.title}</h2>}
          {section?.subtitle && <p>{section.subtitle}</p>}
        </div>
        {gallery.length > 0 && <div className="eh-three-up eh-gallery">
          {gallery.map((photo) => <figure key={photo.id} className="eh-card">
            <img src={photo.src} alt="" loading="lazy" />{photo.caption && <figcaption className="eh-kicker">{photo.caption}</figcaption>}
          </figure>)}
        </div>}
        <div className="eh-directory-head" id="programs">
          <h3 id="home-services-heading">{copy.directoryLabel}</h3>
          <div className="eh-filters" role="group" aria-label="Filter services">
            {visibleChoices.map(({ id, label }) => (
              <button type="button" key={id} className="eh-filter" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
        </div>
        <div id="services-grid">
          {visiblePrograms.length > 0 ? (
            <CardSlider
              key={filter}
              name="home-services"
              count={visiblePrograms.length}
              showControls={false}
              loopTail={visiblePrograms.slice(0, 3).map((program) => renderServiceCard(program, true))}
            >
              {visiblePrograms.map((program) => renderServiceCard(program))}
            </CardSlider>
          ) : <p role="status" className="eh-empty">No services are listed in this category.</p>}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ entry, openLabel, onSelect }) {
  const quoteRef = useRef(null);
  const [truncated, setTruncated] = useState(false);
  const rating = entry.rating || 5;

  useEffect(() => {
    const quote = quoteRef.current;
    let active = true;
    const measure = () => {
      if (active) setTruncated(quote.scrollHeight > quote.clientHeight + 1);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(quote);
    measure();
    document.fonts?.ready.then(measure);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [entry.quote]);

  return (
    <figure className="eh-card eh-quote">
      <div className="eh-stars" aria-label={rating + ' out of 5 stars'} role="img">
        {Array.from({ length: rating }, (_, index) => <Star size={15} fill="currentColor" key={index} aria-hidden="true" />)}
      </div>
      <blockquote ref={quoteRef}>“{entry.quote}”</blockquote>
      <figcaption><strong>{entry.author}</strong>{entry.role && <span>{entry.role}</span>}</figcaption>
      {truncated && (
        <button className="eh-text-button" type="button" aria-label={'Read review by ' + entry.author}
          onClick={() => onSelect(entry)}>{openLabel || 'Read review'} <ArrowRight size={14} aria-hidden="true" /></button>
      )}
    </figure>
  );
}

function TestimonialList({ section, entries, onSelect, copy, reviewOpen }) {
  const cardsRef = useRef(null);
  const [rotation, setRotation] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [interaction, setInteraction] = useState({ hover: false, focus: false });
  const [visible, setVisible] = useState(false);
  const canShuffle = entries.length > 2;
  const start = entries.length ? (rotation * 2) % entries.length : 0;
  const currentReviews = entries.slice(start, start + 2);
  if (canShuffle && currentReviews.length === 1) currentReviews.push(entries[0]);
  const rotating = canShuffle && playing && visible && !interaction.hover && !interaction.focus && !reviewOpen;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pauseForReducedMotion = () => {
      if (preference.matches) setPlaying(false);
    };
    pauseForReducedMotion();
    preference.addEventListener('change', pauseForReducedMotion);
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.25);
    }, { threshold: 0.25 });
    observer.observe(cardsRef.current);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', pauseForReducedMotion);
    };
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setRotation((current) => current + 1);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [rotating]);

  const setInteractionState = (key, value) => setInteraction((current) => ({ ...current, [key]: value }));

  return (
    <section className="eh-learnings-column" id="testimonials"
      onMouseEnter={() => setInteractionState('hover', true)} onMouseLeave={() => setInteractionState('hover', false)}
      onFocus={() => setInteractionState('focus', true)} onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInteractionState('focus', false);
      }}>
      {section?.eyebrow && <p className="eh-kicker">{section.eyebrow}</p>}
      <h2>{section?.title || 'Patient Stories'}</h2>
      {section?.subtitle && <p>{section.subtitle}</p>}
      {canShuffle && (
        <button className="eh-filter eh-review-playback" type="button" aria-controls="testimonial-cards" onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          {playing ? 'Pause review shuffle' : 'Play review shuffle'}
        </button>
      )}
      <div className={rotation ? 'eh-quotes eh-quotes--shuffled' : 'eh-quotes'} id="testimonial-cards" ref={cardsRef}>
        {currentReviews.map((entry) => (
          <TestimonialCard key={rotation + ':' + (entry.id || entry.author)} entry={entry} openLabel={copy.reviewsOpenLabel} onSelect={onSelect} />
        ))}
      </div>
    </section>
  );
}

function LearningList({ section, entries, youtubeUrl, copy, onSelect }) {
  const coverImage = section?.coverImage !== undefined
    ? section.coverImage
    : (copy.learningCoverImage ?? '/images/editorial/learning-cover.jpg');
  return (
    <section className="eh-learnings-column eh-learning" id="learnings">
      <div className="eh-card" id="podcast">
        {coverImage && <img src={coverImage} alt="" loading="lazy" />}
        <div className="eh-learning-body">
          {section?.eyebrow && <p className="eh-kicker">{section.eyebrow}</p>}
          <h2>{section?.title || 'Recent Learnings'}</h2>
          {section?.subtitle && <p>{section.subtitle}</p>}
          <ul>{entries.map((entry) => <li key={entry.id || entry.title}>
            <button type="button" onClick={() => onSelect(entry)}><Play size={15} aria-hidden="true" />{entry.title}</button>
          </li>)}</ul>
          {youtubeUrl && <a href={youtubeUrl} target="_blank" rel="noreferrer" className="eh-pill">{copy.youtubeButton}<ExternalLink size={14} aria-hidden="true" /></a>}
        </div>
      </div>
    </section>
  );
}

export function PublicWebsite({ previewContent } = {}) {
  const { siteContent: publishedContent, loading, error, refreshSiteContent } = useSiteContent();
  const siteContent = previewContent || publishedContent;
  usePublicPageAnchor(!previewContent && Boolean(siteContent) && !loading);
  const [booking, selectService] = useState('');
  const [dialog, setDialog] = useState(null);

  if (!previewContent && (loading || error || !siteContent)) {
    return (
      <div className="vm-page-loader">
        {loading ? <><div className="vm-spinner" /><p>Loading website…</p></> : <>
          <h2>Backend Connection Required</h2>
          <p>{error || 'Unable to load website content.'}</p>
          <Button variant="gold" onClick={refreshSiteContent}>Retry Connection</Button>
        </>}
      </div>
    );
  }

  const content = enrichHomeContent(siteContent);
  const {
    header, hero, about, statement, credentials, programsSection, programs = [], testimonialsSection,
    testimonials = [], podcastsSection, podcasts = [], footer, awards = [], siteSettings: settings,
  } = content;
  const copy = getSiteCopy(settings);
  const youtubeUrl = resolveDoctorYoutubeUrl(content);
  const links = getEditorialLinks(content, true);
  const featured = getFeaturedPrograms(programs, programsSection, settings).map(enrichProgram);
  const bookingLink = isSectionVisible(settings, 'contact') ? '#book-consultation' : '';
  const videoUrl = dialog?.type === 'video' && (isYoutubeHomepage(dialog.entry.videoUrl) ? youtubeUrl : dialog.entry.videoUrl);
  const closeDialog = () => setDialog(null);

  return (
    <div className="eh-home" id="top">
      <HomeHeader content={content} links={links} bookingLink={bookingLink} />
      <main>
        <HomeSections settings={settings}>
          <PracticeStrip key="hero" data-home-section="hero" content={content} copy={copy} />
          {!!featured.length && (
            <section key="spotlight" data-home-section="spotlight" className="eh-band eh-band--cool eh-spotlight" id="featured-program">
              <span id="featured-course" />
              <span id="book" />
              <div className={featured.length > 1 ? 'eh-container eh-spotlight-inner eh-spotlight-inner--multi' : 'eh-container eh-spotlight-inner'}>
                <div className={featured.length > 1 ? 'eh-spotlight-grid' : undefined}>
                {featured.map((program, index) => (
                  <article className="eh-feature" key={program.id || program.title}>
                    <div className="eh-feature-copy">
                      {copy.featuredLabel && <p className="eh-kicker">{copy.featuredLabel}</p>}
                      <h2>{(index === 0 && copy.featuredHeadline) || program.title}</h2>
                      <p>{(index === 0 && copy.featuredSummary) || program.summary}</p>
                      <p className="eh-feature-meta">{(index === 0 && copy.featuredMeta) ||
                        [program.duration, program.format, getProgramPriceLabel(program)].filter(Boolean).join(' · ')}</p>
                      <div className="eh-actions">
                        {bookingLink && copy.featuredBookingLabel && <a className="eh-pill" href={bookingLink} onClick={() => selectService(program.title)}>
                          <CalendarDays size={16} aria-hidden="true" />{copy.featuredBookingLabel}
                        </a>}
                        {copy.featuredButton && <PublicActionLink className={bookingLink && copy.featuredBookingLabel ? 'eh-text-button' : 'eh-pill'}
                          to={index === 0 ? copy.featuredUrl : ''} fallback={programDetailPath(program)}>
                          {copy.featuredButton}<ArrowRight size={15} aria-hidden="true" />
                        </PublicActionLink>}
                      </div>
                    </div>
                    <Link to={programDetailPath(program)} className="eh-cover" aria-label={`View details for ${program.title}`}>
                      {(program.image || (index === 0 && copy.featuredImage)) && <img
                        src={(index === 0 && copy.featuredImage) ||
                          (program.image === coursePhoto ? '/images/editorial/featured-nutrition.jpg' : program.image)}
                        alt={(index === 0 && copy.featuredImage) || program.image === coursePhoto ? '' : program.imageAlt || ''} loading="lazy" />}
                      <div><p className="eh-kicker">{header?.brandName}</p><h3>{(index === 0 && copy.featuredCoverTitle) || program.title}</h3>
                        {program.duration && <p className="eh-kicker">{program.duration}</p>}
                      </div>
                    </Link>
                  </article>
                ))}
                </div>
              </div>
            </section>
          )}
          <section key="bio" data-home-section="bio" className="eh-band eh-band--border" id="about">
            <div className="eh-container eh-container--feature eh-about">
              {about.image && <img className="eh-about-portrait" src={about.image} alt={header?.brandName || 'Practice portrait'} loading="lazy" />}
              <div className="eh-feature-copy">
                <div>{about.eyebrow && <p className="eh-about-intro">{about.eyebrow}</p>}
                  <h2>{about.title || header?.brandName}</h2></div>
                {(about.paragraphs || []).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </div>
            </div>
          </section>
          {(statement.headline || statement.subtext) && (
            <HomeInfo key="statement" data-home-section="statement" title={statement.headline || statement.eyebrow}>
              {statement.eyebrow && <p className="eh-kicker">{statement.eyebrow}</p>}
              <p>{statement.subtext}</p>
            </HomeInfo>
          )}
          {(credentials.items?.length > 0 || credentials.socialLinks?.length > 0) && (
            <HomeInfo key="credentials" data-home-section="credentials" title={credentials.title || credentials.eyebrow || copy.credentialsLabel}>
              {credentials.eyebrow && <p className="eh-kicker">{credentials.eyebrow}</p>}
              {credentials.image && <img className="eh-credentials-image" src={credentials.image} alt="" loading="lazy" />}
              {credentials.items?.length > 0 && <ul>{credentials.items.map((item) => <li key={item}>{item}</li>)}</ul>}
              {credentials.socialLinks?.length > 0 && <>
                {credentials.socialHeading && <p className="eh-kicker">{credentials.socialHeading}</p>}
                <div className="eh-actions">{credentials.socialLinks.map((social) => (
                  <PublicActionLink className="eh-social" key={social.id || social.platform}
                    to={isYoutubeHomepage(social.url) ? youtubeUrl : social.url}
                    target="_blank" rel="noreferrer">{social.platform}</PublicActionLink>
                ))}</div>
              </>}
            </HomeInfo>
          )}
          {awards.length > 0 && <HomeInfo key="awards" data-home-section="awards" title={copy.awardsLabel}>
            <ul>{awards.map((award) => <li key={award.id || award.title}>{[award.title, award.subtitle, award.year].filter(Boolean).join(' · ')}</li>)}</ul>
          </HomeInfo>}
          <ServicesBand key="programs" data-home-section="programs" programs={programs.map(enrichProgram)} section={programsSection}
            cardLabel={programsSection?.cardCtaLabel || 'View Details'} copy={copy} />
          <TestimonialList key="testimonials" data-home-section="testimonials" section={testimonialsSection} entries={testimonials}
            onSelect={(entry) => setDialog({ type: 'review', entry })} copy={copy} reviewOpen={dialog?.type === 'review'} />
          <LearningList key="videos" data-home-section="videos" section={podcastsSection} entries={podcasts} youtubeUrl={youtubeUrl}
            copy={copy} onSelect={(entry) => setDialog({ type: 'video', entry })} />
          <HomeContactForms key="contact" data-home-section="contact" content={content} programs={programs}
            booking={booking} selectService={selectService} copy={copy} preview={Boolean(previewContent)} />
        </HomeSections>
      </main>
      <EditorialSiteFooter home footer={footer} links={links} onPolicy={(entry) => setDialog({ type: 'policy', entry })} />
      <Modal isOpen={Boolean(dialog)} onClose={closeDialog}
        title={dialog?.entry.title || dialog?.entry.author}
        size={dialog?.type === 'video' ? 'lg' : 'md'}
        footer={<Button onClick={closeDialog}>{copy.closeLabel}</Button>}>
        {dialog?.type === 'review' && <blockquote>{dialog.entry.quote}</blockquote>}
        {dialog?.type === 'policy' && <p>{dialog.entry.content}</p>}
        {dialog?.type === 'video' && <div className="eh-dialog-video">
          {videoUrl && !isYoutubeHomepage(videoUrl) && videoUrl !== youtubeUrl && <VideoPlayer url={videoUrl} poster={dialog.entry.thumbnail} autoPlay={false} />}
          {dialog.entry.description && <p>{dialog.entry.description}</p>}
          {videoUrl && <a href={videoUrl} target="_blank" rel="noreferrer" className="eh-text-button">{copy.homeVideoWatchLabel}</a>}
        </div>}
      </Modal>
    </div>
  );
}

