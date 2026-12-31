import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { COLORS } from '../lib/data';

export function Card({ title, onOpen, openLabel = 'View all', className = '', children }) {
  return (
    <section className={`card ${className}`}>
      {title && (
        <header>
          <h2>{title}</h2>
          {onOpen && (
            <button className="link" onClick={onOpen} aria-label={`${openLabel}: ${title}`}>
              {openLabel} <ArrowUpRightIcon size={13} weight="bold" />
            </button>
          )}
        </header>
      )}
      {children}
    </section>
  );
}

/** Card with one big number. `pressed` is for cards that work as a filter. */
export function Kpi({ Icon, label, value, note, color, pressed, onClick }) {
  return (
    <button className="card kpi" aria-pressed={pressed} onClick={onClick}>
      <span className="chip-icon">
        <Icon size={24} weight="duotone" />
      </span>
      <span>
        <small>{label}</small>
        <strong className={typeof value === 'string' ? 'text' : ''} style={{ color }}>
          {value}
        </strong>
        <small>{note}</small>
      </span>
    </button>
  );
}

export function Level({ level }) {
  return (
    <span className="level" style={{ '--c': COLORS[level] }}>
      {level}
    </span>
  );
}

export const Empty = ({ children }) => <p className="empty">{children}</p>;
