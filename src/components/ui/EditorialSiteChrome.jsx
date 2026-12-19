import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { resolveDoctorYoutubeUrl } from '../../utils/publicNavigation';
import { getFeaturedPrograms } from '../../utils/programDetails';
import { getHeaderLogo, getHeroCopy, getSiteCopy, isSectionVisible, publicHref } from '../../utils/siteSettings';
import { Button } from './Button';
import { Modal } from './Modal';
import { PublicActionLink } from './PublicActionLink';

export function getEditorialLinks(content, onHome = false) {
  const { header, programs = [], programsSection, siteSettings: settings } = content;
  const visible = (section) => isSectionVisible(settings, section);
  const youtubeUrl = resolveDoctorYoutubeUrl(content);
  const hasSpotlight = visible('spotlight') && getFeaturedPrograms(programs, programsSection, settings).length > 0;
  return (header?.navLinks || []).flatMap((link) => {
    let href = publicHref(link.href);
    if (!href || link.id === 'nav-home') return [];
    if (href.startsWith('/#')) href = href.slice(1);
    if (link.id === 'nav-about' && ['#about', '/about'].includes(href)) href = '/about';
    if (link.id === 'nav-programs' && ['#programs', '#featured-program'].includes(href)) {
      href = hasSpotlight ? '#featured-program' : '#programs';
    }
    if (link.id === 'nav-learnings' && [youtubeUrl, '#podcast', '#learnings'].includes(href)) {
      href = visible('videos') ? '#learnings' : youtubeUrl;
    }
    if (!visible('contact') && ['#contact', '#book-consultation'].includes(href)) return [];
    if (!visible('programs') && ['#programs', '#services'].includes(href)) return [];
    return [{ ...link, href: !onHome && href.startsWith('#') ? '/' + href : href }];
  });
}

export function EditorialBrandMark({ brand, header, legacyLogo, nameOnly = false, to = '#top' }) {
  const [failedLogo, setFailedLogo] = useState('');
  const logo = getHeaderLogo(header, legacyLogo);
  const showLogo = !nameOnly && !['monogram', 'name'].includes(header?.brandMark) && logo && logo !== failedLogo;
  const showMonogram = !nameOnly && header?.brandMark === 'monogram';
  const showName = nameOnly || !header?.logoOnly || (!showLogo && !showMonogram);
  const label = brand || header?.brandName || 'Dr. Vinay Maisuriya';
  const monogram = header?.monogram?.trim() || label;

  return (
    <PublicActionLink to={to} className="eh-brand-link">
      {showLogo && (
        <img
          className={showName ? 'eh-brand-logo' : 'eh-brand-logo eh-brand-logo--standalone'}
          src={logo}
          alt={showName ? '' : label}
          onError={() => setFailedLogo(logo)}
        />
      )}
      {showMonogram && (
        <span
          className={showName ? 'eh-brand-monogram' : 'eh-brand-monogram eh-brand-monogram--standalone'}
          aria-hidden={showName || undefined}
        >
          {monogram}
        </span>
      )}
      {showName && <span className="eh-brand-name">{label}</span>}
    </PublicActionLink>
  );
}

export function EditorialSiteHeader({ announcement, brand, header, legacyLogo, nameOnly = false, links, home = false, action, children }) {
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  useEscapeKey(closeMenu, menuOpen);
  const announcementHref = publicHref(announcement?.ctaHref, '#programs');
  const brandLink = <EditorialBrandMark brand={brand} header={header} legacyLogo={legacyLogo} nameOnly={nameOnly} to={home ? '#top' : '/'} />;

  return (
    <>
      {announcement?.enabled && announcement.text && !dismissed && (
        <aside className="eh-announcement" aria-label="Practice announcement">
          <div className="eh-container">
            <p>{announcement.text}{announcement.ctaLabel && (
              <PublicActionLink to={!home && announcementHref.startsWith('#') ? '/' + announcementHref : announcementHref}>
                {announcement.ctaLabel}
              </PublicActionLink>
            )}</p>
            <button type="button" aria-label="Dismiss announcement" onClick={() => setDismissed(true)}><X size={16} /></button>
          </div>
        </aside>
      )}
      <header className="eh-masthead">
        <div className="eh-container eh-header">
          {home ? <h1 className="eh-wordmark">{brandLink}</h1> : <p className="eh-wordmark">{brandLink}</p>}
          <button type="button" className="eh-menu-toggle" aria-expanded={menuOpen} aria-controls="eh-primary-nav"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav id="eh-primary-nav" className={menuOpen ? 'eh-nav eh-nav--open' : 'eh-nav'} aria-label="Primary navigation">
            {links.map((link) => (
              <PublicActionLink to={link.href} key={link.id || link.label} onClick={closeMenu}
                aria-current={link.href === pathname ? 'page' : undefined}>{link.label}</PublicActionLink>
            ))}
            {action?.label && (action.href ? (
              <PublicActionLink to={action.href} className="eh-pill" onClick={closeMenu}>{action.label}</PublicActionLink>
            ) : action.onClick && (
              <button type="button" className="eh-pill" onClick={() => { closeMenu(); action.onClick(); }}>{action.label}</button>
            ))}
          </nav>
        </div>
        {children}
      </header>
    </>
  );
}

export function EditorialSiteFooter({ footer, links, onPolicy, home = false }) {
  return (
    <footer className="eh-footer">
      <div className="eh-container eh-footer-grid">
        <div><PublicActionLink className="eh-footer-brand" to="#top">{footer?.brandName}</PublicActionLink><p>{footer?.tagline}</p><small>{footer?.copyrightText}</small></div>
        <nav aria-label="Footer navigation">
          <p className="eh-kicker">Navigation</p>
          <PublicActionLink to={home ? '#top' : '/'}>Home</PublicActionLink>
          {links.map((link) => <PublicActionLink key={link.id || link.label} to={link.href}>{link.label}</PublicActionLink>)}
        </nav>
        <div>
          <p className="eh-kicker">Practice &amp; Policies</p>
          <div className="eh-footer-policies">{(footer?.policies || []).map((policy) => <button type="button"
            key={policy.id || policy.title} onClick={() => onPolicy(policy)}>{policy.title}</button>)}</div>
          <Link to="/superadmin">{footer?.adminPortalLabel || 'SuperAdmin Portal'}</Link>
        </div>
      </div>
    </footer>
  );
}

export function EditorialSubPage({ content, className = '', children }) {
  const [policy, setPolicy] = useState(null);
  const { announcement, header, footer, hero, siteSettings } = content;
  const copy = getSiteCopy(siteSettings);
  const heroCopy = getHeroCopy(siteSettings, hero?.copy, hero?.introVideoUrl);
  const customHref = publicHref(copy.headerButtonUrl) || publicHref(heroCopy.heroPrimaryUrl);
  const actionHref = customHref || (isSectionVisible(siteSettings, 'contact') ? '#book-consultation' : '');
  const links = getEditorialLinks(content);
  return (
    <div className={`eh-home ${className}`} id="top">
      <EditorialSiteHeader announcement={announcement} brand={header?.brandName} header={header} legacyLogo={copy.brandLogo}
        nameOnly={copy.headerNameOnly === 'true'} links={links} action={{ label: header?.ctaLabel || hero?.primaryCta, href: actionHref.startsWith('#') ? '/' + actionHref : actionHref }} />
      {children}
      <EditorialSiteFooter footer={footer} links={links} onPolicy={setPolicy} />
      <Modal isOpen={Boolean(policy)} onClose={() => setPolicy(null)} title={policy?.title}
        footer={<Button onClick={() => setPolicy(null)}>{copy.closeLabel}</Button>}>
        {policy?.content && <p>{policy.content}</p>}
      </Modal>
    </div>
  );
}
