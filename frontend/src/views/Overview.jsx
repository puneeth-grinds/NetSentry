import { DevicesIcon, PlugsConnectedIcon, QuestionIcon, ShieldWarningIcon, TimerIcon } from '@phosphor-icons/react';
import { Card, Empty, Kpi, Level } from '../components/Card';
import { Donut, Gauge, Trend, TrendLegend } from '../components/Charts';
import NetworkMap from '../components/NetworkMap';
import { COLORS, LEVELS, countBy, exposures, nameOf, online, timeAgo, worstLevel } from '../lib/data';
import { typeLabel } from '../lib/icons';

const MAP_LIMIT = 11;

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

export default function Overview({ devices, scans, status, onSelect, go }) {
  const up = online(devices);
  const risks = exposures(devices);
  const count = (level) => risks.filter((r) => r.riskLevel === level).length;
  const urgent = risks.filter((r) => r.riskLevel === 'critical' || r.riskLevel === 'high');
  const atRisk = new Set(urgent.map((r) => r.device.id)).size;
  const shown = mapDevices(devices);
  const criticalHosts = new Set(risks.filter((r) => r.riskLevel === 'critical').map((r) => r.device.id)).size;
  const unknown = up.filter((d) => d.type === 'unknown').length;

  return (
    <div className="overview">
      <div className="kpis">
        <Kpi Icon={DevicesIcon} label="Devices online" value={up.length} note={versusPrevious(scans, 'deviceCount')} onClick={() => go('devices')} />
        <Kpi Icon={PlugsConnectedIcon} label="Open ports" value={risks.length} note={versusPrevious(scans, 'openPorts')} onClick={() => go('risks')} />
        <Kpi Icon={ShieldWarningIcon} label="Critical ports" value={count('critical')} color={count('critical') ? COLORS.critical : undefined} note={`on ${criticalHosts} of ${up.length} devices`} onClick={() => go('risks', 'critical')} />
        <Kpi Icon={QuestionIcon} label="Unknown devices" value={unknown} color={unknown ? COLORS.medium : undefined} note={`of ${up.length} online`} onClick={() => go('devices', 'unknown')} />
        <Kpi Icon={TimerIcon} label="Last scan" value={timeAgo(scans[0]?.finishedAt)} note={scans[0] ? `run #${scans[0].id}` : 'no scans yet'} onClick={() => go('scans')} />
      </div>

      <Card title="Scan trend" className="trend" onOpen={() => go('scans')}>
        {scans.length === 0 && <Empty>No scans yet. Start one to see the trend.</Empty>}
        {scans.length > 0 && <Trend scans={scans} />}
        {scans.length > 0 && <TrendLegend />}
      </Card>

      <Card title="Device types" className="types" onOpen={() => go('devices')}>
        {up.length ? <Donut data={countBy(up, (d) => typeLabel(d.type))} unit="online" /> : <Empty>No devices online.</Empty>}
      </Card>

      <Card title="Network map" className="map-card" onOpen={() => go('map')} openLabel={shown.length < devices.length ? `${shown.length} of ${devices.length} shown, view all` : 'Full map'}>
        {shown.length ? <NetworkMap devices={shown} scanning={status.state === 'scanning'} onSelect={onSelect} /> : <Empty>No devices found yet.</Empty>}
      </Card>

      <Card title="Fix first" className="fix" onOpen={() => go('risks')}>
        {urgent.length === 0 && <Empty>No critical or high-risk ports.</Empty>}
        <ul className="rows">
          {urgent.slice(0, 5).map((r) => (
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

      <Card title="Devices at risk" className="at-risk">
        <Gauge value={atRisk} total={up.length} color={atRisk ? COLORS.critical : COLORS.low} caption="online devices have a critical or high-risk port" />
      </Card>
    </div>
  );
}
