import { useState } from 'react';
import { Panel, Title, dateTime } from '../components/ui';
import ChangeList, { CHANGE } from './ChangeList';

export function Changes({ changes }) {
  const [type, setType] = useState('all');
  const shown = changes.filter((c) => type === 'all' || c.type === type);
  return (
    <>
      <Title kicker="Drift detection" text="Changes" />
      <div className="filters">
        <div className="chips">
          {['all', ...Object.keys(CHANGE)].map((key) => (
            <button key={key} aria-pressed={type === key} onClick={() => setType(key)}>
              {CHANGE[key]?.label ?? 'all'}
            </button>
          ))}
        </div>
      </div>
      <Panel>
        <ChangeList changes={shown} />
      </Panel>
    </>
  );
}

export function Scans({ scans }) {
  const recent = scans.slice(0, 24).reverse();
  const max = Math.max(1, ...recent.flatMap((s) => [s.deviceCount, s.openPorts]));
  return (
    <>
      <Title kicker="Telemetry" text="Scan History" />
      <Panel title="Devices and open ports per scan">
        <div className="chart" role="img" aria-label="Devices and open ports for recent scans; values are listed in the table below">
          {recent.map((s) => (
            <div key={s.id} title={`Run ${s.id}: ${s.deviceCount} devices, ${s.openPorts} open ports`}>
              <i style={{ height: `${(s.deviceCount / max) * 100}%` }} />
              <i style={{ height: `${(s.openPorts / max) * 100}%` }} />
              <small>{s.id}</small>
            </div>
          ))}
        </div>
        <p className="legend">
          <i /> devices <i /> open ports
        </p>
      </Panel>
      <Panel title="Runs">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Run</th>
                <th>Started</th>
                <th>Duration</th>
                <th>Subnet</th>
                <th>Devices</th>
                <th>Open ports</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((s) => (
                <tr key={s.id} className="static">
                  <td className="mono">#{s.id}</td>
                  <td className="mono">{dateTime(s.startedAt)}</td>
                  <td className="mono">{s.finishedAt ? `${Math.round((new Date(s.finishedAt) - new Date(s.startedAt)) / 1000)} s` : 'unfinished'}</td>
                  <td className="mono muted">{s.subnet}</td>
                  <td>{s.deviceCount}</td>
                  <td>{s.openPorts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
