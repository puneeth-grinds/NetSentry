import { Card, Empty, Level } from '../components/Card';
import { Bars, Ring } from '../components/Charts';
import Filters from '../components/Filters';
import { COLORS, LEVELS, countBy, exposures, nameOf } from '../lib/data';
import { deviceIcon } from '../lib/icons';

/** The most common open ports, coloured by their worst risk level. */
function commonPorts(risks) {
  return countBy(risks, (r) => r.port)
    .slice(0, 6)
    .map(({ name, value }) => {
      const worst = risks.find((r) => r.port === name);
      return { name: String(name), value, color: COLORS[worst.riskLevel] };
    });
}

export default function Risks({ devices, filter, setFilter, onSelect }) {
  const risks = exposures(devices);
  const count = (level) => risks.filter((r) => r.riskLevel === level).length;
  const shown = risks.filter((r) => filter === 'all' || r.riskLevel === filter);

  return (
    <>
      <div className="split">
        <Card title="Open ports by risk">
          <div className="rings">
            {LEVELS.map((level) => (
              <Ring key={level} label={level} value={count(level)} total={risks.length} color={COLORS[level]} onClick={() => setFilter(level)} />
            ))}
          </div>
        </Card>
        <Card title="Most common open ports">{risks.length ? <Bars data={commonPorts(risks)} unit="devices" /> : <Empty>No open ports.</Empty>}</Card>
      </div>
      <div className="toolbar">
        <Filters label="Risk level" options={[['all', 'all', risks.length], ...LEVELS.map((l) => [l, l, count(l)])]} value={filter} onChange={setFilter} />
      </div>
      <Card className="table">
        <table>
          <thead>
            <tr>
              <th>Level</th>
              <th>Port</th>
              <th>Service</th>
              <th>Device</th>
              <th>Why it matters</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const Icon = deviceIcon(r.device.type);
              return (
                <tr key={`${r.device.id}-${r.port}-${r.protocol}`} className="clickable" onClick={() => onSelect(r.device)}>
                  <td>
                    <Level level={r.riskLevel} />
                  </td>
                  <td className="mono">
                    {r.port}/{r.protocol}
                  </td>
                  <td>{r.service ?? 'unknown'}</td>
                  <td>
                    <button className="device-name">
                      <span className="chip-icon">
                        <Icon size={22} weight="duotone" />
                      </span>
                      <span>
                        {nameOf(r.device)}
                        <small className="mono">{r.device.ip}</small>
                      </span>
                    </button>
                  </td>
                  <td className="wrap">{r.riskReason}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <Empty>No open ports at this level.</Empty>}
      </Card>
    </>
  );
}
