import { DevicesIcon, PlugsConnectedIcon, QuestionIcon, ShieldWarningIcon, TimerIcon } from '@phosphor-icons/react';
import { Card, Empty, Level } from '../components/Card';
import ChangeList from '../components/ChangeList';
import { Bars, Donut, Gauge, Ring, Trend, TrendLegend } from '../components/Charts';
import NetworkMap from '../components/NetworkMap';
import { COLORS, LEVELS, countBy, exposures, nameOf, online, timeAgo, worstLevel } from '../lib/data';
import { typeLabel } from '../lib/icons';

const MAP_LIMIT = 11;

/** `history` is oldest first and draws the small bars. */
function Kpi({ Icon, label, value, note, color, history = [], onClick }) {
  return (
    <button className="card kpi" onClick={onClick}>
      <span className="chip-icon">
        <Icon size={24} weight="duotone" />
      </span>
      <span>
        <small>{label}</small>
        <strong className={typeof value === 'string' ? 'text' : ''} style={{ color }}>
          {value}
        </strong>
        <small>{note}</small>
      </span>
      {history.length > 1 && (
        <span className="spark" aria-hidden="true">
          {history.map((n, i) => (
            <i key={i} style={{ height: `${(n / Math.max(1, ...history)) * 100}%` }} />
          ))}
        </span>
      )}
    </button>
  );
}

function versusPrevious(scans, key) {
  if (scans.length < 2) return 'first scan';
  const difference = scans[0][key] - scans[1][key];
  return difference === 0 ? 'same as last scan' : `${difference > 0 ? '+' : ''}${difference} since last scan`;
}

/** Router and riskiest devices first, so a big network still fits the small map. */
function mapDevices(devices) {
  const order = (d) => (d.type === 'router' ? -1 : LEVELS.indexOf(worstLevel(d) ?? 'info'));
  return devices.length <= MAP_LIMIT ? devices : [...devices].sort((a, b) => order(a) - order(b)).slice(0, MAP_LIMIT);
}

/** The most common open ports, coloured by their worst risk level. */
function commonPorts(risks) {
  return countBy(risks, (r) => r.port)
    .slice(0, 6)
    .map(({ name, value }) => {
      const worst = risks.find((r) => r.port === name);
      return { name: String(name), value, color: COLORS[worst.riskLevel] };
    });
}

export default function Overview({ devices, scans, changes, status, onSelect, go }) {
  const up = online(devices);
  const risks = exposures(devices);
  const count = (level) => risks.filter((r) => r.riskLevel === level).length;
  const urgent = risks.filter((r) => r.riskLevel === 'critical' || r.riskLevel === 'high');
  const atRisk = new Set(urgent.map((r) => r.device.id)).size;
  const shown = mapDevices(devices);
  const criticalHosts = new Set(risks.filter((r) => r.riskLevel === 'critical').map((r) => r.device.id)).size;
  const unknown = up.filter((d) => d.type === 'unknown').length;
  const history = (key) => scans.slice(0, 12).map((s) => s[key]).reverse();

  return (
    <div className="overview">
      <div className="kpis">
        <Kpi Icon={DevicesIcon} label="Devices online" value={up.length} note={versusPrevious(scans, 'deviceCount')} history={history('deviceCount')} onClick={() => go('devices')} />
        <Kpi Icon={PlugsConnectedIcon} label="Open ports" value={risks.length} note={versusPrevious(scans, 'openPorts')} history={history('openPorts')} onClick={() => go('risks')} />
        <Kpi Icon={ShieldWarningIcon} label="Critical ports" value={count('critical')} color={count('critical') ? COLORS.critical : undefined} note={`on ${criticalHosts} of ${up.length} devices`} onClick={() => go('risks', 'critical')} />
        <Kpi Icon={QuestionIcon} label="Unknown devices" value={unknown} color={unknown ? COLORS.medium : undefined} note={`of ${up.length} online`} onClick={() => go('devices', 'unknown')} />
        <Kpi Icon={TimerIcon} label="Last scan" value={timeAgo(scans[0]?.finishedAt)} note={scans[0] ? `run #${scans[0].id}` : 'no scans yet'} onClick={() => go('scans')} />
      </div>

      <Card title="Devices at risk" className="at-risk">
        <Gauge value={atRisk} total={up.length} color={atRisk ? COLORS.critical : COLORS.low} caption="online devices have a critical or high-risk port" />
      </Card>

      <Card title="Open ports by risk" className="severity" onOpen={() => go('risks')}>
        <div className="rings">
          {LEVELS.slice(0, 4).map((level) => (
            <Ring key={level} label={level} value={count(level)} total={risks.length} color={COLORS[level]} onClick={() => go('risks', level)} />
          ))}
        </div>
      </Card>

      <Card title="Fix first" className="fix" onOpen={() => go('risks')}>
        {urgent.length === 0 && <Empty>No critical or high-risk ports.</Empty>}
        <ul className="rows">
          {urgent.slice(0, 4).map((r) => (
            <li key={`${r.device.id}-${r.port}`}>
              <button onClick={() => onSelect(r.device)}>
                <span className="grow">
                  {nameOf(r.device)} <b className="mono">:{r.port}</b>
                  <small>{r.riskReason}</small>
                </span>
                <Level level={r.riskLevel} />
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Network map" className="map-card" onOpen={() => go('map')} openLabel={shown.length < devices.length ? `${shown.length} of ${devices.length} shown, view all` : 'Full map'}>
        <NetworkMap devices={shown} scanning={status.state === 'scanning'} onSelect={onSelect} />
      </Card>

      <Card title="Device types" className="types" onOpen={() => go('devices')}>
        {up.length ? <Donut data={countBy(up, (d) => typeLabel(d.type))} unit="online" /> : <Empty>No devices online.</Empty>}
      </Card>

      <Card title="Most common open ports" className="ports" onOpen={() => go('risks')}>
        {risks.length ? <Bars data={commonPorts(risks)} unit="devices" /> : <Empty>No open ports.</Empty>}
      </Card>

      <Card title="What changed" className="changed" onOpen={() => go('changes')}>
        <ChangeList changes={changes.slice(0, 3)} />
      </Card>

      <Card title="Scan trend" className="trend" onOpen={() => go('scans')}>
        <Trend scans={scans} />
        <TrendLegend />
      </Card>
    </div>
  );
}
