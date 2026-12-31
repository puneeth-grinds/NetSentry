import { useState } from 'react';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { Card, Empty, Level } from '../components/Card';
import Filters from '../components/Filters';
import { countBy, nameOf, timeAgo, worstLevel } from '../lib/data';
import { deviceIcon, typeLabel } from '../lib/icons';

export default function Devices({ devices, filter, setFilter, onSelect }) {
  const [query, setQuery] = useState('');
  const text = query.trim().toLowerCase();
  const shown = devices.filter(
    (d) => (filter === 'all' || d.type === filter) && [d.ip, d.mac, nameOf(d), d.manufacturer].some((v) => v?.toLowerCase().includes(text)),
  );
  const types = countBy(devices, (d) => d.type).map(({ name, value }) => [name, typeLabel(name), value]);

  return (
    <>
      <div className="toolbar">
        <label className="search">
          <MagnifyingGlassIcon size={17} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, IP, MAC or maker" aria-label="Search devices" />
        </label>
        <Filters label="Device type" options={[['all', 'all', devices.length], ...types]} value={filter} onChange={setFilter} />
      </div>
      <Card className="table">
        <table>
          <thead>
            <tr>
              <th>Device</th>
              <th>IP</th>
              <th>MAC</th>
              <th>Maker</th>
              <th>Open ports</th>
              <th>Highest risk</th>
              <th>Last seen</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((d) => {
              const Icon = deviceIcon(d.type);
              const level = worstLevel(d);
              return (
                <tr key={d.id} className={`clickable ${d.status}`} onClick={() => onSelect(d)}>
                  <td>
                    <button className="device-name">
                      <span className="chip-icon">
                        <Icon size={22} weight="duotone" />
                      </span>
                      <span>
                        {nameOf(d)}
                        <small>
                          {typeLabel(d.type)}, {d.status === 'up' ? 'online' : 'offline'}
                        </small>
                      </span>
                    </button>
                  </td>
                  <td className="mono">{d.ip}</td>
                  <td className="mono">{d.mac ?? '-'}</td>
                  <td>{d.manufacturer ?? 'Unknown'}</td>
                  <td className="mono">{d.ports.map((p) => p.port).join(', ') || 'none'}</td>
                  <td>{level ? <Level level={level} /> : 'none'}</td>
                  <td>{timeAgo(d.lastSeen)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <Empty>No devices match.</Empty>}
      </Card>
    </>
  );
}
