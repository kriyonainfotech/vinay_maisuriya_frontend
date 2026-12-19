import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Search, Trash2 } from 'lucide-react';
import { COPY_FIELDS, FONT_OPTIONS, HOME_SECTIONS, OTHER_SECTIONS, getHomeOrder, getSiteCopy, isSectionVisible, publicHref } from '../../utils/siteSettings';
import { slugifyText } from '../../utils/publicNavigation';
import { Button } from '../ui/Button';
import { CustomDropdown } from '../ui/CustomDropdown';
import { useAdminConfirm } from './AdminConfirmContext';
import { AdminSectionCard } from './AdminSectionCard';
import { ImageField } from './ImageField';
import { VideoField } from './VideoField';

const BLOCK_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'image', label: 'Image' },
  { value: 'video', label: 'Video' },
  { value: 'button', label: 'Button' },
];
const FONT_PRESETS = Object.entries(FONT_OPTIONS).map(([value, label]) => ({ value, label }));
const PRIMARY_GROUPS = new Set(['Appearance', 'Search & sharing']);

function CopyFieldsGrid({ fields, copy, setCopy }) {
  return (
    <div className="form-grid-2">
      {Object.entries(fields).map(([key, [label, , type]]) => (
        type === 'image' ? (
          <ImageField key={key} label={label} value={copy[key]} onChange={(value) => setCopy(key, value)} />
        ) : type === 'boolean' ? (
          <label key={key}>
            <input type="checkbox" checked={copy[key] === 'true'} onChange={(event) => setCopy(key, String(event.target.checked))} /> {label}
          </label>
        ) : type === 'font' ? (
          <CustomDropdown key={key} label={label} options={FONT_PRESETS} value={copy[key]} onChange={(value) => setCopy(key, value)} />
        ) : (
          <label key={key} className="field-group">
            <span className="field-label">{label}</span>
            {type === 'textarea' ? (
              <textarea className="field-textarea" value={copy[key]} onChange={(event) => setCopy(key, event.target.value)} />
            ) : (
              <input className="field-input" value={copy[key]} onChange={(event) => setCopy(key, event.target.value)} />
            )}
          </label>
        )
      ))}
    </div>
  );
}

export function SiteSettingsEditor({ settings, sectionControls, updateSection }) {
  const confirmDelete = useAdminConfirm();
  const [labelSearch, setLabelSearch] = useState('');
  const copy = getSiteCopy(settings);
  const order = getHomeOrder(settings);
  const pages = settings?.pages || [];
  const slugs = pages.map((page) => page.slug);
  const invalidPages = pages.some((page) => !page.slug || page.slug !== slugifyText(page.slug) || !page.title?.trim()) ||
    new Set(slugs).size !== slugs.length;
  const invalidBlocks = pages.some((page) => page.blocks?.some((block) => {
    if (block.type === 'text') return !block.heading?.trim() && !block.text?.trim();
    if (block.type === 'button' && !block.text?.trim()) return true;
    return !publicHref(block.url);
  }));
  const update = (change) => updateSection('siteSettings', (current) => ({ ...current, ...change }));
  const setCopy = (key, value) => updateSection('siteSettings', (current) => ({
    ...current, copy: { ...current?.copy, [key]: value },
  }));

  const changePage = (id, change) => updateSection('siteSettings', (current) => ({
    ...current,
    pages: (current?.pages || []).map((page) => page.id === id ? { ...page, ...(typeof change === 'function' ? change(page) : change) } : page),
  }));

  const toggle = (key) => update({ hiddenSections: isSectionVisible(settings, key)
    ? [...(settings?.hiddenSections || []), key] : settings.hiddenSections.filter((section) => section !== key) });

  const move = (index, offset) => {
    const next = [...order];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    update({ homeOrder: next });
  };

  const query = labelSearch.trim().toLowerCase();
  const advancedGroups = Object.entries(COPY_FIELDS)
    .filter(([group]) => !PRIMARY_GROUPS.has(group))
    .map(([group, fields]) => {
      if (!query) return [group, fields];
      const matches = Object.fromEntries(
        Object.entries(fields).filter(([key, [label]]) =>
          group.toLowerCase().includes(query) ||
          label.toLowerCase().includes(query) ||
          String(copy[key] || '').toLowerCase().includes(query)
        )
      );
      return [group, matches];
    })
    .filter(([, fields]) => Object.keys(fields).length > 0);

  const controls = sectionControls('siteSettings');
  return (
    <AdminSectionCard title="Layout, Theme & SEO" controls={{ ...controls, disabled: controls.disabled || invalidPages || invalidBlocks }}>
      <details open className="admin-subblock admin-section-target" id="admin-page-visibility">
        <summary><strong>Show / Hide &amp; Reorder Sections</strong></summary>
        <p className="admin-field-help">Uncheck any section to hide it from the live website, or use the arrows to reorder the homepage.</p>
        {order.map((key, index) => (
          <div key={key} className="admin-row-between">
            <label><input type="checkbox" checked={isSectionVisible(settings, key)} onChange={() => toggle(key)} /> {HOME_SECTIONS[key]}</label>
            <div className="admin-tile-actions">
              <Button size="sm" variant="ghost" disabled={index === 0} aria-label={`Move ${HOME_SECTIONS[key]} up`} onClick={() => move(index, -1)}><ArrowUp size={15} /></Button>
              <Button size="sm" variant="ghost" disabled={index === order.length - 1} aria-label={`Move ${HOME_SECTIONS[key]} down`} onClick={() => move(index, 1)}><ArrowDown size={15} /></Button>
            </div>
          </div>
        ))}
        {Object.entries(OTHER_SECTIONS).map(([key, label]) => (
          <div key={key}><label><input type="checkbox" checked={isSectionVisible(settings, key)} onChange={() => toggle(key)} /> {label}</label></div>
        ))}
      </details>

      <details open className="admin-subblock">
        <summary><strong>Colors, Fonts &amp; Header Link</strong></summary>
        <CopyFieldsGrid fields={COPY_FIELDS.Appearance} copy={copy} setCopy={setCopy} />
      </details>

      <details className="admin-subblock">
        <summary><strong>SEO, Browser Icon &amp; Share Image</strong></summary>
        <CopyFieldsGrid fields={COPY_FIELDS['Search & sharing']} copy={copy} setCopy={setCopy} />
      </details>

      <details className="admin-subblock">
        <summary><strong>Custom pages</strong></summary>
        <p>Publish a page here, then add its /pages/ address under Header &amp; Navigation to show it in the menu.</p>
        {invalidPages && <p role="alert">Each page needs a title and a unique address.</p>}
        {invalidBlocks && <p role="alert">Fill in each block before publishing. Buttons need a label and destination.</p>}
        {pages.map((page) => (
          <div className="admin-subblock" key={page.id}>
            <div className="admin-row-between">
              <strong>{page.title || 'New page'}</strong>
              <Button size="sm" variant="ghost" aria-label={`Remove page ${page.title || ''}`} onClick={() => {
                const remove = () => update({ pages: pages.filter((item) => item.id !== page.id) });
                if (!confirmDelete) return remove();
                confirmDelete({
                  title: 'Delete Custom Page',
                  message: `Delete page "${page.title || 'Untitled page'}"?`,
                  onConfirm: remove,
                });
              }}><Trash2 size={15} /></Button>
            </div>
            <div className="form-grid-2">
              <label className="field-group"><span className="field-label">Page title</span><input className="field-input" value={page.title || ''} onChange={(event) => changePage(page.id, { title: event.target.value })} /></label>
              <label className="field-group"><span className="field-label">Page address /pages/</span><input className="field-input" value={page.slug || ''} onChange={(event) => changePage(page.id, { slug: event.target.value })} onBlur={(event) => changePage(page.id, { slug: slugifyText(event.target.value) })} /></label>
            </div>
            <label className="field-group"><span className="field-label">Search description</span><textarea className="field-textarea" value={page.description || ''} onChange={(event) => changePage(page.id, { description: event.target.value })} /></label>
            <label className="field-group"><span className="field-label">Page text</span><textarea className="field-textarea" value={page.body || ''} onChange={(event) => changePage(page.id, { body: event.target.value })} /></label>
            <ImageField label="Page image" value={page.image || ''} onChange={(image) => changePage(page.id, { image })} />
            <label className="field-group"><span className="field-label">Image description</span><input className="field-input" value={page.imageAlt || ''} onChange={(event) => changePage(page.id, { imageAlt: event.target.value })} /></label>
            <PageBlocksEditor
              blocks={page.blocks || []}
              onChange={(transform) => changePage(page.id, (current) => ({ blocks: transform(current.blocks || []) }))}
            />
          </div>
        ))}
        <Button variant="secondary" size="sm" onClick={() => update({ pages: [...pages, { id: crypto.randomUUID(), title: '', slug: '' }] })}><Plus size={15} /> Add Page</Button>
      </details>

      <details className="admin-subblock">
        <summary><strong>Advanced Labels &amp; Button Text</strong></summary>
        <p className="admin-field-help">Optional overrides for section headings, button labels, and form text across pages.</p>
        <label className="field-group">
          <span className="field-label">Find a label</span>
          <span className="admin-input-icon-wrap">
            <Search size={15} className="admin-input-icon" aria-hidden="true" />
            <input
              type="search"
              className="field-input admin-input-with-icon"
              placeholder="Search labels (e.g. booking, video, featured)..."
              value={labelSearch}
              onChange={(event) => setLabelSearch(event.target.value)}
            />
          </span>
        </label>
        {advancedGroups.length === 0 ? (
          <p className="admin-field-help">No labels match “{labelSearch}”.</p>
        ) : (
          advancedGroups.map(([group, fields]) => (
            <details
              key={group}
              open={Boolean(query)}
              className="admin-subblock admin-section-target"
              id={group === 'Featured course' ? 'admin-featured-copy' : undefined}
            >
              <summary><strong>{group}</strong></summary>
              <CopyFieldsGrid fields={fields} copy={copy} setCopy={setCopy} />
            </details>
          ))
        )}
      </details>
    </AdminSectionCard>
  );
}

function PageBlocksEditor({ blocks, onChange }) {
  const confirmDelete = useAdminConfirm();
  const update = (id, change) => onChange((current) => current.map((block) => (
    block.id === id ? { ...block, ...change } : block
  )));
  const move = (index, direction) => {
    const next = [...blocks];
    const destination = index + direction;
    [next[index], next[destination]] = [next[destination], next[index]];
    onChange(() => next);
  };

  return (
    <div className="admin-subblock">
      <div className="admin-row-between">
        <strong>Page sections</strong>
        <Button type="button" variant="secondary" size="sm" onClick={() => {
          const block = { id: crypto.randomUUID(), type: 'text' };
          onChange((current) => [...current, block]);
        }}>
          <Plus size={15} /> Add Block
        </Button>
      </div>
      {blocks.map((block, index) => (
        <div className="admin-subblock" key={block.id}>
          <div className="admin-row-between">
            <CustomDropdown
              label="Block type"
              options={BLOCK_TYPES}
              value={block.type}
              onChange={(type) => update(block.id, { type })}
            />
            <div className="admin-tile-actions">
              <Button type="button" size="sm" variant="ghost" disabled={index === 0} aria-label="Move block up" onClick={() => move(index, -1)}><ArrowUp size={15} /></Button>
              <Button type="button" size="sm" variant="ghost" disabled={index === blocks.length - 1} aria-label="Move block down" onClick={() => move(index, 1)}><ArrowDown size={15} /></Button>
              <Button type="button" size="sm" variant="ghost" aria-label="Remove block" onClick={() => {
                const remove = () => onChange((current) => current.filter((item) => item.id !== block.id));
                if (!confirmDelete) return remove();
                confirmDelete({
                  title: 'Delete Page Block',
                  message: `Delete this ${block.type} block?`,
                  onConfirm: remove,
                });
              }}><Trash2 size={15} /></Button>
            </div>
          </div>
          {block.type === 'text' && (
            <>
              <label className="field-group">
                <span className="field-label">Heading</span>
                <input className="field-input" value={block.heading || ''} onChange={(event) => update(block.id, { heading: event.target.value })} />
              </label>
              <label className="field-group">
                <span className="field-label">Text</span>
                <textarea className="field-textarea" value={block.text || ''} onChange={(event) => update(block.id, { text: event.target.value })} />
              </label>
            </>
          )}
          {block.type === 'image' && (
            <>
              <ImageField label="Block image" value={block.url} onChange={(url) => update(block.id, { url })} />
              <label className="field-group">
                <span className="field-label">Image description</span>
                <input className="field-input" value={block.alt || ''} onChange={(event) => update(block.id, { alt: event.target.value })} />
              </label>
            </>
          )}
          {block.type === 'video' && <VideoField label="Block video" value={block.url} onChange={(url) => update(block.id, { url })} />}
          {block.type === 'button' && (
            <div className="form-grid-2">
              <label className="field-group">
                <span className="field-label">Button label</span>
                <input className="field-input" value={block.text || ''} onChange={(event) => update(block.id, { text: event.target.value })} />
              </label>
              <label className="field-group">
                <span className="field-label">Button destination</span>
                <input className="field-input" value={block.url || ''} onChange={(event) => update(block.id, { url: event.target.value })} />
              </label>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
