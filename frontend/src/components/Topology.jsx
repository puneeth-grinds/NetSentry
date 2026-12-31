import { DEVICE_ICON, LEVEL_COLOR, worstLevel } from './ui';

const W = 800;
const H = 460;

// Devices placed on a ring around the router. Links show membership of the subnet,
// not measured reachability between devices.
export default function Topology({ devices, scanning, onSelect }) {
  const router = devices.find((d) => d.type === 'router');
  const others = devices.filter((d) => d !== router);
  const nodes = others.map((d, i) => {
    const angle = (i / others.length) * Math.PI * 2 - Math.PI / 2;
    return { device: d, x: W / 2 + Math.cos(angle) * 290, y: H / 2 + Math.sin(angle) * 170 };
  });
  if (router) nodes.push({ device: router, x: W / 2, y: H / 2, hub: true });

  return (
    <svg className={`topology ${scanning ? 'scanning' : ''}`} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Network map">
      {[70, 130, 190].map((r) => (
        <ellipse key={r} cx={W / 2} cy={H / 2} rx={r * 1.7} ry={r} className="orbit" />
      ))}
      {nodes
        .filter((n) => !n.hub)
        .map((n) => (
          <line
            key={n.device.id}
            x1={W / 2}
            y1={H / 2}
            x2={n.x}
            y2={n.y}
            className={`link ${n.device.status}`}
            stroke={worstLevel(n.device) === 'critical' ? LEVEL_COLOR.critical : '#4da3ff'}
          />
        ))}
      {nodes.map(({ device, x, y, hub }) => {
        const Icon = DEVICE_ICON[device.type] ?? DEVICE_ICON.unknown;
        const color = device.ports.length ? LEVEL_COLOR[worstLevel(device)] : '#4da3ff';
        const radius = hub ? 34 : 24;
        const open = () => onSelect(device);
        return (
          <g
            key={device.id}
            transform={`translate(${x} ${y})`}
            className={`node ${device.status}`}
            tabIndex={0}
            role="button"
            aria-label={`${device.hostname ?? device.ip}, ${device.type}`}
            onClick={open}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
          >
            {worstLevel(device) === 'critical' && <circle r={radius} className="pulse" stroke={color} />}
            <circle r={radius} fill="#0a1020" stroke={color} strokeWidth="1.8" />
            <Icon x={-11} y={-11} width={22} height={22} color={color} aria-hidden="true" />
            <text y={radius + 16}>{device.hostname ?? device.type}</text>
            <text y={radius + 30} className="sub">
              {device.ip}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
