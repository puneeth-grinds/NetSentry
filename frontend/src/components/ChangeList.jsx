import { timeAgo } from '../lib/data';
import { changeInfo } from '../lib/icons';
import { Empty } from './Card';

export default function ChangeList({ changes }) {
  if (changes.length === 0) return <Empty>No changes recorded.</Empty>;
  return (
    <ul className="rows">
      {changes.map((change) => {
        const { label, Icon } = changeInfo(change.type);
        return (
          <li key={change.id}>
            <span className="chip-icon">
              <Icon size={18} weight="duotone" />
            </span>
            <span className="grow">
              {label}
              <small className="mono">{change.details}</small>
            </span>
            <time dateTime={change.time}>{timeAgo(change.time)}</time>
          </li>
        );
      })}
    </ul>
  );
}
