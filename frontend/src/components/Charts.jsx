// Chart animation is off on purpose: a running scan re-renders often, which would keep restarting it.
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const GREYS = ['#f5f5f7', '#c7c7cc', '#98989d', '#747478', '#58585c', '#434346', '#333336', '#28282a'];
const AXIS = { tick: { fill: '#98989d', fontSize: 11 }, tickLine: false, axisLine: false };
const TOOLTIP = {
  contentStyle: { background: '#1c1c1e', border: '1px solid #3a3a3c', borderRadius: 8, fontSize: 12 },
  itemStyle: { color: '#f5f5f7' },
  labelStyle: { color: '#aeaeb2' },
};

const polar = (cx, cy, radius, degrees) => {
  const angle = (degrees * Math.PI) / 180;
  return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
};

/** Tick marks from `start` across `sweep` degrees; the first `share` of them are lit. */
function Ticks({ cx, cy, inner, outer, start, sweep, count, share, color }) {
  const lit = share > 0 ? Math.max(1, Math.round(share * count)) : 0;
  return Array.from({ length: count }, (_, i) => {
    const degrees = start + (sweep * i) / (sweep === 360 ? count : count - 1);
    const [x1, y1] = polar(cx, cy, inner, degrees);
    const [x2, y2] = polar(cx, cy, outer, degrees);
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i < lit ? color : '#333336'} strokeWidth="2.6" strokeLinecap="round" />;
  });
}

/** Half-circle gauge: `value` out of `total`. */
export function Gauge({ value, total, color, caption }) {
  const share = total ? value / total : 0;
  const [x, y] = polar(110, 108, 58, 180 + share * 180);
  return (
    <figure className="gauge">
      <svg viewBox="0 0 220 122" role="img" aria-label={`${value} of ${total} ${caption}`}>
        <Ticks cx={110} cy={108} inner={76} outer={98} start={180} sweep={180} count={41} share={share} color={color} />
        <line x1="110" y1="108" x2={x} y2={y} stroke="#f5f5f7" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="110" cy="108" r="7" fill="#f5f5f7" />
      </svg>
      <figcaption>
        <strong>
          {value} <small>of {total}</small>
        </strong>
        {caption}
      </figcaption>
    </figure>
  );
}

/** Full ring with a number in the middle. */
export function Ring({ value, total, color, label, onClick }) {
  return (
    <button className="ring" onClick={onClick} aria-label={`${label}: ${value} of ${total} open ports`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <Ticks cx={50} cy={50} inner={37} outer={46} start={-90} sweep={360} count={40} share={total ? value / total : 0} color={color} />
        <text x="50" y="59">
          {value}
        </text>
      </svg>
      <span>{label}</span>
    </button>
  );
}

/** Donut with a legend. data = [{ name, value }]. */
export function Donut({ data, unit }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  return (
    <div className="donut">
      <div>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="98%" paddingAngle={3} cornerRadius={3} stroke="none" isAnimationActive={false}>
              {data.map((d, i) => (
                <Cell key={d.name} fill={GREYS[i % GREYS.length]} />
              ))}
            </Pie>
            <Tooltip {...TOOLTIP} />
          </PieChart>
        </ResponsiveContainer>
        <p>
          <strong>{total}</strong>
          {unit}
        </p>
      </div>
      <ul>
        {data.map((d, i) => (
          <li key={d.name}>
            <i style={{ background: GREYS[i % GREYS.length] }} />
            {d.name}
            <b>{d.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal bars. data = [{ name, value, color }]. */
export function Bars({ data, unit }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="bars">
      {data.map((d) => (
        <li key={d.name}>
          <span>{d.name}</span>
          <div>
            <i style={{ width: `${(d.value / max) * 100}%`, '--c': d.color }} />
          </div>
          <b aria-label={`${d.value} ${unit}`}>{d.value}</b>
        </li>
      ))}
    </ul>
  );
}

const trendData = (scans) =>
  scans
    .slice(0, 24)
    .reverse()
    .map((s) => ({ run: `#${s.id}`, Devices: s.deviceCount, 'Open ports': s.openPorts }));

/** Devices and open ports for recent scans. */
export function Trend({ scans }) {
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trendData(scans)} margin={{ top: 6, right: 6, left: -28, bottom: 0 }}>
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f5f5f7" stopOpacity="0.32" />
              <stop offset="1" stopColor="#f5f5f7" stopOpacity="0" />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#262628" vertical={false} />
          <XAxis dataKey="run" {...AXIS} minTickGap={16} />
          <YAxis allowDecimals={false} {...AXIS} />
          <Tooltip {...TOOLTIP} />
          <Area type="monotone" dataKey="Open ports" stroke="#f5f5f7" strokeWidth={2} fill="url(#trend-fill)" isAnimationActive={false} />
          <Area type="monotone" dataKey="Devices" stroke="#8e8e93" strokeWidth={2} strokeDasharray="4 4" fill="none" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrendLegend() {
  return (
    <p className="trend-legend">
      <i /> Open ports <i /> Devices
    </p>
  );
}

/** How many changes of each type were recorded. data = [{ name, value }]. */
export function ChangeBars({ data }) {
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 6, left: -28, bottom: 0 }}>
          <CartesianGrid stroke="#262628" vertical={false} />
          <XAxis dataKey="name" {...AXIS} />
          <YAxis allowDecimals={false} {...AXIS} />
          <Tooltip {...TOOLTIP} cursor={{ fill: '#ffffff0a' }} />
          <Bar dataKey="value" name="Changes" fill="#c7c7cc" radius={[5, 5, 0, 0]} maxBarSize={46} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
