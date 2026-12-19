import { useCallback, useEffect, useRef, useState } from 'react';
import { Calendar, Circle, Edit3, Inbox, Mail, MessageSquare, Phone, RefreshCw, Search, Trash2, Video } from 'lucide-react';
import { appointmentsApi } from '../../api/appointmentsApi';
import { inquiriesApi } from '../../api/inquiriesApi';
import { useToast } from '../../context/ToastContext';
import { STATUS_OPTIONS } from '../../utils/constants';
import { formatDisplayDate, parseISODate } from '../../utils/dateUtils';
import { RescheduleModal } from '../modals/RescheduleModal';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { CustomDatePicker } from '../ui/CustomDatePicker';
import { CustomDropdown } from '../ui/CustomDropdown';
import { Modal } from '../ui/Modal';

const DEFAULT_SUBMISSION_FILTERS = { status: 'All', date: '', search: '' };
const ALL_STATUSES = { value: 'All', label: 'All Statuses' };
const FILTER_STATUS_OPTIONS = [ALL_STATUSES, ...STATUS_OPTIONS];
const INQUIRY_STATUS_OPTIONS = [
  { value: 'New', label: 'New' },
  { value: 'Reviewed', label: 'Reviewed' },
  { value: 'Archived', label: 'Archived' },
];

function SubmissionsHeader({ id, title, summary, loading, disabled, onRefresh, icon: Icon }) {
  return (
    <header className="submissions-panel-header">
      <div className="submissions-heading">
        {Icon && <span className="submissions-heading-icon"><Icon size={22} aria-hidden="true" /></span>}
        <div>
          <h3 id={id}>{title}</h3>
          <p aria-live="polite">{loading ? 'Refreshing records' : summary}</p>
        </div>
      </div>
      <Button variant="secondary" size="sm" onClick={onRefresh} loading={loading} disabled={disabled}>
        <RefreshCw size={14} aria-hidden="true" /> Refresh
      </Button>
    </header>
  );
}

function SubmissionsFilters({ filters, onChange, statusOptions, searchLabel, searchPlaceholder, dateLabel }) {
  return (
    <div className={dateLabel ? 'submissions-filter-bar' : 'submissions-filter-bar submissions-filter-bar--two'}>
      <label className="field-group">
        <span className="field-label">{searchLabel}</span>
        <span className="admin-input-icon-wrap">
          <Search size={15} className="admin-input-icon" aria-hidden="true" />
          <input
            type="search"
            className="field-input admin-input-with-icon"
            placeholder={searchPlaceholder}
            value={filters.search}
            onChange={(event) => {
              const search = event.target.value;
              onChange((current) => ({ ...current, search }));
            }}
          />
        </span>
      </label>
      <CustomDropdown
        label="Status"
        options={statusOptions}
        value={filters.status}
        onChange={(status) => onChange((current) => ({ ...current, status: status || 'All' }))}
      />
      {dateLabel && (
        <CustomDatePicker
          label={dateLabel}
          disablePast={false}
          clearable
          value={filters.date}
          onChange={(date) => onChange((current) => ({ ...current, date }))}
          placeholder="Any date"
        />
      )}
    </div>
  );
}

const dayFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });

function timeInMinutes(time) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time || '');
  if (!match) return Number.MAX_SAFE_INTEGER;
  return (Number(match[1]) % 12 + (match[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(match[2]);
}

function groupBookings(appointments) {
  const days = new Map();
  const sorted = [...appointments].sort((a, b) =>
    (a.date || '').localeCompare(b.date || '') || timeInMinutes(a.timeSlot) - timeInMinutes(b.timeSlot)
  );
  for (const booking of sorted) {
    if (!days.has(booking.date)) days.set(booking.date, []);
    days.get(booking.date).push(booking);
  }
  return [...days];
}

function SubmissionClient({ name, email, phone }) {
  return (
    <div className="submissions-client">
      <h4>{name}</h4>
      <a href={'mailto:' + email}><Mail size={13} aria-hidden="true" /> {email}</a>
      {phone && <a href={'tel:' + phone}><Phone size={13} aria-hidden="true" /> {phone}</a>}
    </div>
  );
}

function BookingRecord({ booking, onManage, onDelete }) {
  const payment = booking.payment;
  const paid = Boolean(payment?.paymentId);
  return (
    <li className="booking-record">
      <div className="booking-record-grid">
        <div className="booking-record-time">
          <strong>{booking.timeSlot}</strong>
          {booking.duration && <span>{booking.duration}</span>}
        </div>
        <SubmissionClient name={booking.clientName} email={booking.clientEmail} phone={booking.clientPhone} />
        <div className="booking-record-service">
          <strong>{booking.serviceType}</strong>
          <span>{booking.groupSession ? 'Group session' : 'Individual appointment'}</span>
          {booking.meetingMode && <span><Video size={14} aria-hidden="true" /> {booking.meetingMode}</span>}
        </div>
        <dl className="booking-record-status">
          <div><dt>Booking</dt><dd><Badge status={booking.status} /></dd></div>
          <div>
            <dt>Payment</dt>
            <dd>
              {paid ? <Badge status="Paid" /> : payment ? <Badge status="Pending" /> : <span>Unrecorded</span>}
              {paid && payment.currency === 'INR' && Number.isFinite(payment.amount) && <span>{rupees.format(payment.amount / 100)}</span>}
            </dd>
          </div>
        </dl>
        <div className="booking-record-actions">
          <Button variant="secondary" size="sm" onClick={() => onManage(booking)} aria-label={`Manage booking for ${booking.clientName}`}>
            <Edit3 size={14} aria-hidden="true" /> Manage
          </Button>
          <Button variant="ghost" size="sm" aria-label={`Delete booking for ${booking.clientName}`} onClick={() => onDelete(booking)}>
            <Trash2 size={15} aria-hidden="true" />
          </Button>
        </div>
      </div>
      {booking.notes && <p className="submissions-notes"><strong>Notes</strong> {booking.notes}</p>}
    </li>
  );
}

function InquiryCard({ inquiry, disabled, onStatusChange, onDelete, onViewMessage }) {
  const dateLabel = formatDisplayDate(inquiry.preferredDate);
  const hasSchedule = Boolean(dateLabel || inquiry.preferredTime);
  const status = inquiry.status || 'New';

  return (
    <li className="inquiry-card">
      <div className="inquiry-card-header">
        <SubmissionClient name={inquiry.name} email={inquiry.email} phone={inquiry.phone} />
        <div className="inquiry-card-actions">
          <div className="inquiry-card-status" data-status={status}>
            <CustomDropdown
              label={`Status for ${inquiry.name}`}
              options={INQUIRY_STATUS_OPTIONS}
              value={status}
              icon={Circle}
              disabled={disabled}
              onChange={(nextStatus) => {
                if (nextStatus !== status) onStatusChange(inquiry._id, nextStatus);
              }}
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled}
            aria-label={`Delete inquiry from ${inquiry.name}`}
            onClick={() => onDelete(inquiry)}
          >
            <Trash2 size={16} aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="inquiry-card-body">
        <dl className={hasSchedule ? 'inquiry-card-details' : 'inquiry-card-details inquiry-card-details--single'}>
          <div>
            <dt>Interested in</dt>
            <dd>{inquiry.interest}</dd>
          </div>
          {hasSchedule && (
            <div>
              <dt>Preferred date &amp; time</dt>
              <dd className="inquiry-card-schedule">
                <Calendar size={15} aria-hidden="true" />
                <span>
                  {dateLabel && <time dateTime={inquiry.preferredDate}>{dateLabel}</time>}
                  <span>{inquiry.preferredTime || 'Any time'}</span>
                </span>
              </dd>
            </div>
          )}
        </dl>
        {inquiry.message?.trim() ? (
          <Button
            variant="secondary"
            size="sm"
            aria-haspopup="dialog"
            onClick={(event) => onViewMessage(inquiry, event.currentTarget)}
          >
            <MessageSquare size={15} aria-hidden="true" /> View Message
          </Button>
        ) : <span className="inquiry-card-no-message">No message provided</span>}
      </div>
    </li>
  );
}

export function AdminBookingsTab() {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_SUBMISSION_FILTERS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const bookingRequest = useRef(0);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadBookings = useCallback(async () => {
    const request = ++bookingRequest.current;
    setLoading(true);
    setLoadError(false);
    try {
      const res = await appointmentsApi.list(filters);
      if (request === bookingRequest.current) setAppointments(res.data || []);
    } catch (err) {
      if (request === bookingRequest.current) {
        setLoadError(true);
        showToast({ title: 'Load Error', message: err.message, variant: 'error' });
      }
    } finally {
      if (request === bookingRequest.current) setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    loadBookings();
    return () => { bookingRequest.current++; };
  }, [loadBookings]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await appointmentsApi.remove(deleteTarget._id);
      showToast({ title: 'Booking Removed', message: 'Deleted from MongoDB.', variant: 'info' });
      setDeleteTarget(null);
      loadBookings();
    } catch (err) {
      showToast({ title: 'Delete Failed', message: err.message, variant: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-panels-stack">
      <section className="admin-card submissions-panel bookings-panel" aria-labelledby="booking-list-title">
        <SubmissionsHeader
          id="booking-list-title"
          title="Booking schedule"
          icon={Calendar}
          summary={loadError ? 'Appointments unavailable' : appointments.length + (appointments.length === 1 ? ' appointment' : ' appointments')}
          loading={loading}
          onRefresh={loadBookings}
        />
        <SubmissionsFilters
          filters={filters}
          onChange={setFilters}
          statusOptions={FILTER_STATUS_OPTIONS}
          searchLabel="Find an appointment"
          searchPlaceholder="Name, email or notes"
          dateLabel="Appointment date"
        />

        <div aria-busy={loading}>
          {loadError || appointments.length === 0 ? (
            <div className="submissions-empty">
              <Calendar size={24} aria-hidden="true" />
              <h4>{loading ? 'Loading consultations' : loadError ? 'Could not load bookings' : 'No bookings found'}</h4>
              {!loading && !loadError && (
                filters.search || filters.date || filters.status !== 'All' ? (
                  <Button variant="secondary" size="sm" onClick={() => setFilters(DEFAULT_SUBMISSION_FILTERS)}>
                    Clear filters
                  </Button>
                ) : <p>New consultation requests will appear here.</p>
              )}
            </div>
          ) : (
            <div className="booking-agenda">
              {groupBookings(appointments).map(([date, bookings]) => {
                const day = parseISODate(date);
                return (
                  <section className="booking-day" key={date || 'undated'} aria-labelledby={`booking-day-${date || 'undated'}`}>
                    <header className="booking-day-heading">
                      <h4 id={`booking-day-${date || 'undated'}`}>
                        {day ? <time dateTime={date}>{dayFormat.format(day)}</time> : 'Date unavailable'}
                      </h4>
                      <span>{bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}</span>
                    </header>
                    <ul className="booking-day-list">
                      {bookings.map((booking) => <BookingRecord key={booking._id} booking={booking} onManage={setRescheduleTarget} onDelete={setDeleteTarget} />)}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <RescheduleModal
        appointment={rescheduleTarget}
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        onUpdated={loadBookings}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Consultation"
        message={
          deleteTarget
            ? `Remove ${deleteTarget.clientName}'s booking on ${formatDisplayDate(deleteTarget.date)}?`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}

export function AdminInquiriesTab() {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_SUBMISSION_FILTERS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [statusUpdates, setStatusUpdates] = useState([]);
  const [messageInquiry, setMessageInquiry] = useState(null);
  const messageTrigger = useRef(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const hasPreferredDates = inquiries.some((inquiry) => Boolean(inquiry.preferredDate));
  const search = filters.search.trim().toLowerCase();
  const filtered = Boolean(search || filters.date || filters.status !== 'All');
  const visibleInquiries = inquiries.filter((inquiry) =>
    (filters.status === 'All' || filters.status === (inquiry.status || 'New')) &&
    (!filters.date || filters.date === inquiry.preferredDate) &&
    (!search || [inquiry.name, inquiry.email, inquiry.phone, inquiry.interest, inquiry.message].some((value) =>
      value?.toLowerCase().includes(search)
    ))
  );
  const inquiryCount = visibleInquiries.length;
  const inquirySummary = filtered
    ? `${inquiryCount} of ${inquiries.length} inquiries`
    : `${inquiryCount} ${inquiryCount === 1 ? 'inquiry' : 'inquiries'}`;

  const openMessage = (inquiry, trigger) => {
    messageTrigger.current = trigger;
    setMessageInquiry(inquiry);
  };

  const closeMessage = () => {
    setMessageInquiry(null);
    messageTrigger.current?.focus();
    messageTrigger.current = null;
  };

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await inquiriesApi.list();
      setInquiries(res.data || []);
    } catch (err) {
      setLoadError(true);
      showToast({ title: 'Load Error', message: err.message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const handleStatusChange = async (id, status) => {
    setStatusUpdates((current) => [...current, id]);
    try {
      await inquiriesApi.updateStatus(id, status);
      setInquiries((prev) => prev.map((inq) => (inq._id === id ? { ...inq, status } : inq)));
      showToast({ title: 'Status Updated', message: 'Marked as ' + status + '.', variant: 'success' });
    } catch (err) {
      showToast({ title: 'Update Failed', message: err.message, variant: 'error' });
    } finally {
      setStatusUpdates((current) => current.filter((item) => item !== id));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await inquiriesApi.remove(deleteTarget._id);
      showToast({ title: 'Inquiry Deleted', variant: 'info' });
      setInquiries((current) => current.filter((inquiry) => inquiry._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      showToast({ title: 'Delete Failed', message: err.message, variant: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-panels-stack">
      <section className="admin-card submissions-panel inquiries-panel" aria-labelledby="inquiry-list-title">
        <SubmissionsHeader
          id="inquiry-list-title"
          title="Contact Inquiries"
          icon={Inbox}
          summary={loadError ? 'Inquiries unavailable' : inquirySummary}
          loading={loading}
          disabled={Boolean(statusUpdates.length) || deleting}
          onRefresh={loadInquiries}
        />
        <SubmissionsFilters
          filters={filters}
          onChange={setFilters}
          statusOptions={[ALL_STATUSES, ...INQUIRY_STATUS_OPTIONS]}
          searchLabel="Find an inquiry"
          searchPlaceholder="Name, email, phone or message"
          dateLabel={hasPreferredDates ? 'Preferred date' : ''}
        />

        <div aria-busy={loading}>
          {loadError || visibleInquiries.length === 0 ? (
            <div className="submissions-empty">
              <Mail size={24} aria-hidden="true" />
              <h4>{loading ? 'Loading inquiries' : loadError ? 'Could not load inquiries' : 'No inquiries found'}</h4>
              {!loading && !loadError && (
                filtered ? (
                  <Button variant="secondary" size="sm" onClick={() => setFilters(DEFAULT_SUBMISSION_FILTERS)}>
                    Clear filters
                  </Button>
                ) : <p>New messages from the contact form will appear here.</p>
              )}
            </div>
          ) : (
            <ul className="inquiries-list">
              {visibleInquiries.map((inquiry) => (
                <InquiryCard
                  key={inquiry._id}
                  inquiry={inquiry}
                  disabled={loading || statusUpdates.includes(inquiry._id) || deleting}
                  onStatusChange={handleStatusChange}
                  onDelete={setDeleteTarget}
                  onViewMessage={openMessage}
                />
              ))}
            </ul>
          )}
        </div>
      </section>

      <Modal
        isOpen={Boolean(messageInquiry)}
        onClose={closeMessage}
        title="Inquiry Message"
        subtitle={messageInquiry?.name}
        footer={<Button variant="secondary" onClick={closeMessage} autoFocus>Close</Button>}
      >
        <p className="inquiry-message-text">{messageInquiry?.message}</p>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Inquiry"
        message={deleteTarget ? 'Delete inquiry from ' + deleteTarget.name + '?' : ''}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
