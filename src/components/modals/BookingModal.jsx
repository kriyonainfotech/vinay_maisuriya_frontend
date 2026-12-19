import { useEffect, useMemo, useState } from 'react';
import { Briefcase, Clock, Video } from 'lucide-react';
import { appointmentsApi } from '../../api/appointmentsApi';
import { useSiteContent } from '../../context/SiteContentContext';
import { useToast } from '../../context/ToastContext';
import {
  DURATION_OPTIONS,
  MEETING_MODE_OPTIONS,
  TIME_SLOTS,
} from '../../utils/constants';
import { getTodayISO } from '../../utils/dateUtils';
import { getSiteCopy } from '../../utils/siteSettings';
import { getProgramKind, getProgramPriceLabel } from '../../utils/programDetails';
import { Button } from '../ui/Button';
import { CustomDatePicker } from '../ui/CustomDatePicker';
import { CustomDropdown } from '../ui/CustomDropdown';
import { CustomTimePicker } from '../ui/CustomTimePicker';
import { Modal } from '../ui/Modal';
import { BookingSessionSummary, hasGroupSessions, useCourseSession } from '../ui/CourseSessionStatus';

export function BookingModal({ isOpen, onClose, initialService = '', onBooked }) {
  const { showToast } = useToast();
  const { siteContent } = useSiteContent();
  const copy = getSiteCopy(siteContent?.siteSettings);

  const serviceOptions = useMemo(() => {
    const programs = siteContent?.programs || [];
    return programs.filter((program) => program.title?.trim()).map((p) => ({
      value: p.title,
      label: p.title,
      description: `${p.duration || ''} • ${p.format || ''}`.replace(/^ • | • $/g, ''),
    }));
  }, [siteContent]);

  const meetingModeOptions = useMemo(() => {
    const modes = siteContent?.formOptions?.meetingModes;
    return modes
      ? modes.map((m) => ({ value: m, label: m }))
      : MEETING_MODE_OPTIONS;
  }, [siteContent]);

  const durationOptions = useMemo(() => {
    const durations = siteContent?.formOptions?.durations;
    return durations
      ? durations.map((d) => ({ value: d, label: d }))
      : DURATION_OPTIONS;
  }, [siteContent]);

  const timeSlots = useMemo(() => {
    return siteContent?.formOptions?.timeSlots ?? TIME_SLOTS;
  }, [siteContent]);

  const [form, setForm] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    serviceType: '',
    meetingMode: '',
    duration: '',
    date: getTodayISO(),
    timeSlot: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [bookedSlots, setBookedSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const program = siteContent?.programs?.find(({ title }) => title === form.serviceType);
  const grouped = hasGroupSessions(program);
  const price = program && getProgramKind(program) === 'course' ? getProgramPriceLabel(program) : '';
  const { current: availability, refresh: refreshSessions } = useCourseSession(program, isOpen);
  const session = availability?.session;

  useEffect(() => {
    if (!isOpen) return;
    const matched = serviceOptions.find(
      (opt) => opt.value.toLowerCase() === (initialService || '').toLowerCase()
    );
    setForm({
      clientName: '',
      clientEmail: '',
      clientPhone: '',
      serviceType: matched ? matched.value : serviceOptions[0]?.value || '',
      meetingMode: meetingModeOptions[0]?.value || '',
      duration: durationOptions[1]?.value || durationOptions[0]?.value || '',
      date: getTodayISO(),
      timeSlot: '',
      notes: '',
    });
    setErrors({});
  }, [isOpen, initialService, serviceOptions, meetingModeOptions, durationOptions]);

  useEffect(() => {
    if (!isOpen || !form.date || grouped) return;
    let active = true;
    appointmentsApi
      .getBookedSlots(form.date)
      .then((res) => {
        if (active) setBookedSlots(res.data || []);
      })
      .catch(() => {
        if (active) setBookedSlots([]);
      });
    return () => {
      active = false;
    };
  }, [isOpen, form.date, grouped]);

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'date' && prev.date !== value) {
        next.timeSlot = '';
      }
      return next;
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.clientName.trim() || form.clientName.trim().length < 2) {
      nextErrors.clientName = 'Please enter your full name.';
    }
    if (!/^\S+@\S+\.\S+$/.test(form.clientEmail.trim())) {
      nextErrors.clientEmail = 'Please enter a valid email address.';
    }
    if (!form.serviceType) nextErrors.serviceType = 'Select a program or service.';
    if (!grouped && !form.meetingMode) nextErrors.meetingMode = 'Select a meeting mode.';
    if (!grouped && !form.date) nextErrors.date = 'Choose a preferred date.';
    if (!grouped && !form.timeSlot) nextErrors.timeSlot = 'Choose an available time slot.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || (grouped && !session) || !validate()) return;

    setSubmitting(true);
    try {
      const selected = session ? { date: session.date, timeSlot: session.timeSlot, groupSessionId: session.id } : {};
      const booking = { ...form, ...selected, programId: program?.id };
      await appointmentsApi.create(booking);
      showToast({
        title: copy.bookingSuccessTitle,
        message: copy.bookingSuccessMessage.replaceAll('{date}', () => booking.date).replaceAll('{time}', () => booking.timeSlot),
        variant: 'success',
      });
      onBooked?.();
      onClose();
    } catch (err) {
      if (grouped && err.status === 409) refreshSessions();
      showToast({
        title: copy.bookingErrorTitle,
        message: err.message,
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => { if (!submitting) onClose(); }}
      title={grouped ? 'Book a Group Session' : siteContent?.header?.ctaLabel || 'Book a Session'}
      subtitle={grouped ? program.title : copy.bookingSubtitle.replaceAll('{brand}', () => siteContent?.header?.brandName || 'Vinay Maisuriya')}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            {copy.bookingCancelLabel}
          </Button>
          <Button type="submit" form="booking-form" variant="gold" loading={submitting} disabled={!serviceOptions.length || (grouped && !session)}>
            {copy.bookingSubmitLabel}
          </Button>
        </>
      }
    >
      {!serviceOptions.length && <p role="status">{copy.bookingNoPrograms}</p>}
      <form
        id="booking-form"
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">
              {copy.bookingNameLabel} <span className="field-required">*</span>
            </label>
            <input
              type="text"
              className={`field-input ${errors.clientName ? 'has-error' : ''}`}
              placeholder={copy.bookingNamePlaceholder}
              value={form.clientName}
              onChange={(e) => updateField('clientName', e.target.value)}
            />
            {errors.clientName && <span className="field-error">{errors.clientName}</span>}
          </div>

          <div className="field-group">
            <label className="field-label">
              {copy.bookingEmailLabel} <span className="field-required">*</span>
            </label>
            <input
              type="email"
              className={`field-input ${errors.clientEmail ? 'has-error' : ''}`}
              placeholder={copy.bookingEmailPlaceholder}
              value={form.clientEmail}
              onChange={(e) => updateField('clientEmail', e.target.value)}
            />
            {errors.clientEmail && <span className="field-error">{errors.clientEmail}</span>}
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label">{copy.bookingPhoneLabel}</label>
            <input
              type="tel"
              className="field-input"
              placeholder={copy.bookingPhonePlaceholder}
              value={form.clientPhone}
              onChange={(e) => updateField('clientPhone', e.target.value)}
            />
          </div>

          <CustomDropdown
            label={copy.bookingProgramLabel}
            required
            searchable
            icon={Briefcase}
            options={serviceOptions}
            value={form.serviceType}
            onChange={(val) => updateField('serviceType', val)}
            error={errors.serviceType}
          />
        </div>

        {!grouped && <div className="form-grid-2">
          <CustomDropdown
            label={copy.bookingMeetingLabel}
            required
            icon={Video}
            options={meetingModeOptions}
            value={form.meetingMode}
            onChange={(val) => updateField('meetingMode', val)}
            error={errors.meetingMode}
          />

          <CustomDropdown
            label={copy.bookingDurationLabel}
            required
            icon={Clock}
            options={durationOptions}
            value={form.duration}
            onChange={(val) => updateField('duration', val)}
          />
        </div>}

        {grouped ? (
          <BookingSessionSummary availability={availability} onRetry={refreshSessions} price={price} />
        ) : (
          <>
            {price && <p><strong>Course price:</strong> {price}</p>}
            <div className="form-grid-2">
              <CustomDatePicker
                label={copy.bookingDateLabel}
                required
                disablePast
                value={form.date}
                onChange={(val) => updateField('date', val)}
                error={errors.date}
              />

              <CustomTimePicker
                label={copy.bookingTimeLabel}
                inline
                required
                slots={timeSlots}
                value={form.timeSlot}
                bookedSlots={bookedSlots}
                onChange={(val) => updateField('timeSlot', val)}
                error={errors.timeSlot}
              />
            </div>
          </>
        )}

        <div className="field-group">
          <label className="field-label">{copy.bookingNotesLabel}</label>
          <textarea
            className="field-textarea"
            placeholder={copy.bookingNotesPlaceholder}
            value={form.notes}
            onChange={(e) => updateField('notes', e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}
