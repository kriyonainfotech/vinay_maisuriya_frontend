import { AdminSectionCard } from './AdminSectionCard';
import { useAdminConfirm } from './AdminConfirmContext';
import { useEffect, useRef, useState } from 'react';
import { ArrayStringEditor } from './ArrayStringEditor';
import { Edit3, Plus, Star, Trash2 } from 'lucide-react';
import { getSiteCopy, isSectionVisible, publicHref } from '../../utils/siteSettings';
import { formatPickerTime, hasClinicStartTimePassed, to24HourTime } from '../../utils/dateUtils';
import { programSlug, slugifyText } from '../../utils/publicNavigation';
import { enrichProgram, getFeaturedPrograms, getProgramActionDefaults, getProgramBadge, getProgramKind, getProgramPriceLabel } from '../../utils/programDetails';
import { Button } from '../ui/Button';
import { CustomDatePicker } from '../ui/CustomDatePicker';
import { CustomDropdown } from '../ui/CustomDropdown';
import { CustomTimePicker } from '../ui/CustomTimePicker';
import { Modal } from '../ui/Modal';
import { ImageField } from './ImageField';
import { VideoField } from './VideoField';

const RATING_OPTIONS = [
  { value: '5', label: '5 Stars' },
  { value: '4', label: '4 Stars' },
  { value: '3', label: '3 Stars' },
];

const PROGRAM_ACTION_FIELDS = [
  ['bookingLabel', 'Booking button label'],
  ['askLabel', 'Ask a question button label'],
  ['inquiryLabel', 'Send an inquiry button label'],
  ['inquiryUrl', 'Inquiry destination'],
  ['closingHeading', 'Closing heading'],
  ['closingText', 'Closing text'],
];

function removeBlankPairs(items = [], firstKey, secondKey) {
  return items.filter((item) => item[firstKey]?.trim() || item[secondKey]?.trim());
}

function ProgramPairList({ label, entryLabel, items, firstField, secondField, onChange }) {
  const confirmDelete = useAdminConfirm();
  const [firstKey, firstLabel] = firstField;
  const [secondKey, secondLabel] = secondField;
  const lastInput = useRef(null);
  const newItem = useRef(null);

  useEffect(() => {
    if (newItem.current === items.length - 1) {
      lastInput.current?.focus();
      newItem.current = null;
    }
  }, [items.length]);

  const add = () => {
    newItem.current = items.length;
    onChange([...items, { [firstKey]: '', [secondKey]: '' }]);
  };
  const edit = (index, key, value) => {
    onChange(items.map((item, position) => position === index ? { ...item, [key]: value } : item));
  };

  return (
    <details className="admin-subblock">
      <summary><strong>{label} ({items.length})</strong></summary>
      {secondKey === 'answer' && <p className="admin-field-help">Press Enter in an answer to start a new line.</p>}
      <Button type="button" variant="secondary" size="sm" className="admin-list-add" onClick={add}>
        <Plus size={14} /> Add {entryLabel}
      </Button>
      {items.map((item, index) => (
        <div key={item._id || index} className="admin-nested-box">
          <div className="admin-row-between">
            <strong>{entryLabel} {index + 1}</strong>
            <button
              type="button"
              className="admin-icon-trash"
              aria-label={'Remove ' + entryLabel.toLowerCase() + ' ' + (index + 1)}
              onClick={() => {
                const remove = () => onChange(items.filter((_, position) => index !== position));
                if (!confirmDelete) return remove();
                confirmDelete({
                  title: `Delete ${entryLabel}`,
                  message: `Remove "${item[firstKey]?.trim() || entryLabel + ' ' + (index + 1)}"?`,
                  onConfirm: remove,
                });
              }}
            >
              <Trash2 size={15} />
            </button>
          </div>
          <label className="field-group">
            <span className="field-label">{firstLabel}</span>
            <input
              ref={index === items.length - 1 ? lastInput : null}
              className="field-input"
              value={item[firstKey] ?? ''}
              placeholder={`Enter ${firstLabel.toLowerCase()}`}
              onChange={(event) => edit(index, firstKey, event.target.value)}
            />
          </label>
          <label className="field-group">
            <span className="field-label">{secondLabel}</span>
            <textarea
              className="field-textarea"
              rows={3}
              value={item[secondKey] ?? ''}
              placeholder={`Enter ${secondLabel.toLowerCase()}`}
              onChange={(event) => edit(index, secondKey, event.target.value)}
            />
          </label>
        </div>
      ))}
    </details>
  );
}

export function ProgramsManager({ draft, publishedPrograms, updateSection, sectionControls, onOpenSpotlightSettings }) {
  const confirmDelete = useAdminConfirm();
  const { programsSection = {}, programs = [] } = draft;
  const [editing, setEditing] = useState(null);
  const siteCopy = getSiteCopy(draft.siteSettings);
  const galleryDefaults = {
    galleryImage1: siteCopy.galleryImage1,
    galleryCaption1: siteCopy.galleryCaption1,
    galleryImage2: siteCopy.galleryImage2,
    galleryCaption2: siteCopy.galleryCaption2,
    galleryImage3: siteCopy.galleryImage3,
    galleryCaption3: siteCopy.galleryCaption3,
  };
  const gallery = { ...galleryDefaults, ...programsSection.gallery };
  const editGallery = (field, value) => updateSection('programsSection', (current) => ({
    ...current,
    gallery: { ...(current?.gallery ?? galleryDefaults), [field]: value },
  }));
  const actionDefaults = editing && getProgramActionDefaults(editing, siteCopy);
  const editingCourse = editing && getProgramKind(editing) === 'course';
  const requiresSellingPrice = editingCourse && !programs.some((program) =>
    program.id === editing.id && getProgramKind(program) === 'course'
  );
  const sellingPrice = editing?.sellingPrice?.trim() ?? '';
  const priceInPaise = sellingPrice === '' ? null : Math.round(Number(sellingPrice) * 100);
  const invalidPrice = (requiresSellingPrice && sellingPrice === '') || (editingCourse && sellingPrice !== '' && (
    !/^\d+(\.\d{1,2})?$/.test(sellingPrice) || !Number.isSafeInteger(priceInPaise) ||
    (priceInPaise > 0 && priceInPaise < 100)
  ));
  const sessions = editingCourse ? editing.groupSessions || [] : [];
  const invalidSessions = sessions.some(({ date, time, capacity }) =>
    !date || !time || !Number.isInteger(Number(capacity)) || Number(capacity) < 1 || Number(capacity) > 10000
  ) || new Set(sessions.map(({ date, time }) => date + 'T' + time)).size !== sessions.length;
  const renderCoursePrice = (readOnly = false) => (
    <label className="field-group admin-course-price">
      <span className="field-label">Price per person (₹)</span>
      <input type="number" min="0" step="0.01" required={!readOnly && requiresSellingPrice}
        className="field-input" placeholder={readOnly ? undefined : 'e.g. 120'}
        value={editing?.sellingPrice ?? ''} readOnly={readOnly}
        onChange={(event) => {
          const sellingPrice = event.target.value;
          setEditing((current) => ({ ...current, sellingPrice }));
        }} />
    </label>
  );
  const editGroupSession = (id, changes) => setEditing((current) => ({
    ...current,
    groupSessions: current.groupSessions.map((session) => session.id === id ? { ...session, ...changes } : session),
  }));
  const programControls = sectionControls('programs');
  const duplicateSlug = editing && programs.some((program) => (
    program.id !== editing.id && programSlug(program) === programSlug(editing)
  ));
  const featuredPrograms = getFeaturedPrograms(publishedPrograms, programsSection, draft.siteSettings);
  const featuredIds = featuredPrograms.map((program) => program.id);
  const availablePrograms = publishedPrograms.filter((program) =>
    program.id && program.title && !featuredIds.includes(program.id)
  );
  const editFeaturedPrograms = (ids) => updateSection('programsSection', (current) => ({
    ...current,
    featuredProgramId: ids[0] ?? '',
    featuredProgramIds: ids,
  }));

  const startProgram = (kind) => {
    const course = kind === 'course';
    setEditing({
      id: 'prog-' + crypto.randomUUID(),
      kind,
      badge: course ? 'Course' : 'Consultation',
      title: '',
      summary: '',
      description: '',
      overview: '',
      duration: course ? '' : '45 mins',
      price: '',
      sellingPrice: '',
      format: course ? '' : 'Online / In-Person',
      image: '',
      imageAlt: '',
      includedTitle: '',
      highlights: [],
      topics: [],
      processSteps: [],
      preparation: [],
      faqs: [],
    });
  };

  const editProgram = (program) => {
    const editableProgram = enrichProgram(program);
    editableProgram.badge = getProgramBadge(editableProgram);
    editableProgram.sellingPrice = program.priceInPaise == null ? '' : String(program.priceInPaise / 100);
    for (const [key] of PROGRAM_ACTION_FIELDS) {
      if (editableProgram[key] === '') delete editableProgram[key];
    }
    setEditing(editableProgram);
  };

  const saveProgram = async () => {
    if (!editing || invalidPrice || invalidSessions) return;
    const { sellingPrice: _sellingPrice, ...fields } = editing;
    const savedProgram = {
      ...fields,
      slug: programSlug(editing),
      kind: getProgramKind(editing),
      priceInPaise: editingCourse ? priceInPaise : null,
      groupSessions: sessions.map((session) => ({ ...session, capacity: Number(session.capacity) })),
      useCustomDetails: true,
      highlights: (editing.highlights || []).filter((item) => item?.trim()),
      topics: removeBlankPairs(editing.topics, 'title', 'description'),
      processSteps: removeBlankPairs(editing.processSteps, 'title', 'description'),
      preparation: (editing.preparation || []).filter((item) => item?.trim()),
      faqs: removeBlankPairs(editing.faqs, 'question', 'answer'),
    };
    const exists = programs.some((p) => p.id === editing.id);
    const next = exists
      ? programs.map((p) => (p.id === editing.id ? savedProgram : p))
      : [...programs, savedProgram];
    if (await programControls.publish(next)) setEditing((current) => current === editing ? null : current);
  };

  return (
    <div className="admin-panels-stack">
      <AdminSectionCard
        title="Programs & Homepage Spotlight"
        controls={sectionControls('programsSection')}
      >
        <div className="admin-stack-sm">
          <h4>Featured on the Homepage</h4>
          {featuredPrograms.map((program) => (
            <div className="admin-nested-box" key={program.id}>
              <div className="admin-row-between">
                <span>{program.title}</span>
                <button
                  type="button"
                  className="admin-icon-trash"
                  aria-label={'Remove ' + program.title + ' from Featured Programs'}
                  onClick={() => {
                    const remove = () => editFeaturedPrograms(featuredIds.filter((id) => id !== program.id));
                    if (!confirmDelete) return remove();
                    confirmDelete({
                      title: 'Remove Featured Program',
                      message: `Remove "${program.title}" from the homepage spotlight?`,
                      confirmLabel: 'Remove',
                      onConfirm: remove,
                    });
                  }}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
          <CustomDropdown
            label="Feature a program or course"
            placeholder={availablePrograms.length ? 'Select an existing program or course' : 'All published programs are featured'}
            options={availablePrograms.map((program) => ({ value: program.id, label: program.title }))}
            disabled={!availablePrograms.length}
            onChange={(id) => editFeaturedPrograms([...featuredIds, id])}
          />
          <p className="admin-field-help">Select an existing entry, then click Save &amp; Publish to show it in the homepage spotlight.</p>
          <Button type="button" variant="secondary" size="sm" onClick={onOpenSpotlightSettings}>Edit Spotlight Copy and Cover</Button>
        </div>
        <details className="admin-subblock">
          <summary><strong>Services section text</strong></summary>
          <div className="form-grid-2">
            <div className="field-group">
              <label className="field-label">Eyebrow</label>
              <input
                type="text"
                className="field-input"
                value={programsSection.eyebrow || ''}
                onChange={(e) =>
                  updateSection('programsSection', { ...programsSection, eyebrow: e.target.value })
                }
              />
            </div>
            <div className="field-group">
              <label className="field-label">Card Button Label</label>
              <input
                type="text"
                className="field-input"
                value={programsSection.cardCtaLabel || ''}
                onChange={(e) =>
                  updateSection('programsSection', {
                    ...programsSection,
                    cardCtaLabel: e.target.value,
                  })
                }
              />
            </div>
          </div>
          <div className="field-group">
            <label className="field-label">Section Title</label>
            <input
              type="text"
              className="field-input"
              value={programsSection.title || ''}
              onChange={(e) =>
                updateSection('programsSection', { ...programsSection, title: e.target.value })
              }
            />
          </div>
          <div className="field-group">
            <label className="field-label">Subtitle</label>
            <input
              type="text"
              className="field-input"
              value={programsSection.subtitle || ''}
              onChange={(e) =>
                updateSection('programsSection', { ...programsSection, subtitle: e.target.value })
              }
            />
          </div>
        </details>
        <details open className="admin-subblock">
          <summary><strong>Services Gallery (3 Photos above Cards)</strong></summary>
          <p className="admin-field-help">These 3 photos appear directly below “{programsSection.title || 'Consultations, Courses & Meditation'}”. Clear an image URL to hide a photo.</p>
          {[1, 2, 3].map((slot) => {
            const imgKey = 'galleryImage' + slot;
            const capKey = 'galleryCaption' + slot;
            return (
              <div key={slot} className="admin-nested-box">
                <div className="admin-row-between">
                  <h4>Photo {slot}</h4>
                  {gallery[imgKey] && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove gallery photo ${slot}`}
                      onClick={() => {
                        const clearPhoto = () => editGallery(imgKey, '');
                        if (!confirmDelete) return clearPhoto();
                        confirmDelete({
                          title: 'Remove Gallery Photo',
                          message: `Remove "${gallery[capKey] || 'Photo ' + slot}" from the homepage gallery?`,
                          confirmLabel: 'Remove',
                          onConfirm: clearPhoto,
                        });
                      }}
                    >
                      <Trash2 size={14} /> Remove
                    </Button>
                  )}
                </div>
                <ImageField
                  label={`Photo ${slot} Image`}
                  value={gallery[imgKey] || ''}
                  onChange={(url) => editGallery(imgKey, url)}
                />
                <label className="field-group">
                  <span className="field-label">Photo {slot} Caption</span>
                  <input
                    type="text"
                    className="field-input"
                    value={gallery[capKey] || ''}
                    onChange={(e) => editGallery(capKey, e.target.value)}
                  />
                </label>
              </div>
            );
          })}
        </details>
      </AdminSectionCard>

      <AdminSectionCard
        title={`Programs & Consultations (${programs.length})`}
        controls={programControls}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => startProgram('consultation')}>
              <Plus size={14} /> Add Program
            </Button>
            <Button variant="gold" size="sm" onClick={() => startProgram('course')}>
              <Plus size={14} /> Add Course
            </Button>
          </>
        }
      >

        <div className="admin-items-grid">
          {programs.map((prog) => (
            <div key={prog.id} className="admin-item-tile">
              <div className="admin-tile-badge">{getProgramBadge(prog)}</div>
              <h4>{prog.title}</h4>
              <p>{prog.summary}</p>
              <div className="admin-tile-meta">
                <span>{prog.duration}</span>
                <strong>{getProgramPriceLabel(prog)}</strong>
              </div>
              <div className="admin-tile-actions">
                <Button variant="secondary" size="sm" onClick={() => editProgram(prog)}>
                  <Edit3 size={14} /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={programControls.disabled || programControls.uploading}
                  aria-label={'Delete ' + (prog.title || 'program')}
                  onClick={() => {
                    const remove = () => programControls.publish(programs.filter((p) => p.id !== prog.id));
                    if (!confirmDelete) return remove();
                    confirmDelete({
                      title: 'Delete Program',
                      message: `Delete "${prog.title || 'this program'}" from the website?`,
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
          title={editingCourse ? 'Course Details' : 'Program / Consultation Details'}
          size="lg"
          footer={
            <>
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button variant="gold" onClick={saveProgram} loading={programControls.saving} disabled={programControls.disabled || programControls.uploading || duplicateSlug || invalidPrice || invalidSessions || !editing?.title?.trim() || !programSlug(editing)}>
                Save &amp; Publish
              </Button>
            </>
          }
        >
          {editing && (
            <div className="admin-stack-md">
              <section className="admin-course-block" aria-label="Booking setup">
                <h4>Booking setup</h4>
                <label className="field-group">
                  <span className="field-label">Program name</span>
                  <input
                    type="text"
                    className="field-input"
                    value={editing.title || ''}
                    placeholder="e.g. Meditation for Beginners"
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  />
                </label>
                <fieldset className="admin-booking-kind">
                  <legend className="field-label">How should people book?</legend>
                  <div className="form-grid-2">
                    <label>
                      <input type="radio" name="program-booking-type" value="consultation" checked={!editingCourse}
                        onChange={() => setEditing((current) => ({ ...current, kind: 'consultation' }))} />
                      <span><strong>1-on-1 consultation</strong><small>Visitors choose a date and time.</small></span>
                    </label>
                    <label>
                      <input type="radio" name="program-booking-type" value="course" checked={Boolean(editingCourse)}
                        onChange={() => setEditing((current) => ({ ...current, kind: 'course' }))} />
                      <span><strong>Course</strong><small>Set a fee and add group batches if needed.</small></span>
                    </label>
                  </div>
                </fieldset>
                {editingCourse ? (
                  <div className="admin-course-pricing">
                    <div className="admin-course-price-row">
                      <h4>Course price &amp; batches</h4>
                      <Button type="button" size="sm" variant="secondary" onClick={() => {
                        const newSession = { id: crypto.randomUUID(), date: '', time: '', capacity: '' };
                        setEditing((current) => ({ ...current, groupSessions: [...(current.groupSessions || []), newSession] }));
                      }}><Plus size={14} /> Add Batch</Button>
                    </div>
                    {!sessions.length && renderCoursePrice()}
                      {sessions.map((session, index) => (
                        <div className="admin-course-batch" key={session.id}>
                          <div className="admin-row-between">
                            <h4>Batch {index + 1}</h4>
                            <Button type="button" variant="ghost" size="sm" aria-label={`Remove batch ${index + 1}`}
                              onClick={() => setEditing((current) => ({
                                ...current, groupSessions: current.groupSessions.filter(({ id }) => id !== session.id),
                              }))}><Trash2 size={14} /> Remove</Button>
                          </div>
                          <div className="admin-course-batch-fields">
                            <CustomDatePicker inline label="Batch date" value={session.date} disablePast={false}
                              onChange={(date) => editGroupSession(session.id, { date })} />
                            <CustomTimePicker inline exactMinutes label="Start time (IST)" slots={[]}
                              value={formatPickerTime(session.time)}
                              onChange={(time) => editGroupSession(session.id, { time: to24HourTime(time) })} />
                            <label className="field-group">
                              <span className="field-label">Seats</span>
                              <input type="number" min="1" max="10000" step="1" className="field-input" placeholder="e.g. 50" value={session.capacity}
                                onChange={(event) => editGroupSession(session.id, { capacity: event.target.value })} />
                            </label>
                            {renderCoursePrice(index > 0)}
                          </div>
                          {hasClinicStartTimePassed(session.date, session.time) && (
                            <p className="field-error">This batch has already started. Add a future batch to open bookings.</p>
                          )}
                        </div>
                      ))}
                      {invalidPrice && sellingPrice ? <span className="field-error">Enter ₹0 or a price of ₹1 or more.</span> :
                        <p className="admin-field-help">{sessions.length > 1
                          ? 'Change the price in Batch 1 to update all batches. Enter 0 for a free course.'
                          : 'Enter 0 for a free course.'}</p>}
                      {invalidSessions && <span className="field-error">Add a date, start time, and seat limit to every batch. Each batch needs a different start date or time.</span>}
                  </div>
                ) : (
                  <label className="field-group admin-course-price">
                    <span className="field-label">Displayed price (optional)</span>
                    <input type="text" className="field-input" value={editing.price || ''} placeholder="e.g. ₹1,200"
                      onChange={(event) => {
                        const price = event.target.value;
                        setEditing((current) => ({ ...current, price }));
                      }} />
                  </label>
                )}
              </section>
              <details className="admin-subblock" open={duplicateSlug || undefined}>
                <summary><strong>Website labels and link</strong></summary>
                <div className="form-grid-2">
                  <div className="field-group">
                    <label className="field-label">URL Slug (e.g. homeopathy)</label>
                    <input
                      type="text"
                      className="field-input"
                      value={editing.slug ?? slugifyText(editing.title)}
                      placeholder="Generated from the title"
                      onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    />
                    {duplicateSlug && <span className="field-error">This program URL is already in use.</span>}
                  </div>
                  {PROGRAM_ACTION_FIELDS.map(([key, label]) => (
                    <label key={key} className="field-group">
                      <span className="field-label">{label}</span>
                      <input
                        className="field-input"
                        value={editing[key] ?? actionDefaults[key] ?? ''}
                        placeholder={actionDefaults[key]}
                        onChange={(event) => setEditing({ ...editing, [key]: event.target.value })}
                      />
                    </label>
                  ))}
                </div>
              </details>

              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label">Badge</label>
                  <input
                    type="text"
                    className="field-input"
                    value={editing.badge || ''}
                    placeholder="e.g. Course or 1-on-1 Consultation"
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Duration</label>
                  <input
                    type="text"
                    className="field-input"
                    value={editing.duration || ''}
                    placeholder="e.g. 45 mins or 4 weeks"
                    onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label">Format</label>
                  <input
                    type="text"
                    className="field-input"
                    value={editing.format || ''}
                    placeholder="e.g. Online / In-Person"
                    onChange={(e) => setEditing({ ...editing, format: e.target.value })}
                  />
                </div>
              </div>

              <ImageField
                label="Detail Page Hero Image"
                value={editing.image || ''}
                onChange={(image) =>
                  setEditing((prev) => (prev?.id === editing.id ? { ...prev, image } : prev))
                }
              />

              <label className="field-group">
                <span className="field-label">Hero image description</span>
                <input
                  className="field-input"
                  value={editing.imageAlt || ''}
                  placeholder="Briefly describe the image"
                  onChange={(event) => setEditing({ ...editing, imageAlt: event.target.value })}
                />
              </label>

              <div className="field-group">
                <label className="field-label">Short Card Summary</label>
                <textarea
                  className="field-textarea"
                  value={editing.summary || ''}
                  placeholder="Summarize the program in one sentence"
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label">Lead Description (Detail Page)</label>
                <textarea
                  className="field-textarea"
                  value={editing.description || ''}
                  placeholder="Introduce the program and who it is for"
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label">Extended Overview (Detail Page)</label>
                <textarea
                  className="field-textarea"
                  value={editing.overview || ''}
                  placeholder="Explain what participants can expect"
                  onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label">Included Section Title</label>
                <input
                  type="text"
                  className="field-input"
                  value={editing.includedTitle || ''}
                  placeholder="e.g. What Is Included"
                  onChange={(e) => setEditing({ ...editing, includedTitle: e.target.value })}
                />
              </div>

              <details className="admin-subblock">
                <summary><strong>What Is Included / Highlights ({editing.highlights?.length || 0})</strong></summary>
                <ArrayStringEditor
                  label="Highlight"
                  items={editing.highlights || []}
                  onChange={(highlights) => setEditing((current) => ({ ...current, highlights }))}
                  addLabel="Add Highlight"
                  placeholder="Enter a highlight"
                />
              </details>

              <ProgramPairList
                label="Areas Covered"
                entryLabel="Topic"
                items={editing.topics || []}
                firstField={['title', 'Topic title']}
                secondField={['description', 'Description']}
                onChange={(topics) => setEditing((current) => ({ ...current, topics }))}
              />

              <ProgramPairList
                label="How It Works Steps"
                entryLabel="Step"
                items={editing.processSteps || []}
                firstField={['title', 'Step title']}
                secondField={['description', 'Description']}
                onChange={(processSteps) => setEditing((current) => ({ ...current, processSteps }))}
              />

              <details className="admin-subblock">
                <summary><strong>How to Prepare Checklist ({editing.preparation?.length || 0})</strong></summary>
                <ArrayStringEditor
                  label="Checklist Item"
                  items={editing.preparation || []}
                  onChange={(preparation) => setEditing((current) => ({ ...current, preparation }))}
                  addLabel="Add Checklist Item"
                  placeholder="Enter a preparation item"
                />
              </details>

              <ProgramPairList
                label="FAQs"
                entryLabel="Question"
                items={editing.faqs || []}
                firstField={['question', 'Question']}
                secondField={['answer', 'Answer']}
                onChange={(faqs) => setEditing((current) => ({ ...current, faqs }))}
              />
            </div>
          )}
        </Modal>
      </AdminSectionCard>
    </div>
  );
}

export function TestimonialsManager({ draft, updateSection, sectionControls }) {
  const confirmDelete = useAdminConfirm();
  const { testimonialsSection = {}, testimonials = [] } = draft;
  const [editing, setEditing] = useState(null);
  const testimonialControls = sectionControls('testimonials');

  const saveTestimonial = async () => {
    if (!editing) return;
    const exists = testimonials.some((t) => t.id === editing.id);
    const next = exists
      ? testimonials.map((t) => (t.id === editing.id ? editing : t))
      : [...testimonials, editing];
    if (await testimonialControls.publish(next)) setEditing((current) => current === editing ? null : current);
  };

  return (
    <div className="admin-panels-stack">
      <AdminSectionCard
        title="Testimonials Section Heading"
        controls={sectionControls('testimonialsSection')}
      >
        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">Eyebrow</label>
            <input
              type="text"
              className="field-input"
              value={testimonialsSection.eyebrow || ''}
              onChange={(e) =>
                updateSection('testimonialsSection', {
                  ...testimonialsSection,
                  eyebrow: e.target.value,
                })
              }
            />
          </div>
          <div className="field-group">
            <label className="field-label">Title</label>
            <input
              type="text"
              className="field-input"
              value={testimonialsSection.title || ''}
              onChange={(e) =>
                updateSection('testimonialsSection', {
                  ...testimonialsSection,
                  title: e.target.value,
                })
              }
            />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label">Subtitle</label>
          <input
            type="text"
            className="field-input"
            value={testimonialsSection.subtitle || ''}
            onChange={(e) =>
              updateSection('testimonialsSection', {
                ...testimonialsSection,
                subtitle: e.target.value,
              })
            }
          />
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        title={`Client Testimonials (${testimonials.length})`}
        controls={testimonialControls}
        actions={
          <Button
            variant="gold"
            size="sm"
            onClick={() =>
              setEditing({
                id: `test-${Date.now()}`,
                author: '',
                role: '',
                rating: 5,
                quote: '',
              })
            }
          >
            <Plus size={14} /> Add Testimonial
          </Button>
        }
      >

        {!isSectionVisible(draft.siteSettings, 'testimonials') && (
          <p>The homepage Testimonials section is hidden. You can show it in Website Settings &amp; Pages.</p>
        )}
        <div className="admin-items-grid">
          {testimonials.map((t) => (
            <div key={t.id} className="admin-item-tile">
              <div style={{ display: 'flex', gap: 3, color: 'var(--color-gold)' }}>
                {Array.from({ length: t.rating || 5 }).map((_, i) => (
                  <Star key={i} size={13} fill="currentColor" />
                ))}
              </div>
              <h4>{t.author}</h4>
              <div className="admin-tile-meta">{t.role}</div>
              <p>“{t.quote}”</p>
              <div className="admin-tile-actions">
                <Button variant="secondary" size="sm" onClick={() => setEditing({ ...t })}>
                  <Edit3 size={14} /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={testimonialControls.disabled}
                  aria-label={'Delete testimonial from ' + (t.author || 'client')}
                  onClick={() => {
                    const remove = () => testimonialControls.publish(testimonials.filter((item) => item.id !== t.id));
                    if (!confirmDelete) return remove();
                    confirmDelete({
                      title: 'Delete Testimonial',
                      message: `Delete testimonial from "${t.author || 'this client'}" from the website?`,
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
      </AdminSectionCard>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={testimonials.some((item) => item.id === editing?.id) ? "Edit Testimonial" : "Add Testimonial"}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="gold" onClick={saveTestimonial} loading={testimonialControls.saving} disabled={testimonialControls.disabled || !editing?.author?.trim() || !editing?.quote?.trim()}>
              Save &amp; Publish
            </Button>
          </>
        }
      >
        {editing && (
          <div className="admin-stack-md">
            <div className="field-group">
              <label className="field-label">Client Name</label>
              <input
                type="text"
                className="field-input"
                value={editing.author}
                onChange={(e) => setEditing({ ...editing, author: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Role / Company</label>
              <input
                type="text"
                className="field-input"
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
              />
            </div>
            <CustomDropdown
              label="Star Rating"
              options={RATING_OPTIONS}
              value={String(editing.rating || 5)}
              onChange={(val) => setEditing({ ...editing, rating: Number(val) })}
            />
            <div className="field-group">
              <label className="field-label">Quote</label>
              <textarea
                className="field-textarea"
                value={editing.quote}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function PodcastsManager({ draft, updateSection, sectionControls }) {
  const confirmDelete = useAdminConfirm();
  const { podcastsSection = {}, podcasts = [] } = draft;
  const siteCopy = getSiteCopy(draft.siteSettings);
  const currentCover = podcastsSection.coverImage !== undefined
    ? podcastsSection.coverImage
    : (siteCopy.learningCoverImage !== undefined ? siteCopy.learningCoverImage : (podcasts[0]?.thumbnail || ''));
  const [editing, setEditing] = useState(null);
  const episodeControls = sectionControls('podcasts');

  const savePodcast = async () => {
    if (!editing) return;
    const exists = podcasts.some((p) => p.id === editing.id);
    const next = exists
      ? podcasts.map((p) => (p.id === editing.id ? editing : p))
      : [...podcasts, editing];
    if (await episodeControls.publish(next)) setEditing((current) => current === editing ? null : current);
  };

  return (
    <div className="admin-panels-stack">
      <AdminSectionCard
        title="Homepage Videos Section Heading"
        controls={sectionControls('podcastsSection')}
      >
        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">Eyebrow</label>
            <input
              type="text"
              className="field-input"
              value={podcastsSection.eyebrow || ''}
              onChange={(e) =>
                updateSection('podcastsSection', { ...podcastsSection, eyebrow: e.target.value })
              }
            />
          </div>
          <div className="field-group">
            <label className="field-label">Title</label>
            <input
              type="text"
              className="field-input"
              value={podcastsSection.title || ''}
              onChange={(e) =>
                updateSection('podcastsSection', { ...podcastsSection, title: e.target.value })
              }
            />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label">Subtitle</label>
          <input
            type="text"
            className="field-input"
            value={podcastsSection.subtitle || ''}
            onChange={(e) =>
              updateSection('podcastsSection', { ...podcastsSection, subtitle: e.target.value })
            }
          />
        </div>
        <div className="field-group">
          <label className="field-label">
            Fallback YouTube channel or playlist
          </label>
          <input
            type="url"
            className="field-input"
            placeholder="https://www.youtube.com/playlist?list=... or https://www.youtube.com/@channel"
            value={podcastsSection.youtubeUrl || ''}
            onChange={(e) =>
              updateSection('podcastsSection', { ...podcastsSection, youtubeUrl: e.target.value })
            }
          />
        </div>
        <div className="admin-subblock">
          <div className="admin-row-between">
            <span className="field-label">Homepage Card Cover Photo</span>
            {currentCover && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  const clearCover = () => updateSection('podcastsSection', { ...podcastsSection, coverImage: '' });
                  if (!confirmDelete) return clearCover();
                  confirmDelete({
                    title: 'Remove Cover Photo',
                    message: 'Remove the cover photo from the Recent Learnings card on the homepage?',
                    confirmLabel: 'Remove',
                    onConfirm: clearCover,
                  });
                }}
              >
                <Trash2 size={14} /> Remove Photo
              </Button>
            )}
          </div>
          <ImageField
            label=""
            value={currentCover}
            onChange={(coverImage) => updateSection('podcastsSection', { ...podcastsSection, coverImage })}
          />
          <p className="admin-field-help">Upload or paste the photo you want shown at the top of the Recent Learnings card on the homepage.</p>
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        title={`YouTube Videos (${podcasts.length})`}
        controls={episodeControls}
        actions={
          <Button
            variant="gold"
            size="sm"
            onClick={() =>
              setEditing({
                id: `pod-${Date.now()}`,
                title: '',
                thumbnail: '',
                videoUrl: '',
              })
            }
          >
            <Plus size={14} /> Add YouTube Video
          </Button>
        }
      >

        <div className="admin-items-grid">
          {podcasts.map((pod) => (
            <div key={pod.id} className="admin-item-tile">
              {pod.thumbnail && (
                <img src={pod.thumbnail} alt={pod.title} className="admin-pod-thumb" />
              )}
              <h4>{pod.title}</h4>
              <div className="admin-tile-actions">
                <Button variant="secondary" size="sm" onClick={() => setEditing({ ...pod })}>
                  <Edit3 size={14} /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={episodeControls.disabled || episodeControls.uploading}
                  aria-label={'Delete video ' + (pod.title || '')}
                  onClick={() => {
                    const remove = () => episodeControls.publish(podcasts.filter((item) => item.id !== pod.id));
                    if (!confirmDelete) return remove();
                    confirmDelete({
                      title: 'Delete Video',
                      message: `Delete "${pod.title || 'this video'}" from the website?`,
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
          title="Edit Podcast / Media Episode"
          size="md"
          footer={
            <>
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button variant="gold" onClick={savePodcast} loading={episodeControls.saving} disabled={episodeControls.disabled || episodeControls.uploading || !editing?.title?.trim() || !publicHref(editing?.videoUrl)}>
                Save &amp; Publish
              </Button>
            </>
          }
        >
          {editing && (
            <div className="admin-stack-md">
              <div className="field-group">
                <label className="field-label">Episode Title</label>
                <input
                  type="text"
                  className="field-input"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <VideoField
                label="Episode Video (Upload MP4/WebM or Paste YouTube/Vimeo URL)"
                value={editing.videoUrl}
                onChange={(videoUrl) => setEditing((prev) => prev?.id === editing.id ? { ...prev, videoUrl } : prev)}
              />
              <ImageField
                label="Thumbnail Image"
                value={editing.thumbnail}
                onChange={(thumbnail) => setEditing((prev) => prev?.id === editing.id ? { ...prev, thumbnail } : prev)}
              />
            </div>
          )}
        </Modal>
      </AdminSectionCard>
    </div>
  );
}
