import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  ChevronDown,
  Clock,
  ClipboardList,
  Layers,
  MessageSquare,
  Sparkles,
  Video,
} from 'lucide-react';
import { BookingModal } from '../components/modals/BookingModal';
import { Button } from '../components/ui/Button';
import { CardSlider } from '../components/ui/CardSlider';
import { CourseSessionStatus, hasGroupSessions, useCourseSession } from '../components/ui/CourseSessionStatus';
import { EditorialSubPage } from '../components/ui/EditorialSiteChrome';
import { PublicActionLink } from '../components/ui/PublicActionLink';
import { getSiteCopy } from '../utils/siteSettings';
import { useSiteContent } from '../context/SiteContentContext';
import { findProgramBySlug, getEnrichedPrograms, getProgramActionDefaults, getProgramBadge, getProgramKind, getProgramPriceLabel } from '../utils/programDetails';
import { programDetailPath } from '../utils/publicNavigation';
import './ProgramDetailPage.css';

function RelatedProgramsSlider({ programs, cardLabel }) {
  const renderCard = (program, loopCopy = false) => (
    <Link
      key={program.id || program.slug}
      to={programDetailPath(program)}
      className="vm-detail-other-card"
      aria-hidden={loopCopy || undefined}
      tabIndex={loopCopy ? -1 : undefined}
    >
      <div>
        {program.badge && <span className="vm-detail-other-badge">{program.badge}</span>}
        <h3>{program.title}</h3>
        <p>{program.summary}</p>
      </div>
      <span className="vm-detail-other-link">{cardLabel}</span>
    </Link>
  );

  return (
    <CardSlider
      name="related-programs"
      count={programs.length}
      loopTail={programs.slice(0, 3).map((program) => renderCard(program, true))}
    >
      {programs.map((program) => renderCard(program))}
    </CardSlider>
  );
}

export function ProgramDetailPage() {
  const { slug } = useParams();
  const { siteContent, loading, error, refreshSiteContent } = useSiteContent();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const programs = siteContent?.programs || [];
  const program = siteContent ? findProgramBySlug(programs, slug) : null;
  const { current: groupAvailability, refresh: refreshSessions } = useCourseSession(program);
  const otherPrograms = siteContent
    ? getEnrichedPrograms(programs).filter((item) => item.slug !== program?.slug)
    : [];

  useEffect(() => {
    window.scrollTo(0, 0);
    setOpenFaqIndex(0);
  }, [slug]);

  if (loading) {
    return (
      <div className="vm-page-loader" role="status">
        <span className="vm-spinner" />
        <p>Loading consultation details...</p>
      </div>
    );
  }

  if (error || !siteContent) {
    return (
      <div className="vm-page-loader">
        <h2>Backend Connection Required</h2>
        <p style={{ color: '#cbd5e1', maxWidth: 420, textAlign: 'center' }}>
          {error || 'Unable to load consultation details.'}
        </p>
        <Button variant="gold" onClick={refreshSiteContent}>
          Retry Connection
        </Button>
      </div>
    );
  }

  const { programsSection } = siteContent;
  const copy = getSiteCopy(siteContent.siteSettings);

  if (!program) {
    return (
      <EditorialSubPage content={siteContent} className="vm-detail-page">
        <main className="vm-detail-notfound">
          <div className="container">
            <span className="vm-eyebrow">{programsSection?.eyebrow || 'Services'}</span>
            <h1 className="vm-detail-notfound-title">Consultation Not Found</h1>
            <p>
              The consultation or program you requested could not be found. Browse all available
              options below.
            </p>
            <div className="vm-detail-notfound-actions">
              <Link to="/#programs" className="eh-pill">
                <ArrowLeft size={16} />
                Back to {programsSection?.title || 'Consultations & Meditation'}
              </Link>
            </div>
          </div>
        </main>
      </EditorialSubPage>
    );
  }

  const price = getProgramPriceLabel(program);
  const hasMeta = Boolean(program.duration || program.format || price);
  const isCourse = getProgramKind(program) === 'course';
  const grouped = hasGroupSessions(program);
  const badge = getProgramBadge(program);
  const bookTitle = `Book ${program.title}`;
  const actionDefaults = getProgramActionDefaults(program, copy);
  const bookingLabel = program.bookingLabel || actionDefaults.bookingLabel;
  const bookingUnavailable = grouped && !groupAvailability?.session;
  const inquiryUrl = program.inquiryUrl || actionDefaults.inquiryUrl;

  return (
    <EditorialSubPage content={siteContent} className="vm-detail-page">

      <main>
        {/* Hero / Masthead */}
        <section className="vm-detail-hero">
          <div className="container">
            <Link to="/#programs" className="vm-detail-back">
              <ArrowLeft size={15} />
              Back to {programsSection?.title || 'Consultations & Meditation'}
            </Link>

            <div className={`vm-detail-hero-grid ${program.image ? '' : 'is-single'}`}>
              <div className="vm-detail-hero-copy">
                {badge && (
                  <span className="vm-detail-badge">
                    <Sparkles size={13} />
                    {badge}
                  </span>
                )}
                <h1>{program.title}</h1>
                {program.summary && <p className="vm-detail-summary">{program.summary}</p>}

                {hasMeta && (
                  <div className="vm-detail-meta-row">
                    {program.duration && (
                      <span className="vm-detail-meta-pill">
                        <Clock size={14} />
                        {program.duration}
                      </span>
                    )}
                    {program.format && (
                      <span className="vm-detail-meta-pill">
                        <Video size={14} />
                        {program.format}
                      </span>
                    )}
                    {price && (
                      <span className="vm-detail-meta-pill vm-detail-meta-pill--gold">
                        {price}
                      </span>
                    )}
                  </div>
                )}

                <div className={grouped ? 'vm-detail-session-card' : undefined}>
                  {grouped && <CourseSessionStatus availability={groupAvailability} onRetry={refreshSessions} />}
                  <div className="vm-detail-hero-cta">
                    <button type="button" className="eh-pill" onClick={() => setBookingOpen(true)} disabled={bookingUnavailable}>
                      <CalendarPlus size={17} aria-hidden="true" />
                      {bookingLabel}
                    </button>
                    <PublicActionLink to={inquiryUrl} fallback="/#contact" className="eh-text-button">
                      <MessageSquare size={16} aria-hidden="true" />
                      {program.askLabel || actionDefaults.askLabel}
                    </PublicActionLink>
                  </div>
                </div>
              </div>

              {program.image && (
                <div className="vm-detail-hero-media">
                  <img src={program.image} alt={program.imageAlt || program.title} />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Overview + What's Included */}
        <section className="vm-detail-section vm-detail-included">
          <div className="container">
            <div className="vm-detail-overview-grid">
              <div className="vm-detail-overview-copy">
                <span className="vm-eyebrow">{isCourse ? 'About This Course' : 'About This Session'}</span>
                <h2 className="vm-section-title">{copy.programOverviewHeading}</h2>
                {program.description && (
                  <p className="vm-detail-lead">{program.description}</p>
                )}
                {program.overview && program.overview !== program.description && (
                  <p className="vm-detail-body">{program.overview}</p>
                )}
              </div>

              {program.highlights?.length > 0 && (
                <div className="vm-detail-included-card">
                  <div className="vm-detail-card-head">
                    <Layers size={18} />
                    <h3>{program.includedTitle || `What Is Included in ${program.title}`}</h3>
                  </div>
                  <ul className="vm-detail-checklist">
                    {program.highlights.map((item, idx) => (
                      <li key={idx}>
                        <span className="vm-detail-check-icon">
                          <Check size={14} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Topics / Areas Covered */}
        {program.topics?.length > 0 && (
          <section className="vm-detail-section vm-detail-topics">
            <div className="container">
              <div className="vm-detail-section-head">
                <span className="vm-eyebrow">{copy.programTopicsLabel}</span>
                <h2 className="vm-section-title">{isCourse ? copy.courseTopicsHeading : copy.programTopicsHeading}</h2>
                <p>
                  {isCourse ? 'Explore the lessons and how they apply to everyday life.' :
                    `Key themes, concerns, and goals commonly explored during a ${program.title.toLowerCase()} session.`}
                </p>
              </div>

              <div className="vm-detail-topics-grid">
                {program.topics.map((topic, idx) => (
                  <article key={idx} className="vm-detail-topic-card">
                    <span className="vm-detail-topic-num">0{idx + 1}</span>
                    <h3>{topic.title}</h3>
                    <p>{topic.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Process + Preparation */}
        {(program.processSteps?.length > 0 || program.preparation?.length > 0) && (
          <section className="vm-detail-section vm-detail-workflow">
            <div className="container">
              <div className="vm-detail-workflow-grid">
                {program.processSteps?.length > 0 && (
                  <div>
                    <span className="vm-eyebrow">{isCourse ? 'Course Format' : 'Session Flow'}</span>
                    <h2 className="vm-section-title">{copy.programWorkflowHeading}</h2>
                    <div className="vm-detail-steps">
                      {program.processSteps.map((step, idx) => (
                        <div key={idx} className="vm-detail-step">
                          <div className="vm-detail-step-num">{idx + 1}</div>
                          <div>
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {program.preparation?.length > 0 && (
                  <aside className="vm-detail-prep-card">
                    <div className="vm-detail-card-head">
                      <ClipboardList size={18} />
                      <h3>{copy.programPrepHeading}</h3>
                    </div>
                    <p className="vm-detail-prep-sub">
                      {isCourse ? 'Use what you already have to get ready for the lessons.' :
                        'Keep these ready so you get the maximum clarity from your session:'}
                    </p>
                    <ul className="vm-detail-prep-list">
                      {program.preparation.map((item, idx) => (
                        <li key={idx}>
                          <Check size={15} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      variant="gold"
                      size="md"
                      onClick={() => setBookingOpen(true)}
                      disabled={bookingUnavailable}
                      style={{ width: '100%', marginTop: 8 }}
                    >
                      <CalendarPlus size={16} />
                      {program.bookingLabel || (isCourse ? bookingLabel : bookTitle + ' Now')}
                    </Button>
                  </aside>
                )}
              </div>
            </div>
          </section>
        )}

        {/* FAQs */}
        {program.faqs?.length > 0 && (
          <section className="vm-detail-section vm-detail-faqs">
            <div className="container">
              <div className="vm-detail-section-head">
                <span className="vm-eyebrow">{copy.programFaqLabel}</span>
                <h2 className="vm-section-title">{copy.programFaqHeading}</h2>
              </div>

              <div className="vm-detail-faq-list">
                {program.faqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={idx} className={`vm-detail-faq-item ${isOpen ? 'is-open' : ''}`}>
                      <button
                        type="button"
                        className="vm-detail-faq-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      >
                        <span>{faq.question}</span>
                        <ChevronDown size={18} className="vm-detail-faq-chevron" />
                      </button>
                      {isOpen && <div className="vm-detail-faq-answer">{faq.answer}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Other Consultations + Closing CTA */}
        <section className="vm-detail-closing">
          <div className="container">
            {otherPrograms.length > 0 && (
              <div className="vm-detail-other">
                <div className="vm-detail-other-head">
                  <span className="vm-eyebrow">{programsSection?.title || 'Consultations & Meditation'}</span>
                  <h2 id="related-programs-heading">{copy.programRelatedHeading}</h2>
                </div>
                <RelatedProgramsSlider
                  key={program.slug}
                  programs={otherPrograms}
                  cardLabel={programsSection?.cardCtaLabel || 'View Details'}
                />
              </div>
            )}

            <div className="vm-detail-cta-banner">
              <div>
                <span className="vm-eyebrow">{copy.programClosingLabel}</span>
                <h2>{program.closingHeading || actionDefaults.closingHeading}</h2>
                <p>
                  {program.closingText || actionDefaults.closingText}
                </p>
              </div>
              <div className="vm-detail-cta-actions">
                <button type="button" className="eh-pill" onClick={() => setBookingOpen(true)} disabled={bookingUnavailable}>
                  <CalendarPlus size={17} />
                  {program.bookingLabel || (isCourse ? bookingLabel : bookTitle)}
                </button>
                <PublicActionLink to={inquiryUrl} fallback="/#contact" className="eh-text-button">
                  {program.inquiryLabel || actionDefaults.inquiryLabel}
                  <ArrowRight size={16} />
                </PublicActionLink>
              </div>
            </div>
          </div>
        </section>
      </main>

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialService={program.title}
        onBooked={refreshSessions}
      />
    </EditorialSubPage>
  );
}
