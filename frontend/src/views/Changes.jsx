import { Card } from '../components/Card';
import ChangeList from '../components/ChangeList';
import { ChangeBars } from '../components/Charts';
import Filters from '../components/Filters';
import { CHANGES } from '../lib/icons';

export default function Changes({ changes, filter, setFilter }) {
  const count = (type) => changes.filter((c) => c.type === type).length;
  const types = Object.entries(CHANGES);
  const shown = changes.filter((c) => filter === 'all' || c.type === filter);

  return (
    <>
      <Card title="Changes by type">
        <ChangeBars data={types.map(([type, { label }]) => ({ name: label, value: count(type) }))} />
      </Card>
      <div className="toolbar">
        <Filters label="Change type" options={[['all', 'All', changes.length], ...types.map(([type, { label }]) => [type, label, count(type)])]} value={filter} onChange={setFilter} />
      </div>
      <Card>
        <ChangeList changes={shown} />
      </Card>
    </>
  );
}
