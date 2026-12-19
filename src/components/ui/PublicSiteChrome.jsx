import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, ShieldCheck, X } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { programDetailPath, resolveDoctorYoutubeUrl } from '../../utils/publicNavigation';
import { Button } from './Button';
import { getHeroCopy, getSiteCopy, publicHref } from '../../utils/siteSettings';
import { Modal } from './Modal';
import { HeaderBrand } from './HeaderBrand';

function NavAnchor({ href, className, onClick, ariaCurrent, children }) {
  if (/^https?:\/\//i.test(href || '')) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={className}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }
  if (href?.startsWith('/')) {
    return (
      <Link to={href} className={className} onClick={onClick} aria-current={ariaCurrent}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} onClick={onClick} aria-current={ariaCurrent}>
      {children}
    </a>
  );
}

function PublicNavItems({ links, childrenByLink, navHref, pathname, onNavigate, mobile = false }) {
  const [open, setOpen] = useState(null);
  const navRef = useRef(null);
  const triggerRef = useRef(null);
  useClickOutside(navRef, () => setOpen(null), Boolean(open));
  useEscapeKey(() => {
    setOpen(null);
    triggerRef.current?.focus();
  }, Boolean(open));

  const followLink = () => {
    setOpen(null);
    onNavigate?.();
  };
  const linkClass = mobile ? 'mobile-drawer-link' : 'vm-nav-link';

  return (
    <nav ref={navRef} className={mobile ? 'mobile-drawer-links' : 'vm-nav-links'} aria-label="Main navigation">
      {links.map((link) => {
        const href = navHref(link.href, link.id);
        const children = Object.hasOwn(childrenByLink, link.id) ? childrenByLink[link.id] : null;
        const expanded = open === link.id;
        if (!children) {
          const isCurrent = href === '/about' && pathname === '/about';
          return (
            <NavAnchor
              key={link.id || link.label}
              href={href}
              className={linkClass}
              onClick={followLink}
              ariaCurrent={isCurrent ? 'page' : undefined}
            >
              {link.label}
            </NavAnchor>
          );
        }

        const menuId = `${mobile ? 'mobile' : 'desktop'}-${link.id}-links`;
        return (
          <div key={link.id} className="vm-nav-group">
            <button
              type="button"
              className={`${linkClass} vm-nav-toggle`}
              aria-expanded={expanded}
              aria-controls={menuId}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setOpen(expanded ? null : link.id);
              }}
            >
              {link.label}<ChevronDown size={15} aria-hidden="true" />
            </button>
            <ul className="vm-nav-submenu" id={menuId} hidden={!expanded}>
              {children.map((child) => (
                <li key={child.href}>
                  <NavAnchor href={navHref(child.href)} onClick={followLink}>
                    {child.label}
                  </NavAnchor>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function PublicSiteHeader({
  announcement,
  header,
  programs = [],
  youtubeUrl = '',
  onAboutPage = false,
  onSubPage = false,
  editorial = false,
  onBook,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();
  const { siteContent } = useSiteContent();
  useEscapeKey(() => setDrawerOpen(false), drawerOpen);
  const links = header?.navLinks || [];
  const copy = getSiteCopy(siteContent?.siteSettings);
  const hero = siteContent?.hero;
  const headerButtonHref = publicHref(copy.headerButtonUrl);
  const heroButtonHref = editorial ? publicHref(getHeroCopy(siteContent?.siteSettings, hero?.copy, hero?.introVideoUrl).heroPrimaryUrl) : '';
  const isSubPage = onAboutPage || onSubPage || pathname !== '/';
  const dropdowns = {
    'nav-programs': [
      { label: copy.allProgramsLabel, href: links.find((link) => link.id === 'nav-programs')?.href || '#programs' },
      ...programs.filter((program) => program.title).map((program) => ({
        label: program.title,
        href: programDetailPath(program),
      })),
    ],
  };

  const resolvedYoutubeUrl = youtubeUrl || resolveDoctorYoutubeUrl(siteContent);

  const navHref = (href, linkId) => {
    if (href === '#about' && linkId === 'nav-about') return '/about';
    if (
      href === '#podcast' ||
      href === '/#podcast' ||
      href === '#learnings' ||
      href === '/#learnings'
    ) {
      return resolvedYoutubeUrl;
    }
    if (linkId === 'nav-learnings') return resolvedYoutubeUrl;
    if (publicHref(href) && !href.startsWith('#')) return href;
    const target = publicHref(href, '#top');
    return isSubPage && target.startsWith('#') ? '/' + target : target;
  };

  const renderAction = (className, closeMenu) => {
    if (headerButtonHref && header?.ctaLabel) {
      return <NavAnchor href={navHref(headerButtonHref)} className={className} onClick={closeMenu}>{header.ctaLabel}</NavAnchor>;
    }
    if (!editorial || !hero?.primaryCta) return null;
    if (heroButtonHref) {
      return <NavAnchor href={navHref(heroButtonHref)} className={className} onClick={closeMenu}>{hero.primaryCta}</NavAnchor>;
    }
    return (
      <button type="button" className={className} onClick={() => {
        closeMenu?.();
        onBook?.();
      }}>
        {hero.primaryCta}
      </button>
    );
  };

  return (
    <>
      {announcement?.enabled && announcement?.text && (
        <div className="vm-announcement">
          <div className="container vm-announcement-inner">
            <span>{announcement.text}</span>
            {announcement.ctaLabel && (
              <NavAnchor href={navHref(announcement.ctaHref || '#programs')} className="vm-announcement-cta">
                {announcement.ctaLabel}
                <ArrowRight size={13} />
              </NavAnchor>
            )}
          </div>
        </div>
      )}

      <header className={editorial ? 'vm-navbar vm-navbar--editorial' : 'vm-navbar'}>
        <div className="container vm-navbar-inner">
          <NavAnchor href={navHref('#top')} className="vm-brand">
            {editorial && header?.brandName ? (
              <span className="vm-editorial-wordmark">{header.brandName}</span>
            ) : <HeaderBrand header={header} legacyLogo={copy.brandLogo} />}
          </NavAnchor>

          <PublicNavItems links={links} childrenByLink={dropdowns} navHref={navHref} pathname={pathname} />
          {renderAction(`btn ${editorial ? 'btn-primary' : 'btn-gold'} btn-sm vm-header-action`)}
          <button
            type="button"
            className="vm-mobile-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
          >
            <Menu size={20} />
          </button>
        </div>

        {drawerOpen && (
          <div
            className="mobile-drawer-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
          >
            <aside className="mobile-drawer">
              <div className="mobile-drawer-top">
                <div className="vm-brand">
                  <HeaderBrand header={header} legacyLogo={copy.brandLogo} />
                </div>
                <button
                  type="button"
                  className="mobile-drawer-close"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>
              </div>
              <PublicNavItems links={links} childrenByLink={dropdowns} navHref={navHref} pathname={pathname}
                mobile onNavigate={() => setDrawerOpen(false)} />
              {renderAction(`btn ${editorial ? 'btn-primary' : 'btn-gold'} btn-sm`, () => setDrawerOpen(false))}
            </aside>
          </div>
        )}
      </header>
    </>
  );
}

export function PublicSiteFooter({ footer }) {
  const [selectedPolicy, setSelectedPolicy] = useState(null);

  return (
    <>
      <footer className="vm-footer">
        <div className="container">
          <div className="vm-footer-top">
            <div>
              <div className="vm-footer-brand">{footer?.brandName}</div>
              <div className="vm-footer-tagline">{footer?.tagline}</div>
            </div>

            <div className="vm-footer-links">
              {(footer?.policies || []).map((pol) => (
                <button
                  key={pol.id || pol.title}
                  type="button"
                  className="vm-footer-link-btn"
                  onClick={() => setSelectedPolicy(pol)}
                >
                  {pol.title}
                </button>
              ))}
            </div>
          </div>

          <div className="vm-footer-bottom">
            <span>{footer?.copyrightText}</span>
            <Link to="/superadmin" className="vm-admin-link">
              <ShieldCheck size={14} />
              {footer?.adminPortalLabel || 'SuperAdmin Portal'}
            </Link>
          </div>
        </div>
      </footer>
      <Modal
        isOpen={Boolean(selectedPolicy)}
        onClose={() => setSelectedPolicy(null)}
        title={selectedPolicy?.title || ''}
        size="sm"
        footer={
          <Button variant="primary" onClick={() => setSelectedPolicy(null)}>
            Understood
          </Button>
        }
      >
        <p style={{ fontSize: 14.5, color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
          {selectedPolicy?.content}
        </p>
      </Modal>
    </>
  );
}
