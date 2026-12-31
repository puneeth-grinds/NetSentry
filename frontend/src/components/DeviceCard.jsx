import { useEffect, useRef } from 'react';
import { XIcon } from '@phosphor-icons/react';
import { dateTime, levelOf, nameOf } from '../lib/data';
import { deviceIcon, typeLabel } from '../lib/icons';
import { Empty, Level } from './Card';
import ChangeList from './ChangeList';

/** Device "ID card". A native <dialog> handles focus, Escape and the backdrop. */
export default function DeviceCard({ device, changes, onClose }) {
  const dialog = useRef(null);
  useEffect(() => dialog.current.showModal(), []);

  const Icon = deviceIcon(device.type);
  const history = changes.filter((c) => c.details?.split(':')[0] === device.ip);
  const facts = [
    ['IP address', device.ip],
    ['MAC address', device.mac ?? '-'],
    ['Maker', device.manufacturer ?? 'Unknown'],
    ['Type', typeLabel(device.type)],
    ['First seen', dateTime(device.firstSeen)],
    ['Last seen', dateTime(device.lastSeen)],
  ];

  return (
    <dialog ref={dialog} className="device-card" aria-label={nameOf(device)} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div>
        <button className="close" onClick={() => dialog.current.close()} aria-label="Close">
          <XIcon size={18} />
        </button>
        <div className="identity">
          <span>
            <Icon size={40} weight="duotone" />
          </span>
          <div>
            <h2>{nameOf(device)}</h2>
            <p className={`presence ${device.status}`}>
              <i /> {device.status === 'up' ? 'Online' : 'Offline'}
            </p>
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
        <h3>Open ports</h3>
        {device.ports.length === 0 && <Empty>None of the scanned ports is open.</Empty>}
        {device.ports.map((p) => (
          <article key={`${p.port}/${p.protocol}`}>
            <p>
              <strong className="mono">
                {p.port}/{p.protocol}
              </strong>
              <span>{p.service ?? 'service unknown'}</span>
              <Level level={levelOf(p)} />
            </p>
            <p>{p.riskReason}</p>
            {p.banner && <code>{p.banner}</code>}
          </article>
        ))}
        <h3>History at this address</h3>
        <ChangeList changes={history} />
      </div>
    </dialog>
  );
}
