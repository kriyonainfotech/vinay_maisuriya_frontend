import { useEffect, useState } from 'react';
import { CalendarCheck, Send } from 'lucide-react';
import { appointmentsApi } from '../../api/appointmentsApi';
import { inquiriesApi } from '../../api/inquiriesApi';
import { getTodayISO } from '../../utils/dateUtils';
import { CustomDatePicker } from './CustomDatePicker';
import { CustomDropdown } from './CustomDropdown';
import { BookingSessionSummary, hasGroupSessions, useCourseSession } from './CourseSessionStatus';
import { getProgramKind, getProgramPriceLabel } from '../../utils/programDetails';

const toOptions = (values = []) => values.map((value) => ({ value, label: value }));

function RequestStatus({ result }) {
  if (!result) return null;
  return (
    <p className={result.error ? 'eh-result eh-result--error' : 'eh-result'} role={result.error ? 'alert' : 'status'}>
      {result.message}
    </p>
  );
}

function AppointmentForm({ booking, selectService, programs, formOptions, copy, title, brand, preview }) {
  const options = toOptions(programs.map((program) => program.title).filter(Boolean));
  const modes = toOptions(formOptions?.meetingModes);
  const slots = formOptions?.timeSlots || [];
  const today = getTodayISO();
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('');
  const [showAllTimes, setShowAllTimes] = useState(false);
  const [mode, setMode] = useState('');
  const [availability, setAvailability] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [availabilityRequest, setAvailabilityRequest] = useState(0);
  const service = options.some(({ value }) => value === booking) ? booking : options[0]?.value || '';
  const program = programs.find((entry) => entry.title === service);
  const grouped = hasGroupSessions(program);
  const price = program && getProgramKind(program) === 'course' ? getProgramPriceLabel(program) : '';
  const { current: groupAvailability, refresh: refreshSessions } = useCourseSession(program, !preview);
  const session = groupAvailability?.session;
  const meetingMode = modes.some(({ value }) => value === mode) ? mode : modes[0]?.value || '';
  const checkedDate = preview ? { reserved: [] } : availability?.date === date ? availability : null;
  const visibleSlots = showAllTimes ? slots : slots.filter((slot) => !checkedDate?.reserved?.includes(slot)).slice(0, 3);

  useEffect(() => {
    if (!date || preview || grouped) return;
    let active = true;
    appointmentsApi.getBookedSlots(date).then(({ data }) => {
      if (active) setAvailability({ date, reserved: data || [] });
    }).catch(() => {
      if (active) setAvailability({ date, error: true });
    });
    return () => { active = false; };
  }, [date, availabilityRequest, preview, grouped]);

  function refreshSlots() {
    setTime('');
    setAvailability(null);
    setAvailabilityRequest((request) => request + 1);
  }

  async function submit(event) {
    event.preventDefault();
    if (preview || submitting || !service || (grouped ? !session : !meetingMode || !checkedDate?.reserved)) return;
    if (!grouped && (!time || checkedDate.reserved.includes(time))) {
      setResult({ error: true, message: 'Choose an available time slot.' });
      return;
    }

    const form = event.currentTarget;
    const fields = new FormData(form);
    const bookingDate = session?.date || date;
    const bookingTime = session?.timeSlot || time;
    setSubmitting(true);
    setResult(null);
    try {
      await appointmentsApi.create({
        clientName: fields.get('clientName').trim(),
        clientEmail: fields.get('clientEmail').trim(),
        serviceType: service,
        programId: program?.id,
        groupSessionId: session?.id,
        meetingMode,
        duration: program?.duration || formOptions?.durations?.[0],
        date: bookingDate,
        timeSlot: bookingTime,
      });
      form.reset();
      if (grouped) refreshSessions();
      else refreshSlots();
      setResult({ message: copy.bookingSuccessMessage.replaceAll('{date}', () => bookingDate).replaceAll('{time}', () => bookingTime) });
    } catch (error) {
      setResult({ error: true, message: error.message });
      if (error.status === 409) {
        if (grouped) refreshSessions();
        else refreshSlots();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="eh-form-card" id="book-consultation" aria-labelledby="eh-booking-title">
      <div>
        {copy.bookingHeading && <p className="eh-kicker">{copy.bookingHeading}</p>}
        <h2 id="eh-booking-title">{title}</h2>
        {copy.bookingDescription && <p>{copy.bookingDescription.replaceAll('{brand}', () => brand || '')}</p>}
      </div>
      <form onSubmit={submit} className="eh-form">
        <CustomDropdown label={copy.bookingProgramLabel} options={options} value={service} onChange={selectService} required />
        {!grouped && price && <p><strong>Course price:</strong> {price}</p>}
        {!grouped && <div className="eh-form-row">
          <CustomDropdown label={copy.bookingMeetingLabel} options={modes} value={meetingMode} onChange={setMode} required />
          <CustomDatePicker label={copy.bookingDateLabel} placeholder={copy.contactDatePlaceholder} value={date} onChange={(value) => {
            setDate(value);
            setTime('');
            setResult(null);
          }} required />
        </div>}
        {grouped ? (
          <BookingSessionSummary availability={groupAvailability} onRetry={refreshSessions} price={price} preview={preview} />
        ) : <fieldset className="eh-slots">
          <legend>{copy.bookingSlotsLabel}</legend>
          {checkedDate?.error ? (
            <button type="button" className="eh-text-button" onClick={refreshSlots}>Retry loading time slots</button>
          ) : checkedDate ? (
            <>
            <div className="eh-slot-grid" id="eh-slot-options">
              {visibleSlots.map((slot) => (
                <button type="button" className="eh-filter" key={slot} aria-pressed={slot === time}
                  disabled={checkedDate.reserved.includes(slot)} onClick={() => setTime(slot)}>
                  {slot}
                </button>
              ))}
            </div>
            {!visibleSlots.length && <p>No times are available on this date.</p>}
            {slots.length > 3 && (
              <button type="button" className="eh-text-button" aria-expanded={showAllTimes} aria-controls="eh-slot-options"
                onClick={() => {
                  if (showAllTimes) setTime('');
                  setShowAllTimes(!showAllTimes);
                }}>
                {showAllTimes ? 'Show fewer times' : 'Show all times'}
              </button>
            )}
            </>
          ) : <p role="status">Checking availability…</p>}
        </fieldset>}
        <div className="eh-form-row">
          <label>{copy.bookingNameLabel}<input name="clientName" autoComplete="name" placeholder={copy.bookingNamePlaceholder} minLength={2} maxLength={80} required /></label>
          <label>{copy.bookingEmailLabel}<input name="clientEmail" type="email" autoComplete="email" placeholder={copy.bookingEmailPlaceholder} required /></label>
        </div>
        <button type="submit" className="eh-pill" disabled={submitting || !service || (grouped ? !session : !meetingMode || !checkedDate?.reserved || !slots.length)}>
          <CalendarCheck size={16} aria-hidden="true" />
          {submitting ? 'Submitting…' : copy.bookingSubmitLabel}
        </button>
        <RequestStatus result={result} />
      </form>
    </section>
  );
}

function InquiryForm({ section, formOptions, copy, preview }) {
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const topics = toOptions(formOptions?.interestOptions);
  const interest = topics.some(({ value }) => value === topic) ? topic : topics[0]?.value || '';

  async function submit(event) {
    event.preventDefault();
    if (preview || submitting || !interest) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSubmitting(true);
    setResult(null);
    try {
      await inquiriesApi.create({
        name: fields.get('name').trim(),
        email: fields.get('email').trim(),
        phone: fields.get('phone').trim(),
        interest,
        message: fields.get('message').trim(),
      });
      form.reset();
      setTopic('');
      setResult({ message: [section?.successTitle, section?.successMessage].filter(Boolean).join('. ') || 'Your inquiry has been received.' });
    } catch (error) {
      setResult({ error: true, message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="eh-form-card" aria-labelledby="eh-inquiry-title">
      {copy.inquiryShowPortrait === 'true' && section?.image && <img className="eh-contact-portrait" src={section.image} alt="" loading="lazy" />}
      <div>
        {section?.eyebrow && <p className="eh-kicker eh-kicker--green">{section.eyebrow}</p>}
        <h2 id="eh-inquiry-title">{section?.title || 'Get in Touch'}</h2>
        <p>{section?.subtitle || 'Send a question directly to the practice team.'}</p>
      </div>
      <form onSubmit={submit} className="eh-form">
        <div className="eh-form-row">
          <label>{copy.inquiryNameLabel}<input name="name" autoComplete="name" placeholder={section?.namePlaceholder} minLength={2} maxLength={80} required /></label>
          <label>{copy.inquiryEmailLabel}<input type="email" name="email" autoComplete="email" placeholder={section?.emailPlaceholder} required /></label>
        </div>
        <div className="eh-form-row">
          <CustomDropdown label={copy.inquiryTopicLabel} placeholder={section?.interestPlaceholder} options={topics} value={interest} onChange={setTopic} required />
          <label>{copy.inquiryPhoneLabel}<input name="phone" type="tel" autoComplete="tel" placeholder={section?.phonePlaceholder} maxLength={25} /></label>
        </div>
        <label>{copy.inquiryMessageLabel}<textarea rows={4} name="message" placeholder={section?.messagePlaceholder} maxLength={1500} required /></label>
        <button type="submit" className="eh-pill eh-pill--green" disabled={submitting || !interest}>
          <Send size={16} aria-hidden="true" />{submitting ? 'Sending…' : section?.submitLabel || 'Send Inquiry'}
        </button>
        <RequestStatus result={result} />
      </form>
    </section>
  );
}

export function HomeContactForms({ content, programs, booking, selectService, copy, preview }) {
  const { header, hero, contactSection, formOptions } = content;
  return (
    <section className="eh-band eh-band--cool" id="contact">
      <div className="eh-container eh-contact-grid">
        <AppointmentForm booking={booking} selectService={selectService} programs={programs} formOptions={formOptions} copy={copy}
          title={contactSection?.bookingButtonLabel || hero?.primaryCta || 'Book a Consultation'} brand={header?.brandName} preview={preview} />
        <InquiryForm section={contactSection} formOptions={formOptions} copy={copy} preview={preview} />
      </div>
    </section>
  );
}

