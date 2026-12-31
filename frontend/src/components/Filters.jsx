/** Row of filter buttons. options = [[key, label, count]]. */
export default function Filters({ options, value, onChange, label }) {
  return (
    <div className="filters" role="group" aria-label={label}>
      {options.map(([key, text, count]) => (
        <button key={key} aria-pressed={value === key} onClick={() => onChange(key)}>
          {text} <b>{count}</b>
        </button>
      ))}
    </div>
  );
}
