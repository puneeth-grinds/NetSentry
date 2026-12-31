import { Card, Empty } from '../components/Card';
import NetworkMap from '../components/NetworkMap';
import { COLORS, LEVELS } from '../lib/data';

export default function Map({ devices, status, onSelect }) {
  return (
    <Card className="full-map">
      {devices.length ? <NetworkMap devices={devices} scanning={status.state === 'scanning'} onSelect={onSelect} /> : <Empty>No devices yet. Start a scan.</Empty>}
      <p className="legend">
        {LEVELS.map((level) => (
          <span key={level}>
            <i style={{ background: COLORS[level] }} /> {level}
          </span>
        ))}
        <span>Dot: highest risk on the device. Lines only mean "on this subnet".</span>
      </p>
    </Card>
  );
}
