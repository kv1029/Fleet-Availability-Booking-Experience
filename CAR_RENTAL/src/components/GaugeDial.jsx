export default function GaugeDial({ value, max, label, unit, color }) {
  const safeMax = max || 100;
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));
  const radius = 40;
  const cx = 54;
  const cy = 54;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75;
  const filledLength = (arcLength * pct) / 100;

  return (
    <div className="gauge-box">
      <svg width="108" height="108" viewBox="0 0 108 108">
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="8"
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(135 ${cx} ${cy})`}
        />
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={color || '#0284c7'}
          strokeWidth="8"
          strokeDasharray={`${filledLength} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(135 ${cx} ${cy})`}
          style={{ transition: 'stroke-dasharray 0.45s ease' }}
        />
        <text x={cx} y={cy + 3} textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="800">
          {value}
        </text>
        <text x={cx} y={cy + 18} textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="600">
          {unit}
        </text>
      </svg>
      <span className="gauge-label">{label}</span>
    </div>
  );
}
