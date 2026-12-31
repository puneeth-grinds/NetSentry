import { useCallback, useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Activity, GitCompare, History, MonitorSmartphone, ShieldHalf } from 'lucide-react';
import { IS_DEMO, getSnapshot, subscribeStatus } from './api/client';
import DotGrid from './components/reactbits/DotGrid';
import LetterGlitch from './components/reactbits/LetterGlitch';
import DeviceDrawer from './components/DeviceDrawer';
import ScanControl from './components/ScanControl';
import Overview from './views/Overview';
import Devices from './views/Devices';
import { Changes, Scans } from './views/History';

const VIEWS = {
  overview: { label: 'Overview', Icon: Activity, View: Overview },
  devices: { label: 'Devices', Icon: MonitorSmartphone, View: Devices },
  changes: { label: 'Changes', Icon: GitCompare, View: Changes },
  scans: { label: 'Scan history', Icon: History, View: Scans },
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function App() {
  const [booting, setBooting] = useState(!reducedMotion);
  const [view, setView] = useState('overview');
  const [data, setData] = useState(null);
  const [status, setStatus] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);

  const refresh = useCallback(() => {
    getSnapshot()
      .then((snapshot) => {
        setData(snapshot);
        setError(null);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => subscribeStatus(setStatus), []);

  // Load once, then reload each time a scan finishes.
  const finished = status?.state !== 'scanning';
  useEffect(() => {
    if (finished) refresh();
  }, [finished, refresh]);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 1600);
    return () => clearTimeout(timer);
  }, []);

  const closeDrawer = useCallback(() => setSelected(null), []);

  if (booting) {
    return (
      <button className="boot" onClick={() => setBooting(false)}>
        <LetterGlitch glitchColors={['#123a66', '#4da3ff', '#22d3ee']} speed={1.4} />
        <span>
          <ShieldHalf size={42} />
          <b>NETSENTRY</b>
          <small>initialising sensor console</small>
        </span>
      </button>
    );
  }

  const { View } = VIEWS[view];
  const device = selected && data?.devices.find((d) => d.id === selected);

  return (
    <MotionConfig reducedMotion="user">
      <div className="backdrop" aria-hidden="true">
        <DotGrid dotSize={2} gap={26} baseColor="#13233d" activeColor="#4da3ff" proximity={110} clickShock={false} paused={reducedMotion} />
      </div>
      <div className="shell">
        <nav>
          <div className="brand">
            <ShieldHalf size={24} />
            <span>NetSentry</span>
          </div>
          {Object.entries(VIEWS).map(([key, { label, Icon }]) => (
            <button key={key} aria-current={view === key ? 'page' : undefined} onClick={() => setView(key)}>
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          <p className="scope">Scan only networks you own or have written permission to scan.</p>
        </nav>
        <div className="content">
          {IS_DEMO && <div className="demo">Demo data. Nothing here is from your network and no packets are sent.</div>}
          {status && <ScanControl status={status} />}
          {error && (
            <div className="error" role="alert">
              Could not load data: {error}
            </div>
          )}
          <motion.main key={view} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {data && status ? <View {...data} status={status} onSelect={(d) => setSelected(d.id)} /> : <p className="muted">Loading…</p>}
          </motion.main>
        </div>
      </div>
      {device && <DeviceDrawer device={device} onClose={closeDrawer} />}
    </MotionConfig>
  );
}
