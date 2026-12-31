import { MinusCircle, PlusCircle, ShieldAlert, ShieldCheck } from 'lucide-react';
import { dateTime } from '../components/ui';

export const CHANGE = {
  new_host: { label: 'New device', Icon: PlusCircle, color: '#22d3ee' },
  host_gone: { label: 'Device gone', Icon: MinusCircle, color: '#6f7e95' },
  port_opened: { label: 'Port opened', Icon: ShieldAlert, color: '#ff9f43' },
  port_closed: { label: 'Port closed', Icon: ShieldCheck, color: '#3ddc97' },
};

export default function ChangeList({ changes }) {
  if (changes.length === 0) return <p className="muted">No changes recorded.</p>;
  return (
    <ul className="list changes">
      {changes.map((change) => {
        const { label, Icon, color } = CHANGE[change.type];
        return (
          <li key={change.id}>
            <Icon size={16} color={color} aria-hidden="true" />
            <span style={{ color }}>{label}</span>
            <span className="mono grow">{change.details}</span>
            <time className="muted mono">{dateTime(change.time)}</time>
          </li>
        );
      })}
    </ul>
  );
}
