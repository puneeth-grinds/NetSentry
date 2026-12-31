import { useEffect, useRef } from 'react';
import CountUp from '../components/reactbits/CountUp';
import Radar from '../components/reactbits/Radar';
import Topology from '../components/Topology';
import { LEVELS, LEVEL_COLOR, Level, Panel, Title, time } from '../components/ui';
import ChangeList from './ChangeList';

export default function Overview({ devices, scans, changes, status, onSelect }) {
  const up = devices.filter((d) => d.status === 'up');
  const ports = up.flatMap((d) => d.ports.map((p) => ({ ...p, device: d })));
  const count = (level) => ports.filter((p) => p.riskLevel === level).length;
  const unknown = up.filter((d) => d.type === 'unknown').length;
  const priority = ports
    .filter((p) => p.riskLevel === 'critical' || p.riskLevel === 'high')
    .sort((a, b) => LEVELS.indexOf(a.riskLevel) - LEVELS.indexOf(b.riskLevel));
  const logEnd = useRef(null);

  useEffect(() => {
    const box = logEnd.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [status.log.length]);

  const stats = [
    ['Devices online', up.length, '#4da3ff'],
    ['Open ports', ports.length, '#22d3ee'],
    ['Critical exposures', count('critical'), LEVEL_COLOR.critical],
    ['Unidentified', unknown, LEVEL_COLOR.medium],
  ];

  return (
    <>
      <Title kicker="Situational awareness" text="Network Overview" />
      <div className="stats">
        {stats.map(([label, value, color]) => (
          <Panel key={label} className="stat">
            <span className="stat-value" style={{ color }}>
              <CountUp to={value} duration={1.2} />
            </span>
            <span className="stat-label">{label}</span>
          </Panel>
        ))}
      </div>

      <div className="grid wide">
        <Panel title="Network map" tag="select a device">
          <Topology devices={devices} scanning={status.state === 'scanning'} onSelect={onSelect} />
        </Panel>
        <div className="column">
          <Panel title="Sensor" tag={status.state}>
            <div className="radar" aria-hidden="true">
              <Radar color="#4da3ff" speed={status.state === 'scanning' ? 1.8 : 0.5} targets={up.length} mouseInteraction={false} />
            </div>
          </Panel>
          <Panel title="Exposure by risk">
            {LEVELS.map((level) => (
              <div className="bar" key={level}>
                <span>{level}</span>
                <div>
                  <i style={{ width: `${ports.length ? (count(level) / ports.length) * 100 : 0}%`, background: LEVEL_COLOR[level] }} />
                </div>
                <b>{count(level)}</b>
              </div>
            ))}
          </Panel>
        </div>
      </div>

      <div className="grid half">
        <Panel title="Priority queue" tag={`${priority.length} to review`}>
          <ul className="list">
            {priority.map((p) => (
              <li key={`${p.device.id}-${p.port}`}>
                <button onClick={() => onSelect(p.device)}>
                  <Level level={p.riskLevel} />
                  <span className="mono">
                    {p.device.ip}:{p.port}
                  </span>
                  <span className="muted grow">{p.riskReason}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Recent changes">
          <ChangeList changes={changes.slice(0, 6)} />
        </Panel>
      </div>

      <Panel title="Live console" tag={`last run ${scans[0] ? time(scans[0].finishedAt) : 'never'}`}>
        <div className="console">
          {status.log.length === 0 && <p className="muted">$ waiting for a scan. Press Start scan.</p>}
          {status.log.map((line, i) => (
            <p key={`${line.time}-${i}`}>
              <span>{time(line.time)}</span> {line.text}
            </p>
          ))}
          <p ref={logEnd} className="cursor">
            $
          </p>
        </div>
      </Panel>
    </>
  );
}
