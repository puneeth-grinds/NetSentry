import { useEffect, useRef, useState } from 'react';
import { COLORS, nameOf, worstLevel } from '../lib/data';
import { deviceIcon } from '../lib/icons';

// Devices sit on rings around the router. A link only means "on this subnet":
// we never measure whether one device can reach another.
const RING_SIZES = [10, 18, 26, 34, 42, 50, 58, 66];

function layout(devices, baseX) {
  const hub = devices.find((d) => d.type === 'router');
  const rest = devices.filter((d) => d !== hub);
  const nodes = [];
  let used = 0;
  let ring = 0;
  while (used < rest.length) {
    const members = rest.slice(used, used + (RING_SIZES[ring] ?? 74));
    const rx = baseX + ring * 120;
    const ry = 165 + ring * 95;
    members.forEach((device, i) => {
      const angle = ((i + (ring % 2) / 2) / members.length) * Math.PI * 2 - Math.PI / 2;
      nodes.push({ device, x: Math.cos(angle) * rx, y: Math.sin(angle) * ry });
    });
    used += members.length;
    ring += 1;
  }
  const outer = Math.max(ring - 1, 0);
  return { hub, nodes, width: baseX * 2 + 150 + outer * 240, height: 470 + outer * 190, rings: Math.max(ring, 1) };
}

function Node({ device, x, y, hub, onSelect }) {
  const Icon = deviceIcon(device.type);
  const level = worstLevel(device);
  const size = hub ? 66 : 50;
  const above = y < -20;
  const labelY = above ? -size / 2 - 22 : size / 2 + 17;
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
      <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * 0.3} />
      <Icon x={-size * 0.29} y={-size * 0.29} size={size * 0.58} weight="duotone" color="#f5f5f7" />
      {level && <circle cx={size / 2 - 3} cy={-size / 2 + 3} r="7" fill={COLORS[level]} />}
      <text y={labelY}>{label.length > 18 ? `${label.slice(0, 17)}…` : label}</text>
      <text y={labelY + 14} className="ip">
        {device.ip}
      </text>
    </g>
  );
}

/** Width divided by height of an element, kept up to date. */
function useAspect(ref) {
  const [aspect, setAspect] = useState(1.5);
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect: box }]) => box.height && setAspect(box.width / box.height));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return aspect;
}

export default function NetworkMap({ devices, scanning, onSelect }) {
  const svg = useRef(null);
  // Stretch the rings sideways so the map fills its card, whatever its shape.
  const baseX = Math.min(420, Math.max(210, (470 * useAspect(svg) - 150) / 2));
  const { hub, nodes, width, height, rings } = layout(devices, baseX);
  return (
    <svg ref={svg} className={`map ${scanning ? 'scanning' : ''}`} viewBox={`${-width / 2} ${-height / 2} ${width} ${height}`} role="group" aria-label="Network map">
      {Array.from({ length: rings }, (_, i) => (
        <ellipse key={i} rx={baseX + i * 120} ry={165 + i * 95} />
      ))}
      <ellipse rx={baseX / 2} ry="82" />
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
