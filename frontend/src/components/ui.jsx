import { Camera, CircleHelp, Laptop, Printer, Router, Server, Smartphone, Tv } from 'lucide-react';
import SpotlightCard from './reactbits/SpotlightCard';
import DecryptedText from './reactbits/DecryptedText';

export const LEVELS = ['critical', 'high', 'medium', 'low', 'info'];
export const LEVEL_COLOR = {
  critical: '#ff5c6c',
  high: '#ff9f43',
  medium: '#f5d142',
  low: '#3ddc97',
  info: '#6f7e95',
};

export const DEVICE_ICON = {
  router: Router,
  camera: Camera,
  phone: Smartphone,
  laptop: Laptop,
  printer: Printer,
  tv: Tv,
  server: Server,
  unknown: CircleHelp,
};

export const worstLevel = (device) =>
  LEVELS.find((level) => device.ports.some((p) => p.riskLevel === level)) ?? 'info';

export const time = (iso) => new Date(iso).toLocaleTimeString([], { hour12: false });
export const dateTime = (iso) => new Date(iso).toLocaleString([], { hour12: false });

export function Panel({ title, tag, children, className = '' }) {
  return (
    <SpotlightCard className={`panel ${className}`} spotlightColor="#4da3ff" intensity={0.08}>
      {title && (
        <header className="panel-head">
          <h2>{title}</h2>
          {tag && <span className="tag">{tag}</span>}
        </header>
      )}
      {children}
    </SpotlightCard>
  );
}

export function Title({ kicker, text }) {
  return (
    <div className="title">
      <span className="kicker">{kicker}</span>
      <h1>
        <DecryptedText text={text} animateOn="view" sequential speed={35} encryptedClassName="scramble" />
      </h1>
    </div>
  );
}

export function Level({ level }) {
  return (
    <span className="level" style={{ '--c': LEVEL_COLOR[level] }}>
      {level}
    </span>
  );
}

export function DeviceIcon({ type, size = 18 }) {
  const Icon = DEVICE_ICON[type] ?? CircleHelp;
  return <Icon size={size} aria-hidden="true" />;
}
