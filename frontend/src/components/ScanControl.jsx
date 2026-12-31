import { useEffect, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { startScan, stopScan } from '../api/client';

export default function ScanControl({ status }) {
  const [mode, setMode] = useState('once');
  const [seconds, setSeconds] = useState('360');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (status.state !== 'waiting') return undefined;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [status.state]);

  const running = status.state !== 'idle';
  const value = Number(seconds);
  const valid = mode === 'once' || (Number.isInteger(value) && value >= 10 && value <= 86400);

  const submit = (e) => {
    e.preventDefault();
    if (valid && !running) startScan({ mode, intervalSeconds: value });
  };

  const label = {
    idle: 'Sensor idle',
    scanning: `Scanning ${Math.round(status.progress * 100)}%`,
    waiting: `Next scan in ${Math.max(0, Math.ceil((status.nextScanAt - now) / 1000))} s`,
  }[status.state];

  return (
    <form className="scan-control" onSubmit={submit}>
      <span className={`state ${status.state}`} role="status">
        <i />
        {label}
      </span>
      <span className="subnet mono">{status.subnet}</span>
      <div className="segmented" role="radiogroup" aria-label="Scan mode">
        {[
          ['once', 'Scan once'],
          ['interval', 'Repeat'],
        ].map(([key, text]) => (
          <button
            type="button"
            role="radio"
            aria-checked={mode === key}
            key={key}
            disabled={running}
            onClick={() => setMode(key)}
          >
            {text}
          </button>
        ))}
      </div>
      {mode === 'interval' && (
        <label className={`seconds ${valid ? '' : 'invalid'}`}>
          every
          <input
            type="number"
            min="10"
            max="86400"
            value={seconds}
            disabled={running}
            aria-invalid={!valid}
            onChange={(e) => setSeconds(e.target.value)}
          />
          sec
        </label>
      )}
      {running ? (
        <button type="button" className="button stop" onClick={stopScan}>
          <Square size={14} /> Stop
        </button>
      ) : (
        <button type="submit" className="button" disabled={!valid} title={valid ? '' : 'Enter 10 to 86400 seconds'}>
          <Play size={14} /> Start scan
        </button>
      )}
      <span className="progress" style={{ transform: `scaleX(${status.state === 'scanning' ? status.progress : 0})` }} />
    </form>
  );
}
