import { ListBulletsIcon } from '@phosphor-icons/react';
import { Empty, Kpi, Level } from '../components/Card';
import { levelOf, nameOf, timeAgo } from '../lib/data';
import { CHANGES, changeInfo } from '../lib/icons';

/** One change. It opens the device when that device is still known. */
function ChangeCard({ change, devices, onSelect }) {
  const { label, Icon } = changeInfo(change.type);
  const [ip, portNumber] = (change.details ?? '').split(':');
  const device = devices.find((d) => d.ip === ip);
  const port = change.type === 'port_opened' && device?.ports.find((p) => String(p.port) === portNumber);
  const Tag = device ? 'button' : 'div';

  return (
    <Tag className="card change" onClick={device && (() => onSelect(device))}>
      <span className="change-top">
        <span className="chip-icon">
          <Icon size={20} weight="duotone" />
        </span>
        {label}
        <time dateTime={change.time}>{timeAgo(change.time)}</time>
      </span>
      <strong>{device ? nameOf(device) : 'Unknown device'}</strong>
      <span className="mono">{change.details ?? '-'}</span>
      {port && (
        <span className="change-risk">
          <Level level={levelOf(port)} /> {port.riskReason}
        </span>
      )}
    </Tag>
  );
}

export default function Changes({ changes, devices, filter, setFilter, onSelect }) {
  const shown = changes.filter((c) => filter === 'all' || c.type === filter);
  const summary = (key, label, Icon, items) => (
    <Kpi key={key} Icon={Icon} label={label} value={items.length} note={items.length ? `latest ${timeAgo(items[0].time)}` : 'none recorded'} pressed={filter === key} onClick={() => setFilter(key)} />
  );

  return (
    <>
      <div className="kpis" role="group" aria-label="Change type">
        {summary('all', 'All changes', ListBulletsIcon, changes)}
        {Object.entries(CHANGES).map(([type, { label, Icon }]) => summary(type, label, Icon, changes.filter((c) => c.type === type)))}
      </div>
      {shown.length === 0 && <Empty>No changes recorded.</Empty>}
      <div className="change-grid">
        {shown.map((c) => (
          <ChangeCard key={c.id} change={c} devices={devices} onSelect={onSelect} />
        ))}
      </div>
    </>
  );
}
