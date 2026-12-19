import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import {
  MONTH_NAMES,
  WEEKDAY_SHORT,
  buildCalendarDays,
  formatDisplayDate,
  getTodayISO,
  parseISODate,
} from '../../utils/dateUtils';
import './CustomDatePicker.css';

export function CustomDatePicker({
  label,
  required = false,
  value = '',
  onChange,
  placeholder = 'Select a date',
  disablePast = true,
  clearable = false,
  inline = false,
  error = '',
}) {
  const todayISO = getTodayISO();
  const today = parseISODate(todayISO);
  const initialDate = parseISODate(value) || today;
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const triggerId = useId();

  const calendarCells = useMemo(
    () => buildCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const closePicker = () => setIsOpen(false);
  useClickOutside(containerRef, closePicker, isOpen);
  useEscapeKey(closePicker, isOpen && !inline);

  useEffect(() => {
    if (inline && isOpen) panelRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [inline, isOpen]);

  const closeAndFocus = () => {
    closePicker();
    triggerRef.current?.focus({ preventScroll: true });
  };

  const toggleOpen = () => {
    if (!isOpen) {
      const target = parseISODate(value) || today;
      setViewYear(target.getFullYear());
      setViewMonth(target.getMonth());
    }
    setIsOpen((prev) => !prev);
  };

  const goToPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (cell) => {
    if (disablePast && cell.iso < todayISO) return;
    onChange(cell.iso);
    closeAndFocus();
  };

  const handleToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    onChange(todayISO);
    closeAndFocus();
  };

  const handleClear = (event) => {
    event.stopPropagation();
    onChange('');
    closeAndFocus();
  };

  return (
    <div
      className={`custom-datepicker${isOpen ? ' is-open' : ''}${inline ? ' custom-datepicker--inline' : ''}`}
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
          className={`datepicker-trigger ${error ? 'has-error' : ''}`}
          onClick={toggleOpen}
          aria-expanded={isOpen}
          aria-haspopup={inline ? undefined : 'dialog'}
          aria-controls={isOpen ? triggerId + '-calendar' : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? triggerId + '-error' : undefined}
        >
          <span className="datepicker-trigger-content">
            <CalendarIcon size={16} className="datepicker-icon" />
            <span className={`datepicker-value ${!value ? 'is-placeholder' : ''}`}>
              {value ? formatDisplayDate(value) : placeholder}
            </span>
          </span>

          {clearable && value ? (
            <span
              role="button"
              tabIndex={-1}
              className="datepicker-clear-btn"
              onClick={handleClear}
              aria-label="Clear date"
            >
              <X size={14} />
            </span>
          ) : <ChevronDown className="picker-chevron" size={16} aria-hidden="true" />}
        </button>
        {error && <span id={triggerId + '-error'} className="field-error">{error}</span>}
      </div>

      {isOpen && (
        <div className="datepicker-popover" id={triggerId + '-calendar'} ref={panelRef}
          role={inline ? 'group' : 'dialog'} aria-label="Choose date">
          <div className="datepicker-header">
            <button
              type="button"
              className="datepicker-nav-btn"
              onClick={goToPrevMonth}
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="datepicker-month-title">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </div>

            <button
              type="button"
              className="datepicker-nav-btn"
              onClick={goToNextMonth}
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="datepicker-weekdays" aria-hidden="true">
            {WEEKDAY_SHORT.map((day) => (
              <span key={day} className="datepicker-weekday">
                {day}
              </span>
            ))}
          </div>

          <div className="datepicker-grid">
            {calendarCells.map((cell) => {
              const isSelected = cell.iso === value;
              const isToday = cell.iso === todayISO;
              const isDisabled = disablePast && cell.iso < todayISO;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isDisabled}
                  aria-label={formatDisplayDate(cell.iso)}
                  aria-pressed={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  onClick={() => handleSelectDay(cell)}
                  className={[
                    'datepicker-day',
                    !cell.inCurrentMonth ? 'is-outside' : '',
                    isToday ? 'is-today' : '',
                    isSelected ? 'is-selected' : '',
                    isDisabled ? 'is-disabled' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="datepicker-footer">
            <button type="button" className="datepicker-footer-btn" onClick={handleToday}>
              Today
            </button>
            {value && (
              <button
                type="button"
                className="datepicker-footer-btn is-muted"
                onClick={handleClear}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
