import { useEffect, useRef, useState } from 'react';
import { COLORS, nameOf, worstLevel } from '../lib/data';
import { deviceIcon } from '../lib/icons';

// Devices sit on rings around the router. A link only means "on this subnet":
// we never measure whether one device can reach another.
const RING_SIZES = [10, 18, 26, 34, 42, 50, 58, 66];

/** Positions in pixels. The rings use the space there is; only a map that does not fit is shrunk. */
function layout(devices, box) {
  const hub = devices.find((d) => d.type === 'router');
  const rest = devices.filter((d) => d !== hub);
  const groups = [];
  for (let used = 0; used < rest.length; used += groups.at(-1).length) {
    groups.push(rest.slice(used, used + (RING_SIZES[groups.length] ?? 74)));
  }
  const extra = Math.max(groups.length - 1, 0);
  const ry = Math.max(box.height / 2 - 58, 105 + extra * 80);
  const rx = Math.max(Math.min(box.width / 2 - 70, ry * 2.4), 150 + extra * 110);
  const rings = groups.map((_, i) => {
    const share = (i + 1.5) / (groups.length + 0.5);
    return { rx: rx * share, ry: ry * share };
  });
  const nodes = groups.flatMap((members, ring) =>
    members.map((device, i) => {
      const angle = ((i + (ring % 2) / 2) / members.length) * Math.PI * 2 - Math.PI / 2;
      return { device, x: Math.cos(angle) * rings[ring].rx, y: Math.sin(angle) * rings[ring].ry };
    }),
  );
  return { hub, nodes, rings, width: Math.max(box.width, rx * 2 + 140), height: Math.max(box.height, ry * 2 + 116) };
}

function Node({ device, x, y, hub, onSelect }) {
  const Icon = deviceIcon(device.type);
  const level = worstLevel(device);
  const size = hub ? 46 : 36;
  const above = y < -20;
  const labelY = above ? -size / 2 - 20 : size / 2 + 15;
  const label = nameOf(device);
  const open = () => onSelect(device);
  return (
    <g
      className={`node ${device.status}`}
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-label={`${label}, ${device.ip}, ${level ? `highest risk ${level}` : 'no open ports'}`}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      }}
    >
      <title>{`${label} (${device.ip})`}</title>
      <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * 0.22} />
      <Icon x={-size * 0.29} y={-size * 0.29} size={size * 0.58} color="#f5f5f7" />
      {level && <circle cx={size / 2 - 2} cy={-size / 2 + 2} r="4.5" fill={COLORS[level]} />}
      <text y={labelY}>{label.length > 18 ? `${label.slice(0, 17)}…` : label}</text>
      <text y={labelY + 14} className="ip">
        {device.ip}
      </text>
    </g>
  );
}

/** Size of an element in pixels, kept up to date. */
function useSize(ref) {
  const [size, setSize] = useState({ width: 600, height: 400 });
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect: box }]) => box.height && setSize({ width: box.width, height: box.height }));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

export default function NetworkMap({ devices, scanning, onSelect }) {
  const svg = useRef(null);
  const { hub, nodes, rings, width, height } = layout(devices, useSize(svg));
  return (
    <svg ref={svg} className={`map ${scanning ? 'scanning' : ''}`} viewBox={`${-width / 2} ${-height / 2} ${width} ${height}`} role="group" aria-label="Network map">
      {rings.map((ring) => (
        <ellipse key={ring.rx} {...ring} />
      ))}
      {nodes.map(({ device, x, y }) => (
        <line key={device.id} className={device.status} x1="0" y1="0" x2={x} y2={y} />
      ))}
      {nodes.map((node) => (
        <Node key={node.device.id} {...node} onSelect={onSelect} />
      ))}
      {hub && <Node device={hub} x={0} y={0} hub onSelect={onSelect} />}
    </svg>
  );
}
