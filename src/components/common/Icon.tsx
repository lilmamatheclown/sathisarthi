import React from 'react';

interface IconProps {
  name: string;
  filled?: boolean;
  className?: string;
  size?: number;
}

export const Icon: React.FC<IconProps> = ({
  name,
  filled = false,
  className = '',
}) => {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined ${filled ? 'material-symbols-filled' : ''} ${className}`}
    >
      {name}
    </span>
  );
};
