import { useState } from 'react';
import { Search } from 'lucide-react';
import { DeviceIcon, Level, Panel, Title, time, worstLevel } from '../components/ui';

export default function Devices({ devices, onSelect }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');

  const types = ['all', ...new Set(devices.map((d) => d.type))];
  const text = query.trim().toLowerCase();
  const shown = devices.filter(
    (d) =>
      (type === 'all' || d.type === type) &&
      [d.ip, d.mac, d.hostname, d.manufacturer].some((v) => v?.toLowerCase().includes(text)),
  );

  return (
    <>
      <Title kicker="Asset inventory" text="Devices" />
      <div className="filters">
        <label className="search">
          <Search size={15} aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search IP, MAC, name, maker" aria-label="Search devices" />
        </label>
        <div className="chips">
          {types.map((t) => (
            <button key={t} aria-pressed={type === t} onClick={() => setType(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <Panel>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Device</th>
                <th>IP</th>
                <th>MAC</th>
                <th>Manufacturer</th>
                <th>Ports</th>
                <th>Highest risk</th>
                <th>Last seen</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((d) => (
                <tr key={d.id} className={d.status} onClick={() => onSelect(d)}>
                  <td>
                    <button className="device-name" aria-label={`Open ${d.hostname ?? d.ip}`}>
                      <i className="dot" title={d.status} />
                      <DeviceIcon type={d.type} />
                      <span>
                        {d.hostname ?? 'Unnamed'}
                        <small>{d.type}</small>
                      </span>
                    </button>
                  </td>
                  <td className="mono">{d.ip}</td>
                  <td className="mono muted">{d.mac}</td>
                  <td>{d.manufacturer}</td>
                  <td className="mono">{d.ports.map((p) => p.port).join(', ') || '-'}</td>
                  <td>{d.ports.length ? <Level level={worstLevel(d)} /> : <span className="muted">none</span>}</td>
                  <td className="mono muted">{time(d.lastSeen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && <p className="muted">No device matches.</p>}
      </Panel>
    </>
  );
}
