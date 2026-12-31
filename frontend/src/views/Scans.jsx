import { useEffect, useRef } from 'react';
import { Card, Empty } from '../components/Card';
import { Trend, TrendLegend } from '../components/Charts';
import { clock, dateTime } from '../lib/data';

const duration = (scan) => (scan.finishedAt ? `${Math.round((new Date(scan.finishedAt) - new Date(scan.startedAt)) / 1000)} s` : 'not finished');

function Log({ lines }) {
  const box = useRef(null);
  useEffect(() => {
    box.current.scrollTop = box.current.scrollHeight;
  }, [lines]);
  return (
    <div className="log" ref={box} tabIndex={0} role="log" aria-label="Scan log">
      {lines.length === 0 && <p>Nothing logged yet. Start a scan to see each step.</p>}
      {lines.map((line, i) => (
        <p key={`${line.time}-${i}`}>
          <time>{clock(line.time)}</time> {line.text}
        </p>
      ))}
    </div>
  );
}

export default function Scans({ scans, status }) {
  return (
    <>
      <div className="split">
        <Card title="Live log">
          <Log lines={status.log} />
        </Card>
        <Card title="Trend">
          <Trend scans={scans} />
          <TrendLegend />
        </Card>
      </div>
      <Card title="All scans" className="table">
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
              <tr key={s.id}>
                <td className="mono">#{s.id}</td>
                <td>{dateTime(s.startedAt)}</td>
                <td>{duration(s)}</td>
                <td className="mono">{s.subnet}</td>
                <td>{s.deviceCount}</td>
                <td>{s.openPorts}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {scans.length === 0 && <Empty>No scans yet.</Empty>}
      </Card>
    </>
  );
}
