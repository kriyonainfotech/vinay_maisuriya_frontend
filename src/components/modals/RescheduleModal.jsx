import { useEffect, useMemo, useState } from 'react';
import { appointmentsApi } from '../../api/appointmentsApi';
import { useSiteContent } from '../../context/SiteContentContext';
import { useToast } from '../../context/ToastContext';
import { MEETING_MODE_OPTIONS, STATUS_OPTIONS, TIME_SLOTS } from '../../utils/constants';
import { formatDisplayDate } from '../../utils/dateUtils';
import { Button } from '../ui/Button';
import { CustomDatePicker } from '../ui/CustomDatePicker';
import { CustomDropdown } from '../ui/CustomDropdown';
import { CustomTimePicker } from '../ui/CustomTimePicker';
import { Modal } from '../ui/Modal';

export function RescheduleModal({ appointment, isOpen, onClose, onUpdated }) {
  const { showToast } = useToast();
  const { siteContent } = useSiteContent();

  const meetingModeOptions = useMemo(() => {
    const modes = siteContent?.formOptions?.meetingModes || [];
    return modes.length > 0
      ? modes.map((m) => ({ value: m, label: m }))
      : MEETING_MODE_OPTIONS;
  }, [siteContent]);

  const timeSlots = useMemo(() => {
    const slots = siteContent?.formOptions?.timeSlots || [];
    return slots.length > 0 ? slots : TIME_SLOTS;
  }, [siteContent]);

  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [meetingMode, setMeetingMode] = useState('');
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!appointment || !isOpen) return;
    setDate(appointment.date || '');
    setTimeSlot(appointment.timeSlot || '');
    setMeetingMode(appointment.meetingMode || 'Google Meet');
    setStatus(appointment.status || 'Pending');
    setNotes(appointment.notes || '');
  }, [appointment, isOpen]);

  useEffect(() => {
    if (!isOpen || !date || !appointment || appointment.groupSession) return;
    let active = true;
    appointmentsApi
      .getBookedSlots(date, appointment._id)
      .then((res) => {
        if (active) setBookedSlots(res.data || []);
      })
      .catch(() => {
        if (active) setBookedSlots([]);
      });
    return () => {
      active = false;
    };
  }, [isOpen, date, appointment]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!appointment) return;

    setSubmitting(true);
    try {
      await appointmentsApi.update(appointment._id, {
        date,
        timeSlot,
        meetingMode,
        status,
        notes,
      });
      showToast({
        title: 'Appointment Updated',
        message: `Updated to ${date} at ${timeSlot}.`,
        variant: 'success',
      });
      onUpdated?.();
      onClose();
    } catch (err) {
      showToast({
        title: 'Update Failed',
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
      onClose={onClose}
      title="Reschedule / Update Booking"
      subtitle={appointment ? `Client: ${appointment.clientName}` : ''}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="reschedule-form" variant="gold" loading={submitting}>
            Save Changes
          </Button>
        </>
      }
    >
      <form
        id="reschedule-form"
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {appointment?.groupSession ? <p><strong>Group session</strong> · {formatDisplayDate(date)} at {timeSlot} IST</p> : <div className="form-grid-2">
          <CustomDatePicker
            label="New Date"
            required
            disablePast={false}
            value={date}
            onChange={(val) => {
              setDate(val);
              if (val !== date) setTimeSlot('');
            }}
          />

          <CustomTimePicker
            label="New Time Slot"
            required
            slots={timeSlots}
            value={timeSlot}
            bookedSlots={bookedSlots}
            onChange={setTimeSlot}
          />
        </div>}

        <div className="form-grid-2">
          {!appointment?.groupSession && <CustomDropdown
            label="Meeting Mode"
            required
            options={meetingModeOptions}
            value={meetingMode}
            onChange={setMeetingMode}
          />}

          <CustomDropdown
            label="Status"
            required
            options={appointment?.groupSession && appointment.status === 'Cancelled'
              ? STATUS_OPTIONS.filter(({ value }) => value === 'Cancelled')
              : STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
          />
        </div>

        <div className="field-group">
          <label className="field-label">Notes</label>
          <textarea
            className="field-textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Update session notes..."
          />
        </div>
      </form>
    </Modal>
  );
}
