import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon';

export interface SathiSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  emoji?: string;
  icon?: string;
  iconClassName?: string;
  badge?: string;
}

interface SathiSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SathiSelectOption[];
  placeholder?: string;
  id?: string;
  ariaLabel?: string;
  disabled?: boolean;
  align?: 'left' | 'right';
  size?: 'sm' | 'md';
  variant?: 'surface' | 'lowest' | 'transparent';
  searchable?: boolean;
  leadingEmoji?: string;
  leadingIcon?: string;
  leadingIconClassName?: string;
  className?: string;
  buttonClassName?: string;
}

export const SathiSelect: React.FC<SathiSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  id,
  ariaLabel,
  disabled = false,
  align = 'left',
  size = 'md',
  variant = 'surface',
  searchable,
  leadingEmoji,
  leadingIcon,
  leadingIconClassName = 'text-primary-ink',
  className = '',
  buttonClassName = '',
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value]
  );

  const shouldShowSearch = searchable ?? options.length >= 8;

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(q)) ||
        (opt.badge && opt.badge.toLowerCase().includes(q))
    );
  }, [options, search]);

  useEffect(() => {
    if (!open) {
      setSearch('');
      setActiveIndex(-1);
      return;
    }

    const idx = filteredOptions.findIndex((o) => o.value === value);
    setActiveIndex(idx >= 0 ? idx : 0);

    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open, filteredOptions, value]);

  const variantClasses =
    variant === 'lowest'
      ? 'bg-surface-container-lowest border border-outline-variant/50 hover:border-primary/50'
      : variant === 'transparent'
        ? 'bg-transparent border border-transparent hover:bg-surface-container-low/50'
        : 'bg-surface-container-low border border-outline-variant/50 hover:border-primary/50 hover:bg-surface-container/70';

  const sizeClasses =
    size === 'sm' ? 'px-3 py-1.5 text-xs min-h-[36px]' : 'px-3.5 py-2.5 text-xs min-h-[40px]';

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0 ? -1 : (prev + 1) % filteredOptions.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0
          ? -1
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (e.key === 'Enter' && activeIndex >= 0 && filteredOptions[activeIndex]) {
      e.preventDefault();
      onChange(filteredOptions[activeIndex].value);
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${open ? 'z-40' : ''} ${className}`}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`w-full rounded-xl font-bold text-on-surface flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${sizeClasses} ${
          open ? 'ring-2 ring-primary/25 border-primary/70 shadow-xs' : ''
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate text-left">
          {selectedOption?.icon || leadingIcon ? (
            <Icon
              name={selectedOption?.icon || leadingIcon || 'sparkles'}
              className={`text-[15px] shrink-0 ${selectedOption?.iconClassName || leadingIconClassName}`}
            />
          ) : (selectedOption?.emoji || leadingEmoji) ? (
            <span aria-hidden="true" className="shrink-0 leading-none">
              {selectedOption?.emoji || leadingEmoji}
            </span>
          ) : null}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <Icon
          name="expand_more"
          className={`text-[18px] text-primary-ink shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          id={listId}
          role="listbox"
          className={`sathi-dropdown-pop absolute top-full mt-1.5 min-w-full w-max max-w-[min(92vw,340px)] bg-surface-container-lowest/98 dark:bg-[#1e1b19]/98 backdrop-blur-xl rounded-2xl border border-outline-variant/65 shadow-[0_16px_42px_-8px_rgba(27,28,26,0.22)] dark:shadow-[0_20px_48px_-8px_rgba(0,0,0,0.75)] p-1.5 z-50 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {shouldShowSearch && (
            <div className="px-1.5 pt-1 pb-1.5">
              <div className="relative flex items-center">
                <Icon
                  name="search"
                  className="absolute left-2.5 text-outline text-[15px] pointer-events-none"
                />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Quick filter..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-surface-container-low border border-outline-variant/45 text-xs font-semibold text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto sathi-scrollbar space-y-0.5 py-0.5">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-3 text-center text-xs text-on-surface-variant">
                No matching options
              </div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2.5 transition-all duration-150 ${
                      isSelected
                        ? 'bg-primary-fixed/60 dark:bg-primary-fixed/75 text-primary-ink font-extrabold'
                        : isActive
                          ? 'bg-surface-container-low text-on-surface translate-x-0.5'
                          : 'text-on-surface hover:bg-surface-container-low hover:translate-x-0.5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {opt.icon ? (
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-surface-container-lowest/85 dark:bg-surface-container-highest/90'
                              : 'bg-surface-container-low dark:bg-surface-container'
                          }`}
                        >
                          <Icon
                            name={opt.icon}
                            className={`text-[15px] ${opt.iconClassName || 'text-primary-ink'}`}
                          />
                        </span>
                      ) : opt.emoji ? (
                        <span aria-hidden="true" className="text-sm shrink-0 leading-none">
                          {opt.emoji}
                        </span>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-snug truncate">
                          {opt.label}
                        </div>
                        {opt.sublabel && (
                          <div className="text-[10px] text-on-surface-variant font-medium truncate">
                            {opt.sublabel}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {opt.badge && (
                        <span className="px-1.5 py-0.5 rounded-md bg-tertiary-fixed/70 text-on-tertiary-fixed text-[10px] font-bold">
                          {opt.badge}
                        </span>
                      )}
                      {isSelected && (
                        <Icon
                          name="check_circle"
                          filled
                          className="text-[16px] text-primary-ink"
                        />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
