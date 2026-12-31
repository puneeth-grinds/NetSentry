import { useEffect, useState } from 'react';
import { PlayIcon, StopIcon } from '@phosphor-icons/react';
import { startScan, stopScan } from '../api/client';

const MIN = 10;
const MAX = 86_400;

function useNow(active) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return undefined;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [active]);
  return now;
}

export default function ScanControl({ status, onError }) {
  const [mode, setMode] = useState('once');
  const [seconds, setSeconds] = useState('360');
  const now = useNow(status.state === 'waiting');

  const running = status.state !== 'idle';
  const value = Number(seconds);
  const valid = mode === 'once' || (Number.isInteger(value) && value >= MIN && value <= MAX);
  const wait = status.nextScanAt ? `Next scan in ${Math.max(0, Math.ceil((status.nextScanAt - now) / 1000))} s` : 'Waiting';
  const label = { idle: 'Idle', scanning: `Scanning ${Math.round(status.progress * 100)}%`, waiting: wait }[status.state];

  const submit = (e) => {
    e.preventDefault();
    if (valid) startScan({ mode, intervalSeconds: mode === 'interval' ? value : null }).catch(onError);
  };

  return (
    <form className="scan" onSubmit={submit} noValidate>
      <p className={`state ${status.state}`}>
        <i />
        <span>
          {label}
          <small className="mono">{status.subnet}</small>
        </span>
      </p>
      <fieldset disabled={running}>
        <legend>Scan mode</legend>
        <label>
          <input type="radio" name="mode" checked={mode === 'once'} onChange={() => setMode('once')} />
          Once
        </label>
        <label>
          <input type="radio" name="mode" checked={mode === 'interval'} onChange={() => setMode('interval')} />
          Repeat
        </label>
      </fieldset>
      {mode === 'interval' && (
        <label className="seconds">
          every
          <input type="number" min={MIN} max={MAX} value={seconds} disabled={running} aria-invalid={!valid} aria-describedby="seconds-help" onChange={(e) => setSeconds(e.target.value)} />
          sec
          {!valid && (
            <small id="seconds-help" role="alert">
              Whole number, {MIN} to {MAX}
            </small>
          )}
        </label>
      )}
      {running ? (
        <button type="button" className="primary stop" onClick={() => stopScan().catch(onError)}>
          <StopIcon size={15} weight="fill" /> Stop
        </button>
      ) : (
        <button type="submit" className="primary" disabled={!valid}>
          <PlayIcon size={15} weight="fill" /> Start scan
        </button>
      )}
      {status.state === 'scanning' && <progress value={status.progress} max="1" aria-label="Scan progress" />}
    </form>
  );
}
