// Demo data and a fake scanner. Every value here is invented.
// Replace this with real API calls in client.js; the UI only imports client.js.

const SUBNET = '192.168.1.0/24';
const MINUTE = 60_000;
const ago = (minutes) => new Date(Date.now() - minutes * MINUTE).toISOString();

const port = (number, service, riskLevel, riskReason, banner = null) => ({
  port: number,
  protocol: 'tcp',
  service,
  banner,
  riskLevel,
  riskReason,
});

const device = (id, ip, mac, hostname, manufacturer, type, ports = [], status = 'up', seen = 2) => ({
  id,
  ip,
  mac,
  hostname,
  manufacturer,
  type,
  status,
  firstSeen: ago(60 * 24 * 6),
  lastSeen: ago(seen),
  ports,
});

const devices = [
  device(1, '192.168.1.1', '02:00:5e:10:00:01', 'gateway.lan', 'TP-Link', 'router', [
    port(80, 'http', 'medium', 'HTTP transmits web traffic and session cookies in plain text', 'HTTP/1.0 200 OK'),
    port(443, null, 'medium', 'HTTPS encrypts traffic, but may still host vulnerable web apps'),
  ]),
  device(2, '192.168.1.2', '02:00:5e:10:00:02', 'living-room-tv', 'Samsung', 'tv', [
    port(80, 'http', 'medium', 'HTTP transmits web traffic and session cookies in plain text'),
  ]),
  device(3, '192.168.1.4', '02:00:5e:10:00:04', 'nas.lan', 'Synology', 'server', [
    port(22, 'ssh', 'medium', 'SSH is secure if configured properly, but targeted by brute-force', 'SSH-2.0-OpenSSH_8.9'),
    port(445, null, 'critical', 'SMB is a primary target for ransomware and lateral movement'),
    port(6379, 'redis', 'critical', 'Redis accepts commands without a password', '+PONG'),
  ]),
  device(4, '192.168.1.7', '02:00:5e:10:00:07', 'front-door-cam', 'Hikvision', 'camera', [
    port(23, null, 'critical', 'Telnet sends passwords in plain text'),
    port(80, 'http', 'medium', 'HTTP transmits web traffic and session cookies in plain text'),
  ]),
  device(5, '192.168.1.8', '02:00:5e:10:00:08', 'office-printer', 'HP', 'printer', [
    port(21, 'ftp', 'critical', 'FTP transfers credentials and files in plain text'),
  ]),
  device(6, '192.168.1.11', '02:00:5e:10:00:0b', 'phone', 'Apple', 'phone'),
  device(7, '192.168.1.14', '02:00:5e:10:00:0e', 'work-laptop', 'Dell', 'laptop', [
    port(3389, null, 'high', 'RDP is heavily targeted for brute-force and credential stuffing'),
  ]),
  device(8, '192.168.1.19', '02:00:5e:10:00:13', null, 'Unknown', 'unknown', [], 'up', 1),
  device(9, '192.168.1.22', '02:00:5e:10:00:16', 'tablet', 'Apple', 'phone', [], 'down', 190),
];

let changes = [
  { id: 6, scanId: 12, time: ago(2), type: 'new_host', details: '192.168.1.19' },
  { id: 5, scanId: 12, time: ago(2), type: 'port_opened', details: '192.168.1.4:6379' },
  { id: 4, scanId: 11, time: ago(8), type: 'host_gone', details: '192.168.1.22' },
  { id: 3, scanId: 9, time: ago(20), type: 'port_closed', details: '192.168.1.2:443' },
  { id: 2, scanId: 7, time: ago(32), type: 'port_opened', details: '192.168.1.7:23' },
  { id: 1, scanId: 3, time: ago(56), type: 'new_host', details: '192.168.1.14' },
];

const openPortCount = () =>
  devices.filter((d) => d.status === 'up').reduce((total, d) => total + d.ports.length, 0);

let scans = Array.from({ length: 12 }, (_, index) => {
  const id = 12 - index;
  const hosts = [8, 8, 7, 8, 7, 7, 6, 7, 6, 6, 5, 5][index];
  return {
    id,
    subnet: SUBNET,
    startedAt: ago(2 + index * 6),
    finishedAt: ago(2 + index * 6 - 0.4),
    deviceCount: hosts,
    openPorts: [openPortCount(), 9, 8, 8, 8, 7, 6, 6, 6, 5, 5, 4][index],
  };
});

// ---- fake scanner ---------------------------------------------------------

const listeners = new Set();
let timers = [];
let status = {
  state: 'idle', // idle | scanning | waiting
  mode: null, // once | interval
  intervalSeconds: null,
  nextScanAt: null,
  subnet: SUBNET,
  progress: 0,
  log: [],
};

function emit(patch) {
  status = { ...status, ...patch };
  listeners.forEach((listener) => listener(status));
}

function log(text) {
  emit({ log: [...status.log, { time: new Date().toISOString(), text }].slice(-60) });
}

function clearTimers() {
  timers.forEach(clearTimeout);
  timers = [];
}

function later(ms, fn) {
  timers.push(setTimeout(fn, ms));
}

function runScan() {
  clearTimers();
  const id = scans[0].id + 1;
  const startedAt = new Date().toISOString();
  const up = devices.filter((d) => d.status === 'up');
  emit({ state: 'scanning', progress: 0, nextScanAt: null });
  log(`scan started (run ${id}, subnet ${SUBNET})`);
  later(700, () => {
    emit({ progress: 0.1 });
    log(`found ${up.length} host(s)`);
  });
  up.forEach((d, index) => {
    later(1100 + index * 450, () => {
      emit({ progress: 0.1 + (0.9 * (index + 1)) / up.length });
      log(`${d.ip}: ${d.ports.length} open port(s) [${d.ports.map((p) => p.port).join(', ')}]`);
    });
  });
  later(1500 + up.length * 450, () => {
    const finishedAt = new Date().toISOString();
    scans = [{ id, subnet: SUBNET, startedAt, finishedAt, deviceCount: up.length, openPorts: openPortCount() }, ...scans];
    up.forEach((d) => (d.lastSeen = finishedAt));
    log(`scan finished (run ${id})`);
    if (status.mode === 'interval') {
      const ms = status.intervalSeconds * 1000;
      emit({ state: 'waiting', progress: 1, nextScanAt: Date.now() + ms });
      log(`next scan in ${status.intervalSeconds} s`);
      later(ms, runScan);
    } else {
      emit({ state: 'idle', mode: null, progress: 1 });
    }
  });
}

export const mockApi = {
  async getSnapshot() {
    return { devices: [...devices], scans: [...scans], changes: [...changes] };
  },
  async startScan({ mode, intervalSeconds }) {
    emit({ mode, intervalSeconds: mode === 'interval' ? intervalSeconds : null });
    runScan();
  },
  async stopScan() {
    clearTimers();
    log('scan stopped by user');
    emit({ state: 'idle', mode: null, intervalSeconds: null, nextScanAt: null, progress: 0 });
  },
  subscribe(listener) {
    listeners.add(listener);
    listener(status);
    return () => listeners.delete(listener);
  },
};
