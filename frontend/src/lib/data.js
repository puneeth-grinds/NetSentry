// Helpers that turn the API snapshot into what the pages show.

export const LEVELS = ['critical', 'high', 'medium', 'low', 'info'];

export const COLORS = {
  critical: '#ff5a52',
  high: '#ff9a3d',
  medium: '#f2c94c',
  low: '#4fd08a',
  info: '#8e8e93',
};

export const levelOf = (port) => (LEVELS.includes(port.riskLevel) ? port.riskLevel : 'info');

const rank = (port) => LEVELS.indexOf(levelOf(port));

/** Highest risk level among a device's open ports, or null if it has none. */
export function worstLevel(device) {
  if (device.ports.length === 0) return null;
  return LEVELS[Math.min(...device.ports.map(rank))];
}

export const nameOf = (device) => device.hostname || 'Unnamed device';

export const online = (devices) => devices.filter((d) => d.status === 'up');

/** Every open port on an online device, most severe first. */
export const exposures = (devices) =>
  online(devices)
    .flatMap((device) => device.ports.map((port) => ({ ...port, riskLevel: levelOf(port), device })))
    .sort((a, b) => rank(a) - rank(b) || a.port - b.port);

/** Count items by key, largest first: [{ name, value }]. */
export function countBy(items, key) {
  const counts = new Map();
  items.forEach((item) => counts.set(key(item), (counts.get(key(item)) ?? 0) + 1));
  return [...counts].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export const clock = (iso) => (iso ? new Date(iso).toLocaleTimeString([], { hour12: false }) : '-');

export const dateTime = (iso) =>
  iso ? new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : '-';

export function timeAgo(iso) {
  if (!iso) return 'never';
  const minutes = Math.round((Date.now() - new Date(iso)) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h ago`;
  return `${Math.floor(minutes / 1440)} d ago`;
}
