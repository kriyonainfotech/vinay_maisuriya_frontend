import { useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import './CustomDropdown.css';

export function CustomDropdown({
  label,
  required = false,
  options = [],
  value = '',
  onChange,
  placeholder = 'Select an option',
  searchable = false,
  clearable = false,
  disabled = false,
  error = '',
  icon: LeadingIcon = null,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const triggerId = useId();
  const searchInputRef = useRef(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    if (!searchable || !searchQuery.trim()) return options;
    const term = searchQuery.trim().toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(term) ||
        (opt.description && opt.description.toLowerCase().includes(term))
    );
  }, [options, searchable, searchQuery]);

  const closeMenu = () => {
    setIsOpen(false);
    setSearchQuery('');
    setHighlightedIndex(-1);
  };

  useClickOutside(containerRef, closeMenu, isOpen);
  useEscapeKey(closeMenu, isOpen);

  const toggleOpen = () => {
    if (disabled) return;
    if (isOpen) {
      closeMenu();
    } else {
      setIsOpen(true);
      const currentIdx = options.findIndex((opt) => opt.value === value);
      setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
      if (searchable) {
        setTimeout(() => searchInputRef.current?.focus(), 20);
      }
    }
  };

  const handleSelect = (option) => {
    if (option.disabled) return;
    onChange(option.value);
    closeMenu();
  };

  const handleClear = (event) => {
    event.stopPropagation();
    onChange('');
    closeMenu();
  };

  const handleKeyDown = (event) => {
    if (disabled) return;

    if (!isOpen && (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown')) {
      event.preventDefault();
      toggleOpen();
      return;
    }

    if (!isOpen) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length ? (prev + 1) % filteredOptions.length : -1
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : -1
      );
    } else if (event.key === 'Enter' && highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
      event.preventDefault();
      handleSelect(filteredOptions[highlightedIndex]);
    }
  };

  return (
    <div className="field-group" ref={containerRef}>
      {label && (
        <label className="field-label" htmlFor={triggerId}>
          {label}
          {required && <span className="field-required">*</span>}
        </label>
      )}

      <div className={`custom-dropdown ${isOpen ? 'is-open' : ''}`}>
        <button
          type="button"
          id={triggerId}
          className={`dropdown-trigger ${error ? 'has-error' : ''} ${disabled ? 'is-disabled' : ''}`}
          onClick={toggleOpen}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          disabled={disabled}
        >
          <span className="dropdown-trigger-content">
            {LeadingIcon && <LeadingIcon size={16} className="dropdown-leading-icon" />}
            <span className={`dropdown-value ${!selectedOption ? 'is-placeholder' : ''}`}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </span>

          <span className="dropdown-actions">
            {clearable && value && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                className="dropdown-clear-btn"
                onClick={handleClear}
                aria-label="Clear selection"
              >
                <X size={14} />
              </span>
            )}
            <ChevronDown size={16} className="picker-chevron" aria-hidden="true" />
          </span>
        </button>

        {isOpen && (
          <div className="dropdown-popover" role="listbox">
            {searchable && (
              <div className="dropdown-search-wrap">
                <Search size={14} className="dropdown-search-icon" />
                <input
                  ref={searchInputRef}
                  type="text"
                  className="dropdown-search-input"
                  placeholder="Search options..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setHighlightedIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                />
              </div>
            )}

            <ul className="dropdown-list">
              {filteredOptions.length === 0 ? (
                <li className="dropdown-empty">No matching options found</li>
              ) : (
                filteredOptions.map((option, idx) => {
                  const isSelected = option.value === value;
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <li key={option.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={option.disabled}
                        className={`dropdown-option ${isSelected ? 'is-selected' : ''} ${
                          isHighlighted ? 'is-highlighted' : ''
                        }`}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => handleSelect(option)}
                      >
                        <span className="dropdown-option-text">
                          <span className="dropdown-option-label">{option.label}</span>
                          {option.description && (
                            <span className="dropdown-option-desc">{option.description}</span>
                          )}
                        </span>
                        {isSelected && <Check size={15} className="dropdown-check" />}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>

      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
