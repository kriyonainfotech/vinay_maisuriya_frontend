import { useEffect, useState } from 'react';
import { appointmentsApi } from '../../api/appointmentsApi';
import { formatDisplayDate } from '../../utils/dateUtils';
import { getProgramKind } from '../../utils/programDetails';
import './BookingSessionSummary.css';

export function hasGroupSessions(program) {
  return Boolean(program?.groupSessions?.length && getProgramKind(program) === 'course');
}

export function useCourseSession(program, enabled = true) {
  const programId = hasGroupSessions(program) && enabled ? program.id : '';
  const [revisions, setRevisions] = useState(0);
  const [availability, setAvailability] = useState(null);

  useEffect(() => {
    if (!programId) return;
    let active = true;
    appointmentsApi.getCourseSession(programId).then(({ data }) => {
      if (active) setAvailability({ programId, revisions, session: data.session, full: data.full });
    }).catch(() => {
      if (active) setAvailability({ programId, revisions, error: true });
    });
    return () => { active = false; };
  }, [programId, revisions]);

  return {
    current: programId && availability?.programId === programId && availability.revisions === revisions ? availability : null,
    refresh: () => setRevisions((previous) => previous + 1),
  };
}

export function CourseSessionStatus({ availability, onRetry }) {
  if (availability?.error) {
    return <button type="button" className="eh-text-button" onClick={onRetry}>Retry loading group sessions</button>;
  }
  const session = availability?.session;
  return (
    <div role="status">
      {session ? (
        <>
          <p className="course-session-heading"><strong>Next group session</strong></p>
          <div className="course-session-details">
            <p>
              <time className="course-session-date" dateTime={session.date}>{formatDisplayDate(session.date)}</time>{' '}
              <span className="course-session-time">{session.timeSlot} IST</span>
            </p>
            <span className="course-session-seats">{session.remaining} {session.remaining === 1 ? 'seat' : 'seats'} available</span>
          </div>
        </>
      ) : <p>{!availability ? 'Checking group session availability…' :
        availability.full ? 'All upcoming group sessions are full.' : 'No upcoming group sessions are scheduled.'}</p>}
    </div>
  );
}

export function BookingSessionSummary({ availability, onRetry, price, preview = false }) {
  return (
    <div className="booking-session-summary">
      {preview ? <p>Group session dates appear on the published booking form.</p> :
        <CourseSessionStatus availability={availability} onRetry={onRetry} />}
      {price && (
        <dl className="booking-session-price">
          <dt>Price per person</dt>
          <dd>{price}</dd>
        </dl>
      )}
    </div>
  );
}
