import { useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-react';
import { getAboutPageContent } from '../../utils/aboutPageContent';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useAdminConfirm } from './AdminConfirmContext';
import { AdminSectionCard } from './AdminSectionCard';
import { ImageField } from './ImageField';
import { VideoField } from './VideoField';

const ABOUT_JUMP_LINKS = [
  ['about-sec-hero', '1. Hero'],
  ['about-sec-stats', '2. Stats'],
  ['about-sec-intro', '3. Doctor Intro'],
  ['about-sec-philosophy', '4. Philosophy'],
  ['about-sec-stories', '5. Stories'],
  ['about-sec-media', '6. Awards'],
  ['about-sec-quote', '7. Quote'],
  ['about-sec-events', '8. Events'],
  ['about-sec-closing', '9. Closing CTA'],
];

function TextField({ label, value, onChange, multiline = false }) {
  const Input = multiline ? 'textarea' : 'input';
  return (
    <label className="field-group">
      <span className="field-label">{label}</span>
      <Input className={multiline ? 'field-textarea' : 'field-input'} value={value || ''} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function AboutEntriesManager({ items, saveItems, controls, media = false }) {
  const confirmDelete = useAdminConfirm();
  const [editing, setEditing] = useState(null);

  const startNew = () => setEditing({
    id: `about-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    label: '',
    title: media ? 'New recognition item' : 'New doctor story chapter',
    summary: '',
    details: '',
    bullets: [],
    buttonLabel: 'Read More',
    bookingService: '',
    image: '',
    imageAlt: '',
    videoUrl: '',
    isNew: true,
  });

  const moveEntry = (index, direction) => {
    const destination = index + direction;
    if (destination < 0 || destination >= items.length) return;
    const next = [...items];
    [next[index], next[destination]] = [next[destination], next[index]];
    saveItems(next);
  };

  const handleSaveEntry = async () => {
    if (!editing) return;
    const { isNew, ...cleanEntry } = editing;
    const next = isNew
      ? [...items, cleanEntry]
      : items.map((entry) => (entry.id === cleanEntry.id ? cleanEntry : entry));
    if (await saveItems(next, { publish: true })) {
      setEditing((current) => (current === editing ? null : current));
    }
  };

  return (
    <>
      <div className="admin-row-between">
        <span className="admin-field-help">
          Click Edit on any {media ? 'recognition item' : 'story chapter'} to update its details, image, or popup.
        </span>
        <Button size="sm" variant="secondary" onClick={startNew}>
          <Plus size={15} /> {media ? 'Add Recognition Item' : 'Add Story Chapter'}
        </Button>
      </div>

      <div className="admin-items-grid">
        {items.map((entry, index) => (
          <div key={entry.id || index} className="admin-item-tile">
            {entry.image && (
              <img src={entry.image} alt={entry.imageAlt || entry.title || ''} className="admin-pod-thumb" />
            )}
            {entry.label && <div className="admin-tile-badge">{entry.label}</div>}
            <h4>{entry.title || (media ? 'Recognition item' : 'Story chapter')}</h4>
            {entry.summary && <p>{entry.summary}</p>}
            <div className="admin-tile-actions">
              <Button variant="secondary" size="sm" onClick={() => setEditing({ ...entry })}>
                <Edit3 size={14} /> Edit
              </Button>
              <Button size="sm" variant="ghost" disabled={index === 0} onClick={() => moveEntry(index, -1)} aria-label="Move up">
                <ArrowUp size={14} />
              </Button>
              <Button size="sm" variant="ghost" disabled={index === items.length - 1} onClick={() => moveEntry(index, 1)} aria-label="Move down">
                <ArrowDown size={14} />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={controls.disabled}
                aria-label={`Delete ${entry.title || 'item'}`}
                onClick={() => {
                  const remove = () => saveItems(items.filter((item) => item.id !== entry.id), { publish: true });
                  if (!confirmDelete) return remove();
                  confirmDelete({
                    title: media ? 'Delete Recognition Item' : 'Delete Story Chapter',
                    message: `Delete "${entry.title || (media ? 'this recognition item' : 'this story chapter')}" from the About page?`,
                    onConfirm: remove,
                  });
                }}
              >
                <Trash2 size={14} />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={media ? 'Edit Recognition Item' : 'Edit Story Chapter'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button
              variant="gold"
              onClick={handleSaveEntry}
              loading={controls.saving}
              disabled={controls.disabled || controls.uploading || !editing?.title?.trim()}
            >
              Save &amp; Publish
            </Button>
          </>
        }
      >
        {editing && (
          <div className="admin-stack-md">
            <div className="form-grid-2">
              <TextField label="Label" value={editing.label} onChange={(label) => setEditing({ ...editing, label })} />
              <TextField label="Title" value={editing.title} onChange={(title) => setEditing({ ...editing, title })} />
            </div>
            <TextField label="Summary (shown on card)" value={editing.summary} onChange={(summary) => setEditing({ ...editing, summary })} multiline />
            <TextField label="Popup details" value={editing.details} onChange={(details) => setEditing({ ...editing, details })} multiline />
            {!media && (
              <TextField
                label="Key Highlights / Bullets (One per line)"
                value={(editing.bullets || []).join('\n')}
                onChange={(value) => setEditing({
                  ...editing,
                  bullets: value.split('\n').map((line) => line.trim()).filter(Boolean),
                })}
                multiline
              />
            )}
            <div className="form-grid-2">
              <TextField label="Popup button label" value={editing.buttonLabel} onChange={(buttonLabel) => setEditing({ ...editing, buttonLabel })} />
              {!media && <TextField label="Booking service (optional)" value={editing.bookingService} onChange={(bookingService) => setEditing({ ...editing, bookingService })} />}
            </div>
            <ImageField label={media ? 'Media thumbnail' : 'Story image'} value={editing.image || ''} onChange={(image) => setEditing({ ...editing, image })} />
            <TextField label="Image description (alt text)" value={editing.imageAlt} onChange={(imageAlt) => setEditing({ ...editing, imageAlt })} />
            <VideoField label="Popup video (optional)" value={editing.videoUrl || ''} onChange={(videoUrl) => setEditing({ ...editing, videoUrl })} />
          </div>
        )}
      </Modal>
    </>
  );
}

function AboutEventsManager({ events, field, saveItems, controls }) {
  const confirmDelete = useAdminConfirm();
  const [editing, setEditing] = useState(null);
  const items = events.items || [];

  const startNew = () => setEditing({
    id: `ev-${Date.now()}`,
    title: 'New Event',
    caption: '',
    image: '',
    isNew: true,
  });

  const handleSaveEvent = async () => {
    if (!editing) return;
    const { isNew, ...cleanItem } = editing;
    const next = isNew
      ? [...items, cleanItem]
      : items.map((ev) => (ev.id === cleanItem.id ? cleanItem : ev));
    if (await saveItems(next, { publish: true })) {
      setEditing((current) => (current === editing ? null : current));
    }
  };

  return (
    <>
      <div className="form-grid-2">
        <TextField label="Section heading" value={events.title} onChange={field('title')} />
        <TextField label="Subtitle" value={events.subtitle} onChange={field('subtitle')} />
      </div>
      <div className="admin-row-between">
        <span className="admin-field-help">Events ({items.length})</span>
        <Button size="sm" variant="secondary" onClick={startNew}>
          <Plus size={15} /> Add Event
        </Button>
      </div>
      <div className="admin-items-grid">
        {items.map((item, idx) => (
          <div key={item.id || idx} className="admin-item-tile">
            {item.image && <img src={item.image} alt={item.title || ''} className="admin-pod-thumb" />}
            <h4>{item.title || 'Event item'}</h4>
            {item.caption && <p>{item.caption}</p>}
            <div className="admin-tile-actions">
              <Button variant="secondary" size="sm" onClick={() => setEditing({ ...item })}>
                <Edit3 size={14} /> Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={controls.disabled}
                aria-label={`Delete ${item.title || 'event'}`}
                onClick={() => {
                  const remove = () => saveItems(items.filter((_, i) => i !== idx), { publish: true });
                  if (!confirmDelete) return remove();
                  confirmDelete({
                    title: 'Delete Event',
                    message: `Delete event "${item.title || 'this event'}" from the About page?`,
                    onConfirm: remove,
                  });
                }}
              >
                <Trash2 size={14} />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Event / Workshop"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button
              variant="gold"
              onClick={handleSaveEvent}
              loading={controls.saving}
              disabled={controls.disabled || controls.uploading || !editing?.title?.trim()}
            >
              Save &amp; Publish
            </Button>
          </>
        }
      >
        {editing && (
          <div className="admin-stack-md">
            <TextField label="Event title" value={editing.title} onChange={(title) => setEditing({ ...editing, title })} />
            <TextField label="Caption" value={editing.caption} onChange={(caption) => setEditing({ ...editing, caption })} multiline />
            <ImageField label="Event image" value={editing.image || ''} onChange={(image) => setEditing({ ...editing, image })} />
          </div>
        )}
      </Modal>
    </>
  );
}

export function AboutPageEditor({ draft, updateSection, sectionControls }) {
  const confirmDelete = useAdminConfirm();
  const page = getAboutPageContent(draft);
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

  const field = (section, key) => (value) => updateSection(section, (current) => ({
    ...(current ?? page[section]), [key]: value,
  }));

  const storyControls = sectionControls('aboutPageStories');
  const mediaControls = sectionControls('aboutPageMedia');
  const eventControls = sectionControls('aboutPageEvents');
  const statControls = sectionControls('aboutPageStats');

  const saveStories = (next, { publish = false } = {}) =>
    publish ? storyControls.publish(next) : updateSection('aboutPageStories', next);

  const saveMediaItems = (nextItems, { publish = false } = {}) => {
    const nextMedia = { ...media, items: nextItems };
    return publish ? mediaControls.publish(nextMedia) : updateSection('aboutPageMedia', nextMedia);
  };

  const saveEventItems = (nextItems, { publish = false } = {}) => {
    const nextEvents = { ...events, items: nextItems };
    return publish ? eventControls.publish(nextEvents) : updateSection('aboutPageEvents', nextEvents);
  };

  const jumpTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="admin-panels-stack">
      <nav className="admin-jump-bar" aria-label="About page sections">
        {ABOUT_JUMP_LINKS.map(([id, label]) => (
          <button key={id} type="button" className="admin-jump-pill" onClick={() => jumpTo(id)}>
            {label}
          </button>
        ))}
      </nav>

      <div id="about-sec-hero" className="admin-section-target">
        <AdminSectionCard title="1. Hero Banner" controls={sectionControls('aboutPageIntro')}>
          <div className="form-grid-2">
            <TextField label="Hero label" value={intro.eyebrow} onChange={field('aboutPageIntro', 'eyebrow')} />
            <TextField label="Page title" value={intro.title} onChange={field('aboutPageIntro', 'title')} />
            <TextField label="Subtitle" value={intro.subtitle} onChange={field('aboutPageIntro', 'subtitle')} />
            <TextField label="Scroll button label" value={intro.exploreLabel} onChange={field('aboutPageIntro', 'exploreLabel')} />
          </div>
          <ImageField label="Hero portrait" value={intro.image || ''} onChange={field('aboutPageIntro', 'image')} />
          <TextField label="Hero image description (alt text)" value={intro.imageAlt} onChange={field('aboutPageIntro', 'imageAlt')} />
        </AdminSectionCard>
      </div>

      <div id="about-sec-stats" className="admin-section-target">
        <AdminSectionCard
          title="2. Impact Stats Strip"
          controls={statControls}
          actions={
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                updateSection('aboutPageStats', (current) => [
                  ...(current ?? stats),
                  { id: `ab-stat-${Date.now()}`, value: '100+', label: 'New Milestone' },
                ])
              }
            >
              <Plus size={15} /> Add Stat
            </Button>
          }
        >
          {stats.map((stat, idx) => (
            <div key={stat.id || idx} className="admin-inline-3">
              <input
                type="text"
                className="field-input"
                placeholder="Value (e.g. 12+ Years)"
                value={stat.value || ''}
                onChange={(e) =>
                  updateSection('aboutPageStats', (current) => {
                    const list = [...(current ?? stats)];
                    list[idx] = { ...list[idx], value: e.target.value };
                    return list;
                  })
                }
              />
              <input
                type="text"
                className="field-input"
                placeholder="Label"
                value={stat.label || ''}
                onChange={(e) =>
                  updateSection('aboutPageStats', (current) => {
                    const list = [...(current ?? stats)];
                    list[idx] = { ...list[idx], label: e.target.value };
                    return list;
                  })
                }
              />
              <button
                type="button"
                className="admin-icon-trash"
                disabled={statControls.disabled}
                onClick={() => {
                  const remove = () => statControls.publish(stats.filter((_, i) => i !== idx));
                  if (!confirmDelete) return remove();
                  confirmDelete({
                    title: 'Delete Impact Stat',
                    message: `Remove stat "${stat.value || stat.label || 'this milestone'}" from the About page?`,
                    onConfirm: remove,
                  });
                }}
                aria-label="Remove stat"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </AdminSectionCard>
      </div>

      <div id="about-sec-intro" className="admin-section-target">
        <AdminSectionCard title="3. Doctor Intro" controls={sectionControls('aboutPagePractice')}>
          <TextField label="Introduction heading" value={practice.practiceTitle} onChange={field('aboutPagePractice', 'practiceTitle')} />
          <TextField label="Introduction text" value={practice.practiceText} onChange={field('aboutPagePractice', 'practiceText')} multiline />
          <ImageField label="Introduction photo" value={practice.practiceImage || ''} onChange={field('aboutPagePractice', 'practiceImage')} />
          <TextField label="Introduction photo description (alt text)" value={practice.practiceImageAlt} onChange={field('aboutPagePractice', 'practiceImageAlt')} />
        </AdminSectionCard>
      </div>

      <div id="about-sec-philosophy" className="admin-section-target">
        <AdminSectionCard title="4. Philosophy Highlight Card" controls={sectionControls('aboutPagePhilosophy')}>
          <div className="form-grid-2">
            <TextField label="Eyebrow" value={philosophy.eyebrow} onChange={field('aboutPagePhilosophy', 'eyebrow')} />
            <TextField label="Title" value={philosophy.title} onChange={field('aboutPagePhilosophy', 'title')} />
          </div>
          <TextField label="Philosophy text" value={philosophy.text} onChange={field('aboutPagePhilosophy', 'text')} multiline />
        </AdminSectionCard>
      </div>

      <div id="about-sec-stories" className="admin-section-target">
        <AdminSectionCard title={`5. Story Chapters (${stories.length})`} controls={storyControls}>
          <AboutEntriesManager items={stories} saveItems={saveStories} controls={storyControls} />
        </AdminSectionCard>
      </div>

      <div id="about-sec-media" className="admin-section-target">
        <AdminSectionCard title={`6. Awards & Recognition (${media.items?.length || 0})`} controls={mediaControls}>
          <TextField label="Section heading" value={media.title} onChange={field('aboutPageMedia', 'title')} />
          <AboutEntriesManager items={media.items || []} saveItems={saveMediaItems} controls={mediaControls} media />
        </AdminSectionCard>
      </div>

      <div id="about-sec-quote" className="admin-section-target">
        <AdminSectionCard title="7. Featured Quote Spotlight" controls={sectionControls('aboutPageQuote')}>
          <TextField label="Quote" value={quoteBlock.quote} onChange={field('aboutPageQuote', 'quote')} multiline />
          <div className="form-grid-2">
            <TextField label="Author" value={quoteBlock.author} onChange={field('aboutPageQuote', 'author')} />
            <TextField label="Role / Subtitle" value={quoteBlock.role} onChange={field('aboutPageQuote', 'role')} />
          </div>
          <ImageField label="Spotlight image" value={quoteBlock.image || ''} onChange={field('aboutPageQuote', 'image')} />
        </AdminSectionCard>
      </div>

      <div id="about-sec-events" className="admin-section-target">
        <AdminSectionCard title={`8. Sessions, Workshops & Events (${events.items?.length || 0})`} controls={eventControls}>
          <AboutEventsManager
            events={events}
            field={(key) => field('aboutPageEvents', key)}
            saveItems={saveEventItems}
            controls={eventControls}
          />
        </AdminSectionCard>
      </div>

      <div id="about-sec-closing" className="admin-section-target">
        <AdminSectionCard title="9. Closing Contact & Booking" controls={sectionControls('aboutPageClosing')}>
          <TextField label="Heading" value={closing.title} onChange={field('aboutPageClosing', 'title')} />
          <TextField label="Text" value={closing.text} onChange={field('aboutPageClosing', 'text')} multiline />
          <div className="form-grid-2">
            <TextField label="Booking button label" value={closing.bookingLabel} onChange={field('aboutPageClosing', 'bookingLabel')} />
            <TextField label="Inquiry link label" value={closing.contactLabel} onChange={field('aboutPageClosing', 'contactLabel')} />
          </div>
        </AdminSectionCard>
      </div>
    </div>
  );
}
