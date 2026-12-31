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

/** Card with one number. */
export function Kpi({ Icon, label, value, note, color, onClick }) {
  return (
    <button className="card kpi" onClick={onClick}>
      <span className="kpi-label">
        {label}
        <Icon size={18} />
      </span>
      <strong style={{ color }}>{value}</strong>
      <small>{note}</small>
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
