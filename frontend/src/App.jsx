import { useCallback, useEffect, useState } from 'react';
import { ClockCounterClockwiseIcon, DevicesIcon, GitDiffIcon, ShieldCheckeredIcon, ShieldWarningIcon, SidebarSimpleIcon, SquaresFourIcon } from '@phosphor-icons/react';
import { IS_DEMO, getSnapshot, subscribeStatus } from './api/client';
import LetterGlitch from './components/reactbits/LetterGlitch';
import DeviceCard from './components/DeviceCard';
import ScanControl from './components/ScanControl';
import Changes from './views/Changes';
import Devices from './views/Devices';
import Map from './views/Map';
import Overview from './views/Overview';
import Risks from './views/Risks';
import Scans from './views/Scans';

/** A page with a `parent` is not in the menu; it opens from that parent page. */
const PAGES = {
  overview: { label: 'Overview', Icon: SquaresFourIcon, View: Overview },
  map: { label: 'Network map', parent: 'overview', View: Map },
  devices: { label: 'Devices', Icon: DevicesIcon, View: Devices },
  risks: { label: 'Risks', Icon: ShieldWarningIcon, View: Risks },
  changes: { label: 'Changes', Icon: GitDiffIcon, View: Changes },
  scans: { label: 'Scans', Icon: ClockCounterClockwiseIcon, View: Scans },
};

const MENU_KEY = 'netsentry-menu';

/** The last choice, or closed on a phone and open elsewhere. */
const menuStartsOpen = () => (localStorage.getItem(MENU_KEY) ?? (window.innerWidth > 760 ? 'open' : 'closed')) === 'open';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Intro({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1500);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <button className="intro" onClick={onDone} aria-label="Skip intro">
      <LetterGlitch glitchColors={['#3a3a3c', '#8e8e93', '#f5f5f7']} />
      <span>
        <ShieldCheckeredIcon size={54} weight="duotone" />
        NetSentry
      </span>
    </button>
  );
}

export default function App() {
  const [intro, setIntro] = useState(!reducedMotion);
  const [menuOpen, setMenuOpen] = useState(menuStartsOpen);
  const [page, setPage] = useState('overview');
  const [filter, setFilter] = useState('all');
  const [data, setData] = useState(null);
  const [status, setStatus] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState(null);

  const showError = useCallback((e) => setError(e.message), []);
  const endIntro = useCallback(() => setIntro(false), []);

  useEffect(() => subscribeStatus(setStatus), []);

  // Load at start, and again each time a scan ends.
  const scanning = status?.state === 'scanning';
  useEffect(() => {
    if (scanning) return;
    getSnapshot()
      .then((snapshot) => {
        setData(snapshot);
        setError(null);
      })
      .catch(showError);
  }, [scanning, showError]);

  const toggleMenu = () => {
    localStorage.setItem(MENU_KEY, menuOpen ? 'closed' : 'open');
    setMenuOpen(!menuOpen);
  };

  const go = (nextPage, nextFilter = 'all') => {
    setPage(nextPage);
    setFilter(nextFilter);
    window.scrollTo(0, 0);
  };

  if (intro) return <Intro onDone={endIntro} />;

  const { label, View, parent } = PAGES[page];
  const selected = data?.devices.find((d) => d.id === selectedId);

  return (
    <div className={`shell ${menuOpen ? '' : 'closed'}`}>
      <nav aria-label="Main">
        <div className="brand">
          <ShieldCheckeredIcon size={28} weight="duotone" />
          <span>NetSentry</span>
          <button className="toggle" onClick={toggleMenu} aria-expanded={menuOpen} aria-label={menuOpen ? 'Close menu' : 'Open menu'} title={menuOpen ? 'Close menu' : 'Open menu'}>
            <SidebarSimpleIcon size={20} weight="duotone" />
          </button>
        </div>
        {Object.entries(PAGES)
          .filter(([, p]) => !p.parent)
          .map(([key, { label: text, Icon }]) => (
            <button key={key} className="item" aria-label={text} title={menuOpen ? undefined : text} aria-current={(parent ?? page) === key ? 'page' : undefined} onClick={() => go(key)}>
              <Icon size={21} weight="duotone" />
              <span>{text}</span>
            </button>
          ))}
        <p className="notice">Scan only networks you own or have written permission to scan.</p>
      </nav>
      <main>
        <header className="top">
          <div>
            <h1>{label}</h1>
            {IS_DEMO && <span className="demo">Demo data, nothing is being scanned</span>}
          </div>
          {status && <ScanControl status={status} onError={showError} />}
        </header>
        {error && (
          <p className="error" role="alert">
            Something went wrong: {error}
          </p>
        )}
        {data && status ? (
          <View key={page} {...data} status={status} filter={filter} setFilter={setFilter} go={go} onSelect={(d) => setSelectedId(d.id)} />
        ) : (
          !error && <p className="empty">Loading…</p>
        )}
      </main>
      {selected && <DeviceCard device={selected} changes={data.changes} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
