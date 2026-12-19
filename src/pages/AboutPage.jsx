import { useState } from 'react';
import { ArrowDown, ArrowRight, Check, ExternalLink, Play, Quote, Youtube } from 'lucide-react';
import { BookingModal } from '../components/modals/BookingModal';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EditorialSiteFooter, EditorialSiteHeader, getEditorialLinks } from '../components/ui/EditorialSiteChrome';
import { PublicActionLink } from '../components/ui/PublicActionLink';
import { VideoPlayer } from '../components/ui/VideoPlayer';
import { useSiteContent } from '../context/SiteContentContext';
import { usePublicPageAnchor } from '../hooks/usePublicPageAnchor';
import { getAboutPageContent } from '../utils/aboutPageContent';
import { resolveDoctorYoutubeUrl } from '../utils/publicNavigation';
import { getSiteCopy, isSectionVisible, publicHref } from '../utils/siteSettings';
import './AboutPage.css';

function StoryCard({ story, onOpen }) {
  const hasBullets = Array.isArray(story.bullets) && story.bullets.length > 0;
  const showDetails = story.buttonLabel && (story.details || story.videoUrl || story.bookingService || hasBullets);
  return (
    <article className="about-chapter">
      {story.image && (
        <div className="about-chapter-media">
          <img src={story.image} alt={story.imageAlt || story.title || ''} loading="lazy" />
        </div>
      )}
      <div className="about-chapter-body">
        {story.label && <p className="eh-kicker">{story.label}</p>}
        <h3>{story.title}</h3>
        {story.summary && <p className="about-story-summary">{story.summary}</p>}
        {hasBullets && !showDetails && (
          <ul className="about-story-bullets">
            {story.bullets.map((item, idx) => (
              <li key={idx}>
                <Check size={14} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
        {showDetails && (
          <button type="button" className="eh-text-button" onClick={() => onOpen(story)}>
            {story.buttonLabel}
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}

export function AboutPage({ previewContent } = {}) {
  const { siteContent: publishedContent, loading, error, refreshSiteContent } = useSiteContent();
  const siteContent = previewContent || publishedContent;
  usePublicPageAnchor(!previewContent && Boolean(siteContent) && !loading);
  const [bookingService, setBookingService] = useState(null);
  const [selectedEntry, setSelectedEntry] = useState(null);

  const page = siteContent && getAboutPageContent(siteContent);

  if (loading && !previewContent) {
    return (
      <div className="vm-page-loader" role="status">
        <span className="vm-spinner" />
        Loading profile…
      </div>
    );
  }
  if (!page || (error && !previewContent)) {
    return (
      <div className="vm-page-loader">
        <p>{error || 'Unable to load the About page.'}</p>
        <Button variant="gold" onClick={refreshSiteContent}>Try Again</Button>
      </div>
    );
  }

  const { announcement, header, footer } = siteContent;
  const settings = siteContent.siteSettings;
  const copy = getSiteCopy(settings);
  const youtubeUrl = resolveDoctorYoutubeUrl(siteContent);
  const {
    aboutPageIntro: intro,
    aboutPagePractice: practice,
    aboutPageStories: stories,
    aboutPageStats: stats,
    aboutPagePhilosophy: philosophy,
    aboutPageMedia: media,
    aboutPageQuote: quoteBlock,
    aboutPageEvents: events,
    aboutPageClosing: closing,
  } = page;

  const openBooking = (service = '') => {
    setSelectedEntry(null);
    setBookingService(service);
  };

  const showPractice = isSectionVisible(settings, 'aboutPractice');
  const showStories = isSectionVisible(settings, 'aboutStories') && stories.length > 0;
  const showPhilosophy = isSectionVisible(settings, 'aboutPhilosophy') && (philosophy.title || philosophy.text);
  const links = getEditorialLinks(siteContent);
  const headerActionHref = publicHref(copy.headerButtonUrl);
  const headerAction = headerActionHref ? {
    href: headerActionHref.startsWith('#') ? '/' + headerActionHref : headerActionHref,
    label: header?.ctaLabel,
  } : { label: closing.bookingLabel, onClick: () => openBooking() };

  return (
    <div className="eh-home about-page" id="top">
      <EditorialSiteHeader announcement={announcement} brand={header?.brandName || intro.title} header={header} legacyLogo={copy.brandLogo}
        nameOnly={copy.headerNameOnly === 'true'} links={links} action={headerAction}>
        {isSectionVisible(settings, 'aboutHero') && <section aria-labelledby="about-title">
          <div className="eh-container about-masthead">
            <div className="about-masthead-copy">
              {intro.eyebrow && <p className="eh-kicker">{intro.eyebrow}</p>}
              <h1 id="about-title">{intro.title || header?.brandName}</h1>
              {intro.subtitle && <p className="about-masthead-subtitle">{intro.subtitle}</p>}
              {intro.exploreLabel && (showPractice || showPhilosophy || showStories) && (
                <a href="#about-practice" className="eh-pill">
                  <ArrowDown size={18} aria-hidden="true" />
                  {intro.exploreLabel}
                </a>
              )}
            </div>
            {intro.image && (
              <div className="about-masthead-portrait">
                <img src={intro.image} alt={intro.imageAlt || ''} fetchPriority="high" />
              </div>
            )}
          </div>
        </section>}
      </EditorialSiteHeader>

      <main>
        {isSectionVisible(settings, 'aboutStats') && stats.length > 0 && (
          <section className="eh-practice-strip about-stats" aria-label="Practice highlights">
            <dl className="eh-container">
              {stats.map((stat) => (
                <div key={stat.id || stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>
              ))}
            </dl>
          </section>
        )}
        {(showPractice || showPhilosophy) && (
          <section className="about-section" id="about-practice" aria-label={practice.practiceTitle || 'About the practice'}>
            <div className="eh-container about-practice">
              {showPractice && practice.practiceImage && <img className="about-practice-image" src={practice.practiceImage}
                alt={practice.practiceImageAlt || ''} loading="lazy" />}
              <div className="about-practice-body">
                {showPractice && (
                  <div className="about-practice-copy">
                    {practice.practiceTitle && <h2>{practice.practiceTitle}</h2>}
                    {practice.practiceText && <p className="about-practice-lead">{practice.practiceText}</p>}
                    {copy.practiceFocus && <p className="about-practice-lead">{copy.practiceFocus}</p>}
                  </div>
                )}

                {showPhilosophy && (
                  <div className="about-philosophy-card">
                    {philosophy.eyebrow && <p className="eh-kicker">{philosophy.eyebrow}</p>}
                    {philosophy.title && (showPractice && practice.practiceTitle
                      ? <h3>{philosophy.title}</h3>
                      : <h2>{philosophy.title}</h2>)}
                    {philosophy.text && <p className="about-practice-lead">{philosophy.text}</p>}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {showStories && (
          <section className="about-section about-stories"
            id={showPractice || showPhilosophy ? undefined : 'about-practice'} aria-labelledby="about-stories-title">
            <div className="eh-container">
              <div className="about-section-heading">
                <h2 id="about-stories-title">{copy.aboutStoriesLabel}</h2>
              </div>
              <div className="about-chapters-list">
                {stories.map((story, idx) => (
                  <StoryCard key={story.id || idx} story={story} onOpen={setSelectedEntry} />
                ))}
              </div>
            </div>
          </section>
        )}

        {isSectionVisible(settings, 'aboutMedia') && media.items?.length > 0 && (
          <section className="about-section about-media" aria-label={media.title || 'Awards and recognition'}>
            <div className="eh-container">
              <div className="about-section-heading">
                {copy.aboutMediaLabel && <p className="eh-kicker">{copy.aboutMediaLabel}</p>}
                {media.title && <h2>{media.title}</h2>}
              </div>
              <div className="about-media-list">
                {media.items.map((entry, idx) => (
                  <article key={entry.id || entry.title || idx} className="about-media-row">
                    {entry.image && (
                      <div className="about-media-thumb">
                        <img src={entry.image} alt={entry.imageAlt || ''} loading="lazy" />
                      </div>
                    )}
                    <div className="about-media-body">
                      {entry.label && <p className="eh-kicker">{entry.label}</p>}
                      <h3>{entry.title}</h3>
                      {entry.summary && <p>{entry.summary}</p>}
                    </div>
                    {entry.buttonLabel && (entry.details || entry.videoUrl || entry.image) && (
                      <div className="about-media-action">
                        <button type="button" className="eh-text-button about-media-btn" onClick={() => setSelectedEntry(entry)}>
                          {entry.buttonLabel}
                          {entry.videoUrl ? <Play size={15} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />}
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {isSectionVisible(settings, 'aboutQuote') && quoteBlock?.quote && (
          <section className="about-section about-quote-band">
            <div className="eh-container about-quote-grid">
              {quoteBlock.image && (
                <div className="about-quote-image">
                  <img src={quoteBlock.image} alt="" loading="lazy" />
                </div>
              )}
              <blockquote className="about-quote-card">
                <Quote size={28} className="about-quote-icon" aria-hidden="true" />
                <p className="about-quote-text">“{quoteBlock.quote}”</p>
                {(quoteBlock.author || quoteBlock.role) && (
                  <footer className="about-quote-footer">
                    <strong>{quoteBlock.author}</strong>
                    {quoteBlock.role && <span>{quoteBlock.role}</span>}
                  </footer>
                )}
              </blockquote>
            </div>
          </section>
        )}

        {isSectionVisible(settings, 'aboutEvents') && events?.items?.length > 0 && (
          <section className="about-section about-events" aria-label={events.title || 'Events'}>
            <div className="eh-container">
              <div className="about-section-heading">
                {copy.aboutEventsLabel && <p className="eh-kicker">{copy.aboutEventsLabel}</p>}
                {events.title && <h2>{events.title}</h2>}
                {events.subtitle && <p className="about-events-sub">{events.subtitle}</p>}
              </div>

              <div className={`about-events-showcase about-events-showcase--${events.items.length === 1 ? 'single' : events.items.length === 2 ? 'pair' : 'bento'}`}>
                {events.items.map((item, idx) => (
                  <article
                    key={item.id || item.title || idx}
                    className={`about-event-card${events.items.length >= 3 && idx === 0 ? ' about-event-card--featured' : ''}`}
                  >
                    {item.image && (
                      <div className="about-event-media">
                        <img src={item.image} alt="" loading="lazy" />
                      </div>
                    )}
                    <div className="about-event-body">
                      <h3>{item.title}</h3>
                      {item.caption && <p>{item.caption}</p>}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {isSectionVisible(settings, 'aboutClosing') && (closing.title || closing.text || closing.bookingLabel || closing.contactLabel) && (
          <section className="about-section about-closing">
            <div className="eh-container about-closing-inner">
              <div>
                <p className="eh-kicker">
                  {copy.aboutClosingLabel}
                </p>
                {closing.title && <h2>{closing.title}</h2>}
                {closing.text && <p>{closing.text}</p>}
              </div>
              <div className="about-closing-actions">
                {closing.bookingLabel && (
                  <button type="button" className="eh-pill" onClick={() => openBooking()}>
                    {closing.bookingLabel}
                  </button>
                )}
                {copy.aboutYoutubeLabel && <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="eh-text-button"
                >
                  <Youtube size={17} />
                  {copy.aboutYoutubeLabel}
                  <ExternalLink size={14} />
                </a>}
                {closing.contactLabel && (
                  <PublicActionLink to={copy.aboutContactUrl} fallback="/#contact" className="eh-text-button">
                    {closing.contactLabel}
                    <ArrowRight size={16} aria-hidden="true" />
                  </PublicActionLink>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <EditorialSiteFooter footer={footer} links={links} onPolicy={setSelectedEntry} />

      <Modal
        isOpen={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        title={selectedEntry?.title}
        subtitle={selectedEntry?.label}
        size={selectedEntry?.videoUrl ? 'lg' : 'md'}
        footer={
          selectedEntry?.bookingService && closing.bookingLabel ? (
            <Button variant="primary" onClick={() => openBooking(selectedEntry.bookingService)}>
              {closing.bookingLabel}
            </Button>
          ) : null
        }
      >
        <div className="about-popup-body">
          {selectedEntry?.videoUrl ? (
            <VideoPlayer url={selectedEntry.videoUrl} poster={selectedEntry.image} autoPlay={false} />
          ) : (
            selectedEntry?.image && <img src={selectedEntry.image} alt={selectedEntry.imageAlt || ''} />
          )}
          {selectedEntry?.summary && <p>{selectedEntry.summary}</p>}
          {selectedEntry?.details && <p>{selectedEntry.details}</p>}
          {selectedEntry?.content && <p>{selectedEntry.content}</p>}
          {Array.isArray(selectedEntry?.bullets) && selectedEntry.bullets.length > 0 && (
            <ul className="about-story-bullets" style={{ marginTop: 4 }}>
              {selectedEntry.bullets.map((item, idx) => (
                <li key={idx}>
                  <Check size={14} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Modal>

      <BookingModal
        isOpen={bookingService !== null}
        onClose={() => setBookingService(null)}
        initialService={bookingService || ''}
      />
    </div>
  );
}
