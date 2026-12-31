/** Two-tone router. Phosphor has no router icon, so this one matches its duotone style. */
export default function RouterIcon({ size = 24, color = 'currentColor', weight, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <rect x="32" y="144" width="192" height="64" rx="12" fill={color} opacity="0.2" stroke="none" />
      <rect x="32" y="144" width="192" height="64" rx="12" />
      <path d="M176 144V104M148 82a40 40 0 0 1 56 0M124 56a74 74 0 0 1 104 0" />
      <circle cx="72" cy="176" r="12" fill={color} stroke="none" />
      <circle cx="112" cy="176" r="12" fill={color} stroke="none" />
    </svg>
  );
}
