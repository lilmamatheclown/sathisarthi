import React, { useState } from 'react';
import { Icon } from './Icon';

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  containerClassName?: string;
}

/**
 * Accessible password input with a crisp eye/eye-off visibility toggle,
 * keyboard support, and touch-friendly hit area for mobile and desktop.
 */
export const PasswordInput: React.FC<PasswordInputProps> = ({
  className = '',
  containerClassName = '',
  disabled = false,
  ...inputProps
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`relative w-full ${containerClassName}`}>
      <input
        {...inputProps}
        disabled={disabled}
        type={visible ? 'text' : 'password'}
        className={`${className} pr-10`.trim()}
      />
      <button
        type="button"
        disabled={disabled}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        title={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible((prev) => !prev)}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary-ink hover:bg-surface-container transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Icon
          name={visible ? 'visibility_off' : 'visibility'}
          size={17}
          className="pointer-events-none"
        />
      </button>
    </div>
  );
};
