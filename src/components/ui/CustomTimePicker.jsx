import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { TIME_SLOTS } from '../../utils/constants';
import './CustomTimePicker.css';

function parseTimeValue(timeStr) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeStr || '');
  if (!match) {
    return { hour: 10, minute: 0, period: 'AM' };
  }
  return {
    hour: Number(match[1]),
    minute: Number(match[2]),
    period: match[3].toUpperCase(),
  };
}

function formatTimeValue(hour, minute, period) {
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${hh}:${mm} ${period}`;
}

export function CustomTimePicker({
  label,
  required = false,
  value = '',
  onChange,
  placeholder = 'Select a time',
  bookedSlots = [],
  slots = TIME_SLOTS,
  allowCustomTime = true,
  exactMinutes = false,
  inline = false,
  error = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const hasSlots = slots.length > 0;
  const [mode, setMode] = useState(!hasSlots && allowCustomTime ? 'custom' : 'slots');
  const initialParsed = parseTimeValue(value);
  const [customHour, setCustomHour] = useState(initialParsed.hour);
  const [customMinute, setCustomMinute] = useState(String(initialParsed.minute).padStart(2, '0'));
  const [customPeriod, setCustomPeriod] = useState(initialParsed.period);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const triggerId = useId();
  const bookedSet = useMemo(() => new Set(bookedSlots), [bookedSlots]);

  const closePicker = () => setIsOpen(false);
  useClickOutside(containerRef, closePicker, isOpen && !inline);
  useEscapeKey(closePicker, isOpen && !inline);

  useEffect(() => {
    if (inline && isOpen) {
      panelRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [inline, isOpen, mode]);

  const closeAndFocus = () => {
    closePicker();
    triggerRef.current?.focus({ preventScroll: true });
  };

  const toggleOpen = () => {
    if (!isOpen && value) {
      const parsed = parseTimeValue(value);
      setCustomHour(parsed.hour);
      setCustomMinute(String(parsed.minute).padStart(2, '0'));
      setCustomPeriod(parsed.period);
    }
    setIsOpen((prev) => !prev);
  };

  const handleSelectSlot = (slot) => {
    if (bookedSet.has(slot)) return;
    onChange(slot);
    closeAndFocus();
  };

  const stepHour = (delta) => {
    setCustomHour((prev) => {
      const next = prev + delta;
      if (next > 12) return 1;
      if (next < 1) return 12;
      return next;
    });
  };

  const stepMinute = (delta) => {
    setCustomMinute((prev) => String((Number(prev) + delta + 60) % 60).padStart(2, '0'));
  };

  const applyCustomTime = () => {
    const formatted = formatTimeValue(customHour, Number(customMinute), customPeriod);
    if (bookedSet.has(formatted)) return;
    onChange(formatted);
    closeAndFocus();
  };

  const customPreview = formatTimeValue(customHour, Number(customMinute), customPeriod);
  const isCustomSlotBooked = bookedSet.has(customPreview);

  return (
    <div
      className={`custom-timepicker${isOpen ? ' is-open' : ''}${inline ? ' custom-timepicker--inline' : ''}`}
      ref={containerRef}
      onKeyDown={(event) => {
        if (inline && isOpen && event.key === 'Escape') {
          event.stopPropagation();
          closeAndFocus();
        }
      }}
    >
      <div className="field-group">
        {label && (
          <label className="field-label" htmlFor={triggerId}>
            {label}
            {required && <span className="field-required">*</span>}
          </label>
        )}

        <button
          id={triggerId}
          ref={triggerRef}
          type="button"
          className={`timepicker-trigger ${error ? 'has-error' : ''}`}
          onClick={toggleOpen}
          aria-expanded={isOpen}
          aria-haspopup={inline ? undefined : 'dialog'}
          aria-controls={isOpen ? triggerId + '-slots' : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? triggerId + '-error' : undefined}
        >
          <span className="timepicker-trigger-content">
            <Clock size={16} className="timepicker-icon" />
            <span className={`timepicker-value ${!value ? 'is-placeholder' : ''}`}>
              {value || placeholder}
            </span>
          </span>
          <span className="timepicker-trigger-actions">
            {bookedSlots.length > 0 && <span className="timepicker-meta-pill">
              {slots.filter((slot) => !bookedSet.has(slot)).length} open
            </span>}
            <ChevronDown className="picker-chevron" size={16} aria-hidden="true" />
          </span>
        </button>
        {error && <span id={triggerId + '-error'} className="field-error">{error}</span>}
      </div>

      {isOpen && (
        <div
          className="timepicker-popover"
          id={triggerId + '-slots'}
          ref={panelRef}
          role={inline ? 'group' : 'dialog'}
          aria-label="Choose time"
        >
          {allowCustomTime && hasSlots && (
            <div className="timepicker-tabs">
              <button
                type="button"
                className={`timepicker-tab ${mode === 'slots' ? 'is-active' : ''}`}
                onClick={() => setMode('slots')}
                aria-pressed={mode === 'slots'}
              >
                Quick Slots
              </button>
              <button
                type="button"
                className={`timepicker-tab ${mode === 'custom' ? 'is-active' : ''}`}
                onClick={() => setMode('custom')}
                aria-pressed={mode === 'custom'}
              >
                Custom Time
              </button>
            </div>
          )}

          {mode === 'slots' ? (
            <div className="timepicker-slots-grid">
              {slots.map((slot) => {
                const isBooked = bookedSet.has(slot);
                const isSelected = value === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isBooked}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectSlot(slot)}
                    className={[
                      'timepicker-slot-btn',
                      isSelected ? 'is-selected' : '',
                      isBooked ? 'is-booked' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <span className="slot-time">{slot}</span>
                    {isBooked && <span className="slot-booked-tag">Booked</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="timepicker-custom-panel">
              <div className="timepicker-dial-row">
                <div className="timepicker-dial-col">
                  <button
                    type="button"
                    className="dial-step-btn"
                    onClick={() => stepHour(1)}
                    aria-label="Increase hour"
                  >
                    <ChevronUp size={16} />
                  </button>
                  <div className="dial-value">{String(customHour).padStart(2, '0')}</div>
                  <button
                    type="button"
                    className="dial-step-btn"
                    onClick={() => stepHour(-1)}
                    aria-label="Decrease hour"
                  >
                    <ChevronDown size={16} />
                  </button>
                </div>

                <span className="dial-colon">:</span>

                <div className="timepicker-dial-col">
                  <button
                    type="button"
                    className="dial-step-btn"
                    onClick={() => stepMinute(exactMinutes ? 1 : 5)}
                    aria-label="Increase minute"
                  >
                    <ChevronUp size={16} />
                  </button>
                  {exactMinutes ? (
                    <input type="text" inputMode="numeric" maxLength={2} aria-label="Minutes" className="dial-value dial-value-input"
                      value={customMinute}
                      onFocus={(event) => event.currentTarget.select()}
                      onBlur={() => setCustomMinute((value) => value.padStart(2, '0'))}
                      onChange={(event) => {
                        const input = event.target.value;
                        if (/^\d{0,2}$/.test(input) && Number(input) <= 59) setCustomMinute(input);
                      }} />
                  ) : <div className="dial-value">{customMinute}</div>}
                  <button
                    type="button"
                    className="dial-step-btn"
                    onClick={() => stepMinute(exactMinutes ? -1 : -5)}
                    aria-label="Decrease minute"
                  >
                    <ChevronDown size={16} />
                  </button>
                </div>

                <div className="timepicker-period-col">
                  {['AM', 'PM'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`period-btn ${customPeriod === p ? 'is-active' : ''}`}
                      onClick={() => setCustomPeriod(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {isCustomSlotBooked && (
                <p className="timepicker-booked-warning">
                  {customPreview} is already booked on this date.
                </p>
              )}

              <button
                type="button"
                disabled={isCustomSlotBooked}
                className="timepicker-apply-btn"
                onClick={applyCustomTime}
              >
                Apply {customPreview}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
