import { useState } from 'react';
import { CaretDownIcon, CaretUpIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { Card, Empty, Level } from '../components/Card';
import Filters from '../components/Filters';
import { COLORS, LEVELS, countBy, levelOf, nameOf, timeAgo, worstLevel } from '../lib/data';
import { deviceIcon, typeLabel } from '../lib/icons';

const PORT_LIMIT = 5;

const ipNumber = (ip) => (ip ?? '').split('.').reduce((sum, part) => sum * 256 + (Number(part) || 0), 0);
const severity = (d) => (d.ports.length ? LEVELS.length - LEVELS.indexOf(worstLevel(d)) : 0);

/** `value` is what a column sorts by; `down` columns start with the largest first. */
const COLUMNS = [
  { key: 'device', label: 'Device', value: (d) => nameOf(d).toLowerCase() },
  { key: 'address', label: 'Address', value: (d) => ipNumber(d.ip) },
  { key: 'maker', label: 'Maker', value: (d) => (d.manufacturer ?? 'Unknown').toLowerCase() },
  { key: 'ports', label: 'Open ports', value: (d) => d.ports.length, down: true },
  { key: 'risk', label: 'Risk', value: severity, down: true },
  { key: 'seen', label: 'Last seen', value: (d) => new Date(d.lastSeen ?? 0).getTime(), down: true },
];

function sortDevices(devices, { key, down }) {
  const { value } = COLUMNS.find((c) => c.key === key);
  const compare = (a, b) => (value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : 0);
  return [...devices].sort((a, b) => (down ? compare(b, a) : compare(a, b)));
}

function Ports({ ports }) {
  if (ports.length === 0) return <span className="quiet">none</span>;
  return (
    <span className="port-chips">
      {ports.slice(0, PORT_LIMIT).map((p) => (
        <i key={`${p.port}/${p.protocol}`} style={{ '--c': COLORS[levelOf(p)] }} title={`${p.service ?? 'unknown service'}, ${levelOf(p)}`}>
          {p.port}
        </i>
      ))}
      {ports.length > PORT_LIMIT && <span className="quiet">+{ports.length - PORT_LIMIT}</span>}
    </span>
  );
}

export default function Devices({ devices, filter, setFilter, onSelect }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ key: 'address', down: false });
  const text = query.trim().toLowerCase();
  const matches = devices.filter(
    (d) => (filter === 'all' || d.type === filter) && [d.ip, d.mac, nameOf(d), d.manufacturer].some((v) => v?.toLowerCase().includes(text)),
  );
  const shown = sortDevices(matches, sort);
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
              {COLUMNS.map(({ key, label, down = false }) => {
                const active = sort.key === key;
                const Caret = sort.down ? CaretDownIcon : CaretUpIcon;
                return (
                  <th key={key} aria-sort={active ? (sort.down ? 'descending' : 'ascending') : undefined}>
                    <button onClick={() => setSort({ key, down: active ? !sort.down : down })}>
                      {label} {active && <Caret size={12} weight="bold" />}
                    </button>
                  </th>
                );
              })}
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
                        <b>{nameOf(d)}</b>
                        <small className={`presence ${d.status}`}>
                          <i /> {typeLabel(d.type)}, {d.status === 'up' ? 'online' : 'offline'}
                        </small>
                      </span>
                    </button>
                  </td>
                  <td className="mono">
                    {d.ip}
                    <small>{d.mac ?? 'no MAC'}</small>
                  </td>
                  <td>{d.manufacturer ?? <span className="quiet">Unknown</span>}</td>
                  <td>
                    <Ports ports={d.ports} />
                  </td>
                  <td>{level ? <Level level={level} /> : <span className="quiet">none</span>}</td>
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
