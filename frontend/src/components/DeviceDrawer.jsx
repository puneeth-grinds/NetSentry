import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { DeviceIcon, Level, dateTime } from './ui';

export default function DeviceDrawer({ device, onClose }) {
  const closeButton = useRef(null);

  useEffect(() => {
    closeButton.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const facts = [
    ['IP address', device.ip],
    ['MAC address', device.mac],
    ['Manufacturer', device.manufacturer],
    ['Type', device.type],
    ['Status', device.status],
    ['First seen', dateTime(device.firstSeen)],
    ['Last seen', dateTime(device.lastSeen)],
  ];

  return (
    <div className="drawer-wrap" onClick={onClose}>
      <motion.aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Device details"
        initial={{ x: 480 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 260 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeButton} className="icon-button close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <div className="drawer-head">
          <span className="avatar">
            <DeviceIcon type={device.type} size={26} />
          </span>
          <div>
            <h2>{device.hostname ?? 'Unnamed device'}</h2>
            <span className="mono muted">{device.ip}</span>
          </div>
        </div>
        <dl>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <h3>Open ports ({device.ports.length})</h3>
        {device.ports.length === 0 && <p className="muted">No open ports among those scanned.</p>}
        {device.ports.map((p) => (
          <article className="port" key={p.port}>
            <div>
              <strong className="mono">
                {p.port}/{p.protocol}
              </strong>
              <span className="muted">{p.service ?? 'unknown service'}</span>
              <Level level={p.riskLevel} />
            </div>
            <p>{p.riskReason}</p>
            {p.banner && <code>{p.banner}</code>}
          </article>
        ))}
      </motion.aside>
    </div>
  );
}
