import { AdminSectionCard } from './AdminSectionCard';
import { useAdminConfirm } from './AdminConfirmContext';
import { ArrayStringEditor } from './ArrayStringEditor';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { CustomDropdown } from '../ui/CustomDropdown';
import { EditorialHeroPortrait } from '../ui/EditorialHeroPortrait';
import { EditorialBrandMark } from '../ui/EditorialSiteChrome';
import { VideoPlayer } from '../ui/VideoPlayer';
import { getHeaderLogo, getHeroCopy, isSectionVisible, publicHref } from '../../utils/siteSettings';
import { enrichHomeContent } from '../../utils/homeContentDefaults';
import { prepareHeroPortrait } from '../../utils/heroPortrait';
import { ImageField } from './ImageField';
import { VideoField } from './VideoField';

export function BrandingAndFooterEditor({ draft, updateSection, sectionControls }) {
  const confirmDelete = useAdminConfirm();
  const { announcement = {}, header = {}, footer = {}, siteSettings } = draft;
  const legacyLogo = siteSettings?.copy?.brandLogo;
  const hasLogo = Boolean(getHeaderLogo(header, legacyLogo));
  const isNameOnly = header.nameOnly ?? (siteSettings?.copy?.headerNameOnly === 'true');
  const displayMode = isNameOnly
    ? 'name-only'
    : header.brandMark === 'monogram'
      ? (header.logoOnly ? 'monogram-only' : 'monogram-with-text')
      : hasLogo
        ? (header.logoOnly ? 'logo-only' : 'logo-with-text')
        : 'name-only';

  return (
    <div className="admin-panels-stack">
      <AdminSectionCard
        title="Top Announcement Bar"
        controls={sectionControls('announcement')}
      >
        <div className="admin-toggle-row">
          <label className="field-label">Show Announcement Bar</label>
          <input
            type="checkbox"
            checked={Boolean(announcement.enabled)}
            onChange={(e) =>
              updateSection('announcement', { ...announcement, enabled: e.target.checked })
            }
          />
        </div>
        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">Announcement Text</label>
            <input
              type="text"
              className="field-input"
              value={announcement.text || ''}
              onChange={(e) => updateSection('announcement', { ...announcement, text: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Button Label</label>
            <input
              type="text"
              className="field-input"
              value={announcement.ctaLabel || ''}
              onChange={(e) =>
                updateSection('announcement', { ...announcement, ctaLabel: e.target.value })
              }
            />
          </div>
          <label className="field-group">
            <span className="field-label">Button destination</span>
            <input className="field-input" value={announcement.ctaHref ?? '#programs'} onChange={(event) => updateSection('announcement', { ...announcement, ctaHref: event.target.value })} />
          </label>
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        title="Header & Navigation"
        controls={sectionControls('header')}
      >
        <div className="admin-header-logo">
          <ImageField
            label="Header Logo"
            value={header.logo ?? legacyLogo ?? ''}
            onChange={(logo) => updateSection('header', (current) => ({ ...current, logo, nameOnly: false }))}
          />
        </div>
        <CustomDropdown
          label="Header Display"
          value={displayMode}
          options={[
            { value: 'name-only', label: 'Brand name only' },
            { value: 'monogram-with-text', label: 'Monogram + name' },
            { value: 'monogram-only', label: 'Monogram only' },
            { value: 'logo-with-text', label: 'Logo + name', disabled: !hasLogo },
            { value: 'logo-only', label: 'Logo only', disabled: !hasLogo },
          ]}
          onChange={(mode) => updateSection('header', (current) => ({
            ...current,
            brandMark: mode.startsWith('monogram-') ? 'monogram' : 'auto',
            logoOnly: mode.endsWith('-only') && mode !== 'name-only',
            nameOnly: mode === 'name-only',
          }))}
        />
        <div className="field-group">
          <span className="field-label">Header preview (live website look)</span>
          <div className="admin-header-preview eh-home" inert="">
            <div className="eh-masthead">
              <div className="eh-header">
                <p className="eh-wordmark">
                  <EditorialBrandMark brand={header.brandName} header={header} legacyLogo={legacyLogo} nameOnly={isNameOnly} />
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="form-grid-2">
          <label className="field-group">
            <span className="field-label">Brand Name</span>
            <input
              type="text"
              className="field-input"
              value={header.brandName || ''}
              onChange={(e) => updateSection('header', { ...header, brandName: e.target.value })}
            />
          </label>
          <label className="field-group">
            <span className="field-label">Monogram (2–3 letters)</span>
            <input
              type="text"
              className="field-input"
              value={header.monogram || ''}
              onChange={(e) => updateSection('header', { ...header, monogram: e.target.value })}
            />
            <span className="admin-field-help">Shown in the header when Header Display uses Monogram, and its first 2 letters form the large faint V / M background watermark in the homepage hero.</span>
          </label>
          <div className="field-group">
            <label className="field-label">Header CTA Button Text</label>
            <input
              type="text"
              className="field-input"
              value={header.ctaLabel || ''}
              onChange={(e) => updateSection('header', { ...header, ctaLabel: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-subblock">
          <div className="admin-row-between">
            <label className="field-label">Navigation Links</label>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                updateSection('header', {
                  ...header,
                  navLinks: [
                    ...(header.navLinks || []),
                    { id: `nav-${Date.now()}`, label: 'New Link', href: '#top' },
                  ],
                })
              }
            >
              <Plus size={14} /> Add Link
            </Button>
          </div>
          {(header.navLinks || []).map((link, idx) => (
            <div key={link.id || idx} className="admin-inline-3">
              <input
                type="text"
                className="field-input"
                placeholder="Label"
                value={link.label}
                onChange={(e) => {
                  const next = [...header.navLinks];
                  next[idx] = { ...next[idx], label: e.target.value };
                  updateSection('header', { ...header, navLinks: next });
                }}
              />
              <input
                type="text"
                className="field-input"
                placeholder="#section"
                value={link.href}
                onChange={(e) => {
                  const next = [...header.navLinks];
                  next[idx] = { ...next[idx], href: e.target.value };
                  updateSection('header', { ...header, navLinks: next });
                }}
              />
              <button
                type="button"
                className="admin-icon-trash"
                onClick={() => {
                  const remove = () =>
                    updateSection('header', {
                      ...header,
                      navLinks: header.navLinks.filter((_, i) => i !== idx),
                    });
                  if (!confirmDelete) return remove();
                  confirmDelete({
                    title: 'Delete Navigation Link',
                    message: `Remove "${link.label || 'this link'}" from navigation?`,
                    onConfirm: remove,
                  });
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        title="Footer & Policy Popups"
        controls={sectionControls('footer')}
      >
        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">Footer Brand Name</label>
            <input
              type="text"
              className="field-input"
              value={footer.brandName || ''}
              onChange={(e) => updateSection('footer', { ...footer, brandName: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Footer Tagline</label>
            <input
              type="text"
              className="field-input"
              value={footer.tagline || ''}
              onChange={(e) => updateSection('footer', { ...footer, tagline: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Copyright Line</label>
            <input
              type="text"
              className="field-input"
              value={footer.copyrightText || ''}
              onChange={(e) =>
                updateSection('footer', { ...footer, copyrightText: e.target.value })
              }
            />
          </div>
          <div className="field-group">
            <label className="field-label">Admin Link Label</label>
            <input
              type="text"
              className="field-input"
              value={footer.adminPortalLabel || ''}
              onChange={(e) =>
                updateSection('footer', { ...footer, adminPortalLabel: e.target.value })
              }
            />
          </div>
        </div>

        <div className="admin-subblock">
          <div className="admin-row-between">
            <label className="field-label">Policy Links &amp; Popup Content</label>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                updateSection('footer', {
                  ...footer,
                  policies: [
                    ...(footer.policies || []),
                    { id: `pol-${Date.now()}`, title: 'New Policy', content: '' },
                  ],
                })
              }
            >
              <Plus size={14} /> Add Policy
            </Button>
          </div>
          {(footer.policies || []).map((pol, idx) => (
            <div key={pol.id || idx} className="admin-nested-box">
              <div className="admin-inline-row">
                <input
                  type="text"
                  className="field-input"
                  value={pol.title}
                  onChange={(e) => {
                    const next = [...footer.policies];
                    next[idx] = { ...next[idx], title: e.target.value };
                    updateSection('footer', { ...footer, policies: next });
                  }}
                />
                <button
                  type="button"
                  className="admin-icon-trash"
                  onClick={() => {
                    const remove = () =>
                      updateSection('footer', {
                        ...footer,
                        policies: footer.policies.filter((_, i) => i !== idx),
                      });
                    if (!confirmDelete) return remove();
                    confirmDelete({
                      title: 'Delete Policy',
                      message: `Delete policy "${pol.title || 'this policy'}"?`,
                      onConfirm: remove,
                    });
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <textarea
                className="field-textarea"
                value={pol.content}
                onChange={(e) => {
                  const next = [...footer.policies];
                  next[idx] = { ...next[idx], content: e.target.value };
                  updateSection('footer', { ...footer, policies: next });
                }}
              />
            </div>
          ))}
        </div>
      </AdminSectionCard>
    </div>
  );
}

export function HeroEditor({ draft, updateSection, sectionControls, onOpenSettings }) {
  const confirmDelete = useAdminConfirm();
  const content = enrichHomeContent(draft);
  const { hero, siteSettings } = content;
  const copy = getHeroCopy(siteSettings, hero.copy, hero.introVideoUrl);
  const editHero = (change) => updateSection('hero', (current) => ({ ...current, ...change }));
  const editStats = (change) => updateSection('hero', (current) => ({
    ...current, stats: change(current?.stats ?? hero.stats),
  }));
  const heroVideo = hero.mediaType === 'video' && publicHref(hero.backgroundVideo);

  return (
    <div className="admin-panels-stack">
      <AdminSectionCard title="Hero Banner & Practice Strip" controls={sectionControls('hero')}>
        <div className="field-group">
          <h4>Homepage Hero Preview</h4>
          <p className="admin-field-help">Changes appear here while you edit. Use Save &amp; Publish to update the homepage.</p>
          {!isSectionVisible(siteSettings, 'hero') && (
            <p className="admin-field-help">The Hero section is hidden on the homepage.</p>
          )}
          {!isSectionVisible(siteSettings, 'heroPortrait') && (
            <p className="admin-field-help">The hero portrait is hidden in Layout, Theme &amp; SEO.</p>
          )}
          <div className="admin-hero-preview" inert="">
            <div className="eh-masthead eh-hero eh-hero-preview">
              {isSectionVisible(siteSettings, 'heroPortrait') && (
                heroVideo ? (
                  <div className="eh-hero-video">
                    <VideoPlayer url={heroVideo} poster={hero.backgroundImage} autoPlay={false} />
                  </div>
                ) : (
                  <EditorialHeroPortrait image={hero.backgroundImage} brand={draft.header?.brandName}
                    useSavedImage={copy.heroPortraitSource === 'saved'} preview />
                )
              )}
            </div>
          </div>
        </div>

        <div className="admin-subblock">
          <h4>Hero photo or video</h4>
          <CustomDropdown
            label="Hero media"
            value={hero.mediaType || 'image'}
            options={[
              { value: 'image', label: 'Portrait image' },
              { value: 'video', label: 'Video' },
            ]}
            onChange={(mediaType) => editHero({ mediaType })}
          />
          <ImageField
            label={hero.mediaType === 'video' ? 'Video poster image' : 'Hero portrait image'}
            value={hero.backgroundImage || ''}
            onChange={(backgroundImage) => updateSection('hero', (current) => ({
              ...current, backgroundImage, copy: { ...current?.copy, heroPortraitSource: 'saved' },
            }))}
            prepareImage={hero.mediaType === 'video' ? undefined : prepareHeroPortrait}
          />
          {hero.mediaType === 'video' && (
            <VideoField
              label="Hero video"
              value={hero.backgroundVideo || ''}
              onChange={(backgroundVideo) => editHero({ backgroundVideo })}
            />
          )}
          <Button type="button" size="sm" variant="secondary" className="admin-hero-related-button" onClick={onOpenSettings}>Edit Hero Visibility</Button>
        </div>

        <div className="admin-subblock">
          <div className="admin-row-between">
            <h4>Practice strip stats</h4>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => editStats((stats) => [...stats, { id: crypto.randomUUID(), value: '100+', label: 'New Stat' }])}
            >
              <Plus size={14} /> Add Stat
            </Button>
          </div>
          {hero.stats.map((stat, index) => (
            <div key={stat.id || index} className="admin-inline-3">
              <input
                type="text"
                className="field-input"
                aria-label={'Stat ' + (index + 1) + ' value'}
                placeholder="Value"
                value={stat.value}
                onChange={(event) => {
                  const value = event.target.value;
                  editStats((stats) => stats.map((item, position) => position === index ? { ...item, value } : item));
                }}
              />
              <input
                type="text"
                className="field-input"
                aria-label={'Stat ' + (index + 1) + ' label'}
                placeholder="Label"
                value={stat.label}
                onChange={(event) => {
                  const label = event.target.value;
                  editStats((stats) => stats.map((item, position) => position === index ? { ...item, label } : item));
                }}
              />
              <button
                type="button"
                className="admin-icon-trash"
                aria-label={'Remove stat ' + (index + 1)}
                onClick={() => {
                  const remove = () => editStats((stats) => stats.filter((_, position) => position !== index));
                  if (!confirmDelete) return remove();
                  confirmDelete({
                    title: 'Delete Stat',
                    message: `Remove stat "${stat.value || stat.label || '#' + (index + 1)}"?`,
                    onConfirm: remove,
                  });
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </AdminSectionCard>
    </div>
  );
}

export function ShortBioEditor({ draft, updateSection, sectionControls }) {
  const { about = {} } = draft;

  return (
    <div className="admin-panels-stack">
      <AdminSectionCard
        title="Home Page — Short Doctor Bio"
        controls={sectionControls('about')}
      >
        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">Eyebrow</label>
            <input
              type="text"
              className="field-input"
              value={about.eyebrow || ''}
              onChange={(e) => updateSection('about', { ...about, eyebrow: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Section Title</label>
            <input
              type="text"
              className="field-input"
              value={about.title || ''}
              onChange={(e) => updateSection('about', { ...about, title: e.target.value })}
            />
          </div>
        </div>
        <ArrayStringEditor
          label="Bio Paragraphs"
          items={about.paragraphs || []}
          onChange={(paragraphs) => updateSection('about', { ...about, paragraphs })}
        />
        <ImageField
          label="About Portrait Image"
          value={about.image || ''}
          onChange={(image) => updateSection('about', (current) => ({ ...current, image }))}
        />
      </AdminSectionCard>
    </div>
  );
}

export function PracticeBoxesEditor({ draft, updateSection, sectionControls }) {
  const confirmDelete = useAdminConfirm();
  const awardControls = sectionControls('awards');
  const { statement = {}, credentials = {}, awards = [] } = enrichHomeContent(draft);

  return (
    <div className="admin-panels-stack">
      <AdminSectionCard
        title="Box 1 — Philosophy / Areas of Practice"
        controls={sectionControls('statement')}
      >
        <div className="field-group">
          <label className="field-label">Eyebrow</label>
          <input
            type="text"
            className="field-input"
            value={statement.eyebrow || ''}
            onChange={(e) => updateSection('statement', { ...statement, eyebrow: e.target.value })}
          />
        </div>
        <div className="field-group">
          <label className="field-label">Headline</label>
          <input
            type="text"
            className="field-input"
            value={statement.headline || ''}
            onChange={(e) => updateSection('statement', { ...statement, headline: e.target.value })}
          />
        </div>
        <div className="field-group">
          <label className="field-label">Subtext</label>
          <textarea
            className="field-textarea"
            value={statement.subtext || ''}
            onChange={(e) => updateSection('statement', { ...statement, subtext: e.target.value })}
          />
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        title="Box 2 — Consultations, Checklist & Social Links"
        controls={sectionControls('credentials')}
      >
        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">Eyebrow</label>
            <input
              type="text"
              className="field-input"
              value={credentials.eyebrow || ''}
              onChange={(e) =>
                updateSection('credentials', { ...credentials, eyebrow: e.target.value })
              }
            />
          </div>
          <div className="field-group">
            <label className="field-label">Section Title</label>
            <input
              type="text"
              className="field-input"
              value={credentials.title || ''}
              onChange={(e) =>
                updateSection('credentials', { ...credentials, title: e.target.value })
              }
            />
          </div>
        </div>
        <ImageField
          label="Lifestyle Photo"
          value={credentials.image || ''}
          onChange={(image) => updateSection('credentials', (current) => ({ ...current, image }))}
        />
        <ArrayStringEditor
          label="Credentials Checklist"
          items={credentials.items || []}
          onChange={(items) => updateSection('credentials', { ...credentials, items })}
        />

        <div className="admin-subblock admin-section-target" id="admin-social-links">
          <div className="field-group">
            <label className="field-label">Social Links Heading</label>
            <input
              type="text"
              className="field-input"
              value={credentials.socialHeading || ''}
              placeholder="e.g. Connect Across Platforms"
              onChange={(e) =>
                updateSection('credentials', { ...credentials, socialHeading: e.target.value })
              }
            />
          </div>
          <div className="admin-row-between">
            <label className="field-label">Social Links</label>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                updateSection('credentials', {
                  ...credentials,
                  socialLinks: [
                    ...(credentials.socialLinks || []),
                    { id: `soc-${Date.now()}`, platform: 'LinkedIn', url: 'https://linkedin.com' },
                  ],
                })
              }
            >
              <Plus size={14} /> Add Social
            </Button>
          </div>
          {(credentials.socialLinks || []).map((soc, idx) => (
            <div key={soc.id || idx} className="admin-inline-3">
              <input
                type="text"
                className="field-input"
                placeholder="Platform"
                value={soc.platform}
                onChange={(e) => {
                  const next = [...credentials.socialLinks];
                  next[idx] = { ...next[idx], platform: e.target.value };
                  updateSection('credentials', { ...credentials, socialLinks: next });
                }}
              />
              <input
                type="text"
                className="field-input"
                placeholder="https://..."
                value={soc.url}
                onChange={(e) => {
                  const next = [...credentials.socialLinks];
                  next[idx] = { ...next[idx], url: e.target.value };
                  updateSection('credentials', { ...credentials, socialLinks: next });
                }}
              />
              <button
                type="button"
                className="admin-icon-trash"
                onClick={() => {
                  const remove = () =>
                    updateSection('credentials', {
                      ...credentials,
                      socialLinks: credentials.socialLinks.filter((_, i) => i !== idx),
                    });
                  if (!confirmDelete) return remove();
                  confirmDelete({
                    title: 'Delete Social Link',
                    message: `Remove "${soc.platform || 'this social link'}"?`,
                    onConfirm: remove,
                  });
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        title="Box 3 — Recognition & Awards"
        controls={awardControls}
        actions={
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              updateSection('awards', [
                ...awards,
                { id: `aw-${Date.now()}`, title: 'New Award', subtitle: 'Organization', year: '2026' },
              ])
            }
          >
            <Plus size={14} /> Add Award
          </Button>
        }
      >
        {awards.map((aw, idx) => (
          <div key={aw.id || idx} className="admin-nested-box">
            <div className="admin-inline-4">
              <input
                type="text"
                className="field-input"
                placeholder="Title"
                value={aw.title}
                onChange={(e) => {
                  const next = [...awards];
                  next[idx] = { ...next[idx], title: e.target.value };
                  updateSection('awards', next);
                }}
              />
              <input
                type="text"
                className="field-input"
                placeholder="Organization / Subtitle"
                value={aw.subtitle}
                onChange={(e) => {
                  const next = [...awards];
                  next[idx] = { ...next[idx], subtitle: e.target.value };
                  updateSection('awards', next);
                }}
              />
              <input
                type="text"
                className="field-input"
                placeholder="Year"
                value={aw.year || ''}
                onChange={(e) => {
                  const next = [...awards];
                  next[idx] = { ...next[idx], year: e.target.value };
                  updateSection('awards', next);
                }}
              />
              <button
                type="button"
                className="admin-icon-trash"
                disabled={awardControls.disabled}
                onClick={() => {
                  const remove = () => awardControls.publish(awards.filter((_, i) => i !== idx));
                  if (!confirmDelete) return remove();
                  confirmDelete({
                    title: 'Delete Award',
                    message: `Remove award "${aw.title || 'this award'}" from the website?`,
                    onConfirm: remove,
                  });
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </AdminSectionCard>
    </div>
  );
}

export function ContactAndOptionsEditor({ draft, updateSection, sectionControls }) {
  const { contactSection = {}, formOptions = {} } = draft;

  return (
    <div className="admin-panels-stack">
      <AdminSectionCard
        title="Contact / Get In Touch Section"
        controls={sectionControls('contactSection')}
      >
        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">Eyebrow</label>
            <input
              type="text"
              className="field-input"
              value={contactSection.eyebrow || ''}
              onChange={(e) =>
                updateSection('contactSection', { ...contactSection, eyebrow: e.target.value })
              }
            />
          </div>
          <div className="field-group">
            <label className="field-label">Heading</label>
            <input
              type="text"
              className="field-input"
              value={contactSection.title || ''}
              onChange={(e) =>
                updateSection('contactSection', { ...contactSection, title: e.target.value })
              }
            />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label">Subtitle</label>
          <textarea
            className="field-textarea"
            value={contactSection.subtitle || ''}
            onChange={(e) =>
              updateSection('contactSection', { ...contactSection, subtitle: e.target.value })
            }
          />
        </div>
        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">Submit Button Text</label>
            <input
              type="text"
              className="field-input"
              value={contactSection.submitLabel || ''}
              onChange={(e) =>
                updateSection('contactSection', { ...contactSection, submitLabel: e.target.value })
              }
            />
          </div>
          <div className="field-group">
            <label className="field-label">Booking Section Heading</label>
            <input
              type="text"
              className="field-input"
              value={contactSection.bookingButtonLabel || ''}
              onChange={(e) =>
                updateSection('contactSection', {
                  ...contactSection,
                  bookingButtonLabel: e.target.value,
                })
              }
            />
          </div>
        </div>
        <div className="form-grid-2">
          {[
            ['namePlaceholder', 'Name placeholder'], ['phonePlaceholder', 'Phone placeholder'],
            ['emailPlaceholder', 'Email placeholder'], ['interestPlaceholder', 'Interest placeholder'],
            ['messagePlaceholder', 'Message placeholder'], ['successTitle', 'Confirmation heading'],
            ['successMessage', 'Confirmation message'],
          ].map(([key, label]) => (
            <label className="field-group" key={key}>
              <span className="field-label">{label}</span>
              <input className="field-input" value={contactSection[key] ?? ''} onChange={(event) => updateSection('contactSection', { ...contactSection, [key]: event.target.value })} />
            </label>
          ))}
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        title="Dynamic Dropdowns & Time Slots"
        controls={sectionControls('formOptions')}
      >
        <ArrayStringEditor
          label="Interest / Contact Dropdown Options"
          items={formOptions.interestOptions || []}
          onChange={(interestOptions) =>
            updateSection('formOptions', { ...formOptions, interestOptions })
          }
        />
        <ArrayStringEditor
          label="Meeting Mode Dropdown Options"
          items={formOptions.meetingModes || []}
          onChange={(meetingModes) => updateSection('formOptions', { ...formOptions, meetingModes })}
        />
        <ArrayStringEditor
          label="Duration Dropdown Options"
          items={formOptions.durations || []}
          onChange={(durations) => updateSection('formOptions', { ...formOptions, durations })}
        />
        <ArrayStringEditor
          label="Available Time Picker Slots"
          items={formOptions.timeSlots || []}
          onChange={(timeSlots) => updateSection('formOptions', { ...formOptions, timeSlots })}
        />
      </AdminSectionCard>
    </div>
  );
}
