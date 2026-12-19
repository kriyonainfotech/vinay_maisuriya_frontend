import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarCheck2,
  ExternalLink,
  Inbox,
  Info,
  LogOut,
  Menu,
  PlayCircle,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Star,
  Undo2,
  User,
  X,
} from 'lucide-react';
import { siteContentApi } from '../api/siteContentApi';
import { AdminConfirmProvider } from '../components/admin/AdminConfirmContext';
import { AboutPageEditor } from '../components/admin/AboutPageEditor';
import {
  PodcastsManager,
  ProgramsManager,
  TestimonialsManager,
} from '../components/admin/AdminCollectionsEditors';
import { AdminLogin } from '../components/admin/AdminLogin';
import { SiteSettingsEditor } from '../components/admin/SiteSettingsEditor';
import {
  BrandingAndFooterEditor,
  ContactAndOptionsEditor,
  HeroEditor,
  PracticeBoxesEditor,
  ShortBioEditor,
} from '../components/admin/AdminSectionEditors';
import { AdminBookingsTab, AdminInquiriesTab } from '../components/admin/AdminSubmissions';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useAuth } from '../context/AuthContext';
import { useSiteContent } from '../context/SiteContentContext';
import { useToast } from '../context/ToastContext';
import { GALLERY_COPY_FIELDS, getSiteTheme, HERO_COPY_FIELDS } from '../utils/siteSettings';
import { AboutPage } from './AboutPage';
import { PublicWebsite } from './PublicWebsite';
import './SuperAdminPage.css';

const ADMIN_TABS = [
  {
    id: 'branding',
    group: 'Home Page',
    label: 'Header & Footer',
    icon: Settings,
    where: 'Top of every page + Footer',
    description: 'Edit the announcement bar, header logo and brand name, navigation links, and footer policies.',
    previewHref: '/',
    keys: ['announcement', 'header', 'footer'],
  },
  {
    id: 'hero',
    group: 'Home Page',
    label: 'Hero & Stats',
    icon: Award,
    where: 'Home Page (/) — Top Banner',
    description: 'Edit the hero portrait or video and practice strip statistics.',
    previewHref: '/',
    keys: ['hero'],
  },
  {
    id: 'about',
    group: 'Home Page',
    label: 'Short Bio',
    icon: User,
    where: 'Home Page (/) — Doctor Bio Section',
    description: 'Edit the short doctor bio paragraphs and portrait on the Home page.',
    previewHref: '/#about',
    keys: ['about'],
  },
  {
    id: 'highlights',
    group: 'Home Page',
    label: 'Info Boxes, Socials & Awards',
    icon: Award,
    where: 'Home Page (/) — 3 Expandable Info Boxes below Bio',
    description: 'Edit all 3 info boxes in one place: Areas of Practice, How to Work With Dr. Vinay (checklist & social links), and Recognition awards.',
    previewHref: '/#about',
    keys: ['statement', 'credentials', 'awards'],
  },
  {
    id: 'programs',
    group: 'Home Page',
    label: 'Programs & Featured',
    icon: Sparkles,
    where: 'Home Cards + Full Detail Pages (/programs/...)',
    description: 'Edit programs and their detail pages, and choose the courses featured on the homepage.',
    previewHref: '/#featured-program',
    keys: ['programsSection', 'programs'],
  },
  {
    id: 'testimonials',
    group: 'Home Page',
    label: 'Testimonials',
    icon: Star,
    where: 'Home Page (/) — Client Reviews',
    description: 'Add, edit, or delete patient and client reviews shown on the Home page.',
    previewHref: '/',
    keys: ['testimonialsSection', 'testimonials'],
  },
  {
    id: 'videos',
    group: 'Home Page',
    label: 'YouTube Videos',
    icon: PlayCircle,
    where: 'Home Page (/) — Recent Learnings',
    description: 'Edit the YouTube section heading, channel link, and featured video episodes.',
    previewHref: '/#learnings',
    keys: ['podcastsSection', 'podcasts'],
  },
  {
    id: 'book',
    group: 'Home Page',
    label: 'Contact & Time Slots',
    icon: BookOpen,
    where: 'Home Page (/) — Contact Form & Booking',
    description: 'Edit Get In Touch labels, booking time slots, meeting modes, durations, and topic dropdowns.',
    previewHref: '/#contact',
    keys: ['contactSection', 'formOptions'],
  },
  {
    id: 'about-page',
    group: 'Pages & Settings',
    label: 'About Page (/about)',
    icon: User,
    where: 'About Page (/about)',
    description: 'Edit the full About Dr. Vinay Maisuriya page: hero, story chapters, impact stats, philosophy card, awards, quote spotlight & events.',
    previewHref: '/about',
    keys: [
      'aboutPageIntro',
      'aboutPagePractice',
      'aboutPageStories',
      'aboutPageStats',
      'aboutPagePhilosophy',
      'aboutPageMedia',
      'aboutPageQuote',
      'aboutPageEvents',
      'aboutPageClosing',
    ],
  },
  {
    id: 'site-settings',
    group: 'Pages & Settings',
    label: 'Layout, Theme & SEO',
    icon: Settings,
    where: 'Public website',
    description: 'Show or hide sections, reorder homepage sections, set colors/fonts, SEO metadata, and custom pages.',
    previewHref: '/',
    keys: ['siteSettings'],
  },
  {
    id: 'bookings',
    group: 'Bookings & Inquiries',
    label: 'Booked Sessions',
    icon: CalendarCheck2,
    where: 'Appointments from "Book a Consultation"',
    description: 'View, confirm, reschedule, or manage 1-on-1 consultation bookings submitted by visitors.',
  },
  {
    id: 'inquiries',
    group: 'Bookings & Inquiries',
    label: 'Contact Inquiries',
    icon: Inbox,
    where: 'Messages from "Get In Touch" Form',
    description: 'Read and follow up on inquiries sent through the contact form.',
  },
];

const TAB_GROUPS = ['Home Page', 'Pages & Settings', 'Bookings & Inquiries'];
const DEFAULT_ADMIN_TAB = 'branding';

export function SuperAdminPage() {
  const { admin, checkingAuth, logout } = useAuth();
  const { siteContent, setSiteContent } = useSiteContent();
  const { showToast } = useToast();

  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTab = searchParams.get('tab');
  const activeTab = ADMIN_TABS.some((tab) => tab.id === selectedTab) ? selectedTab : DEFAULT_ADMIN_TAB;
  const [sectionDrafts, setSectionDrafts] = useState({});
  const [uploads, setUploads] = useState({});
  const [savingSection, setSavingSection] = useState(null);
  const [publishingAll, setPublishingAll] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const mobileMenuButton = useRef(null);
  const mobileMenuClose = useRef(null);
  useEscapeKey(() => setMobileNavOpen(false), mobileNavOpen);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const originalOverflow = document.body.style.overflow;
    const opener = mobileMenuButton.current;
    const mobile = window.matchMedia('(max-width: 960px)');
    const closeOnDesktop = (event) => { if (!event.matches) setMobileNavOpen(false); };
    document.body.style.overflow = 'hidden';
    mobileMenuClose.current?.focus();
    mobile.addEventListener('change', closeOnDesktop);
    return () => {
      document.body.style.overflow = originalOverflow;
      mobile.removeEventListener('change', closeOnDesktop);
      if (opener?.getClientRects().length) opener.focus({ preventScroll: true });
    };
  }, [mobileNavOpen]);
  const [previewTab, setPreviewTab] = useState(null);

  const mutationInProgress = useRef(false);
  const sectionToOpen = useRef(null);
  const draft = siteContent && { ...siteContent, ...sectionDrafts };
  const dirtyKeys = Object.keys(sectionDrafts);
  const hasUploads = Object.values(uploads).some((count) => count > 0);

  useEffect(() => {
    const target = document.getElementById(sectionToOpen.current);
    sectionToOpen.current = null;
    if (target) {
      let current = target;
      while (current) {
        if (current instanceof HTMLDetailsElement) current.open = true;
        current = current.parentElement;
      }
      target.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [activeTab]);

  useEffect(() => {
    if (!dirtyKeys.length) return undefined;
    const warnUnsaved = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnUnsaved);
    return () => window.removeEventListener('beforeunload', warnUnsaved);
  }, [dirtyKeys.length]);

  const getTabSearch = (tab) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', tab);
    return nextParams.toString();
  };

  const openSection = (tab, sectionId) => {
    sectionToOpen.current = sectionId;
    setSearchParams(getTabSearch(tab));
  };

  if (checkingAuth) {
    return (
      <div className="vm-page-loader">
        <div className="vm-spinner" />
        <p>Checking SuperAdmin session...</p>
      </div>
    );
  }

  if (!admin) {
    return <AdminLogin />;
  }

  const updateSection = (key, value) => {
    setSectionDrafts((prev) => ({
      ...prev,
      [key]: typeof value === 'function' ? value(prev[key] ?? siteContent[key]) : value,
    }));
  };

  const handlePublish = async (key, value, { silent = false } = {}) => {
    const draftAtPublish = sectionDrafts[key];
    const submitted = value ?? draftAtPublish;
    if (submitted === undefined || uploads[key] || mutationInProgress.current) return false;
    mutationInProgress.current = true;
    setSavingSection(key);
    try {
      const payload = { [key]: submitted };
      let scopedCopy;
      if (key === 'header') {
        const { nameOnly, ...header } = submitted;
        payload.header = header;
        if (nameOnly !== undefined) {
          scopedCopy = { headerNameOnly: String(Boolean(nameOnly)) };
        }
      }
      if (key === 'hero') {
        const { copy, badgeItems, ...hero } = submitted;
        payload.hero = hero;
        scopedCopy = copy;
      }
      if (key === 'podcastsSection') {
        const { coverImage, ...podcastsSection } = submitted;
        payload.podcastsSection = podcastsSection;
        if (coverImage !== undefined) {
          scopedCopy = { learningCoverImage: coverImage };
        }
      }
      if (key === 'programsSection') {
        const { featuredProgramIds, gallery, ...programsSection } = submitted;
        payload.programsSection = programsSection;
        scopedCopy = {
          ...(Array.isArray(featuredProgramIds) ? { featuredProgramIds: JSON.stringify(featuredProgramIds) } : {}),
          ...(gallery || {}),
        };
        if (!Object.keys(scopedCopy).length) scopedCopy = undefined;
      }
      Object.entries(scopedCopy ?? {}).forEach(([field, value]) => {
        payload['siteSettings.copy.' + field] = value;
      });
      if (key === 'siteSettings') {
        const publishedCopy = siteContent.siteSettings?.copy ?? {};
        delete payload.siteSettings;
        for (const field of ['hiddenSections', 'homeOrder', 'pages']) {
          if (submitted[field] !== undefined && JSON.stringify(submitted[field]) !== JSON.stringify(siteContent.siteSettings?.[field])) {
            payload['siteSettings.' + field] = submitted[field];
          }
        }
        for (const [field, copyValue] of Object.entries(submitted.copy || {})) {
          if (
            field !== 'featuredProgramIds' &&
            field !== 'headerNameOnly' &&
            field !== 'learningCoverImage' &&
            !Object.hasOwn(HERO_COPY_FIELDS, field) &&
            !Object.hasOwn(GALLERY_COPY_FIELDS, field) &&
            copyValue !== publishedCopy[field]
          ) {
            payload['siteSettings.copy.' + field] = copyValue;
          }
        }
      }
      const res = await siteContentApi.update(payload);
      if (!res.data || !Object.hasOwn(res.data, key)) {
        throw new Error('Run the current backend version to publish this section.');
      }
      if (scopedCopy && Object.entries(scopedCopy).some(([field, value]) =>
        res.data.siteSettings?.copy?.[field] !== value
      )) {
        throw new Error('The homepage settings could not be saved.');
      }
      if (key === 'programsSection' && submitted.featuredProgramId &&
          res.data.programsSection?.featuredProgramId !== submitted.featuredProgramId) {
        throw new Error('Run the current backend version to publish the featured course.');
      }
      if (key === 'siteSettings' && submitted.pages?.some((page) =>
        page.blocks?.length && res.data.siteSettings?.pages?.find((saved) => saved.id === page.id)?.blocks?.length !== page.blocks.length
      )) {
        throw new Error('Run the current backend version to publish custom page blocks.');
      }
      if (key === 'programs' && submitted.some((program) =>
        program.kind && res.data.programs?.find((saved) => saved.id === program.id)?.kind !== program.kind
      )) {
        throw new Error('Run the current backend version to publish program types.');
      }
      if (key === 'header' && (
        (typeof submitted.logo === 'string' && res.data.header?.logo !== submitted.logo.trim()) ||
        Boolean(submitted.logoOnly) !== Boolean(res.data.header?.logoOnly) ||
        (submitted.brandMark && (submitted.brandMark !== 'auto' || res.data.header?.brandMark) &&
          res.data.header?.brandMark !== submitted.brandMark)
      )) {
        throw new Error('Run the current backend version to publish the header logo settings.');
      }
      setSiteContent(res.data);
      setSectionDrafts((prev) => {
        if (prev[key] !== draftAtPublish && !(scopedCopy && prev.siteSettings)) return prev;
        const next = { ...prev };
        if (next[key] === draftAtPublish) delete next[key];
        if (scopedCopy && next.siteSettings) {
          next.siteSettings = {
            ...next.siteSettings, copy: { ...next.siteSettings.copy, ...scopedCopy },
          };
        }
        return next;
      });
      if (!silent) showToast({ title: 'Section Published', variant: 'success' });
      return true;
    } catch (err) {
      showToast({ title: 'Save Failed', message: err.message, variant: 'error' });
      return false;
    } finally {
      mutationInProgress.current = false;
      setSavingSection(null);
    }
  };

  const handlePublishAll = async () => {
    if (!dirtyKeys.length || hasUploads || mutationInProgress.current) return;
    setPublishingAll(true);
    try {
      let publishedCount = 0;
      for (const key of dirtyKeys) {
        const ok = await handlePublish(key, sectionDrafts[key], { silent: true });
        if (!ok) return;
        publishedCount += 1;
      }
      if (publishedCount > 0) {
        showToast({
          title: publishedCount === 1 ? 'Section Published' : 'All Changes Published',
          message: publishedCount > 1 ? `Saved ${publishedCount} sections live.` : undefined,
          variant: 'success',
        });
      }
    } finally {
      setPublishingAll(false);
    }
  };

  const handleDiscardAll = () => {
    if (!dirtyKeys.length || mutationInProgress.current || hasUploads) return;
    setSectionDrafts({});
    showToast({ title: 'Unsaved Changes Discarded', message: 'Restored to the last published version.', variant: 'info' });
  };

  const sectionControls = (key) => ({
    dirty: Object.hasOwn(sectionDrafts, key),
    saving: savingSection === key,
    uploading: Boolean(uploads[key]),
    disabled: Boolean(savingSection) || publishingAll || resetting,
    save: () => handlePublish(key),
    publish: (value) => handlePublish(key, value),
    beginUpload: () => {
      setUploads((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
      return () => setUploads((prev) => ({ ...prev, [key]: prev[key] - 1 }));
    },
  });

  const handleReset = async () => {
    if (mutationInProgress.current || hasUploads) return;
    mutationInProgress.current = true;
    setResetting(true);
    try {
      const res = await siteContentApi.reset();
      setSiteContent(res.data);
      setSectionDrafts({});
      setResetDialogOpen(false);
      showToast({
        title: 'Reset Complete',
        message: 'Website content restored to defaults.',
        variant: 'info',
      });
    } catch (err) {
      showToast({ title: 'Reset Failed', message: err.message, variant: 'error' });
    } finally {
      mutationInProgress.current = false;
      setResetting(false);
    }
  };

  const activeTabMeta = ADMIN_TABS.find((t) => t.id === activeTab);
  const tabHasDraft = (tab) =>
    Array.isArray(tab.keys) && tab.keys.some((key) => Object.hasOwn(sectionDrafts, key));

  const renderSidebarContent = () => (
    <>
      <div className="admin-sidebar-brand">
        <span className="vm-monogram">{draft?.header?.monogram || 'VM'}</span>
        <div>
          <h2>{draft?.header?.brandName || 'Vinay Maisuriya'}</h2>
          <span>SuperAdmin CMS</span>
        </div>
      </div>

      <div className="admin-nav-list">
        {TAB_GROUPS.map((group) => {
          const groupTabs = ADMIN_TABS.filter((tab) => tab.group === group);
          return (
            <div key={group || 'top'} className="admin-nav-group">
              {group && <div className="admin-nav-group-label">{group}</div>}
              {groupTabs.map((tab) => {
                const Icon = tab.icon;
                const dirty = tabHasDraft(tab);
                return (
                  <Link
                    key={tab.id}
                    to={{ search: getTabSearch(tab.id) }}
                    className={`admin-nav-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                    aria-current={activeTab === tab.id ? 'page' : undefined}
                    onClick={() => setMobileNavOpen(false)}
                  >
                    <Icon size={16} />
                    <span className="admin-nav-label">{tab.label}</span>
                    {dirty && <span className="admin-nav-dot" title="Unsaved changes" />}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="admin-sidebar-footer">
        <button
          type="button"
          className="admin-nav-btn"
          disabled={Boolean(savingSection) || resetting || hasUploads}
          onClick={() => {
            setSectionDrafts({});
            logout();
          }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <AdminConfirmProvider>
    <div className="admin-shell" style={getSiteTheme(siteContent?.siteSettings)}>
      <aside className="admin-sidebar">{renderSidebarContent()}</aside>

      {mobileNavOpen && (
        <div
          className="admin-drawer-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <aside id="admin-drawer" className="admin-sidebar admin-drawer" role="dialog" aria-modal="true" aria-label="Admin navigation">
            <div className="admin-drawer-top">
              <button
                ref={mobileMenuClose}
                type="button"
                className="admin-drawer-close"
                onClick={() => setMobileNavOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="admin-main" inert={mobileNavOpen ? '' : undefined}>
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              ref={mobileMenuButton}
              className="admin-mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              aria-expanded={mobileNavOpen}
              aria-controls={mobileNavOpen ? 'admin-drawer' : undefined}
            >
              <Menu size={18} />
            </button>
            <div>
              <h2>{activeTabMeta?.label}</h2>
              <span className="admin-account">
                Signed in as {admin.email}
              </span>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setResetDialogOpen(true)}
            disabled={!draft || Boolean(savingSection) || publishingAll || resetting || hasUploads}
          >
            <RotateCcw size={14} /> Reset Website Defaults
          </Button>
        </header>

        <div className="admin-content-area">
          {!draft ? (
            <p>Loading editor...</p>
          ) : (
            <>
              {dirtyKeys.length > 0 && (
                <div className="admin-unsaved-bar" role="status">
                  <p>
                    {dirtyKeys.length === 1
                      ? '1 section has unpublished changes.'
                      : `${dirtyKeys.length} sections have unpublished changes.`}
                  </p>
                  <div className="admin-tile-actions">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={Boolean(savingSection) || publishingAll || hasUploads}
                      onClick={handleDiscardAll}
                    >
                      <Undo2 size={14} aria-hidden="true" /> Discard
                    </Button>
                    <Button
                      type="button"
                      variant="gold"
                      size="sm"
                      loading={publishingAll}
                      disabled={Boolean(savingSection) || resetting || hasUploads}
                      onClick={handlePublishAll}
                    >
                      {!publishingAll && <Save size={14} aria-hidden="true" />}
                      Publish All ({dirtyKeys.length})
                    </Button>
                  </div>
                </div>
              )}

              {activeTabMeta && (
                <div className="admin-context-banner">
                  <div className="admin-context-info">
                    <Info size={16} />
                    <div>
                      <div className="admin-context-where">
                        Appears on: <strong>{activeTabMeta.where}</strong>
                      </div>
                      <p>{activeTabMeta.description}</p>
                    </div>
                  </div>
                  {activeTabMeta.previewHref && <div className="admin-tile-actions">
                    <Button type="button" variant="secondary" size="sm" aria-expanded={previewTab === activeTab}
                      onClick={() => setPreviewTab(previewTab === activeTab ? null : activeTab)}>
                      {previewTab === activeTab ? 'Close Draft Preview' : 'Preview Draft'}
                    </Button>
                    <a href={activeTabMeta.previewHref} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                      View Live Page <ExternalLink size={13} />
                    </a>
                  </div>}
                </div>
              )}

              {previewTab === activeTab && activeTabMeta.previewHref && (
                <section className="admin-card admin-draft-preview" aria-label="Website draft preview">
                  <h3>{activeTab === 'about-page' ? 'About Page Draft' : 'Homepage Draft'}</h3>
                  <div className="admin-draft-viewport" tabIndex={0} style={getSiteTheme(draft.siteSettings)}>
                    <div inert="">
                      {activeTab === 'about-page' ? <AboutPage previewContent={draft} /> : <PublicWebsite previewContent={draft} />}
                    </div>
                  </div>
                </section>
              )}

              {activeTab === 'branding' && (
                <BrandingAndFooterEditor draft={draft} updateSection={updateSection} sectionControls={sectionControls} />
              )}
              {activeTab === 'site-settings' && (
                <SiteSettingsEditor settings={draft.siteSettings} updateSection={updateSection} sectionControls={sectionControls} />
              )}
              {activeTab === 'videos' && (
                <PodcastsManager draft={draft} updateSection={updateSection} sectionControls={sectionControls} />
              )}
              {activeTab === 'hero' && (
                <HeroEditor
                  draft={draft}
                  updateSection={updateSection}
                  sectionControls={sectionControls}
                  onOpenSettings={() => openSection('site-settings', 'admin-page-visibility')}
                />
              )}
              {activeTab === 'about' && (
                <ShortBioEditor draft={draft} updateSection={updateSection} sectionControls={sectionControls} />
              )}
              {activeTab === 'highlights' && (
                <PracticeBoxesEditor draft={draft} updateSection={updateSection} sectionControls={sectionControls} />
              )}
              {activeTab === 'about-page' && (
                <AboutPageEditor draft={draft} updateSection={updateSection} sectionControls={sectionControls} />
              )}
              {activeTab === 'book' && (
                <ContactAndOptionsEditor draft={draft} updateSection={updateSection} sectionControls={sectionControls} />
              )}
              {activeTab === 'programs' && (
                <ProgramsManager draft={draft} publishedPrograms={siteContent.programs || []} updateSection={updateSection}
                  sectionControls={sectionControls} onOpenSpotlightSettings={() => openSection('site-settings', 'admin-featured-copy')} />
              )}
              {activeTab === 'testimonials' && (
                <TestimonialsManager draft={draft} updateSection={updateSection} sectionControls={sectionControls} />
              )}
              {activeTab === 'bookings' && <AdminBookingsTab />}
              {activeTab === 'inquiries' && <AdminInquiriesTab />}
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={handleReset}
        title="Reset Website Content"
        message="This will restore all text, awards, programs, testimonials, and podcasts back to the default template. Bookings and inquiries will not be deleted."
        confirmLabel="Yes, Reset Content"
        loading={resetting}
      />
    </div>
    </AdminConfirmProvider>
  );
}
