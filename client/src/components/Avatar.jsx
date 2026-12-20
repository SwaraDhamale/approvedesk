import { getInitials } from '../utils/format.js';

export function Avatar({ name, variant = 'blue', size = 'md' }) {
  return (
    <span
      className={`avatar ${size === 'sm' ? 'avatar-sm' : ''} avatar-${variant}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
