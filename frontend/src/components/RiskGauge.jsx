import clsx from 'clsx'

const RISK_CONFIG = {
  low: {
    label: 'Low Risk',
    color: '#22c55e',
    trackColor: '#dcfce7',
    textClass: 'text-green-600',
    bgClass: 'bg-green-50',
    badgeClass: 'bg-green-100 text-green-700',
  },
  moderate: {
    label: 'Moderate Risk',
    color: '#f59e0b',
    trackColor: '#fef3c7',
    textClass: 'text-amber-600',
    bgClass: 'bg-amber-50',
    badgeClass: 'bg-amber-100 text-amber-700',
  },
  high: {
    label: 'High Risk',
    color: '#ef4444',
    trackColor: '#fee2e2',
    textClass: 'text-red-600',
    bgClass: 'bg-red-50',
    badgeClass: 'bg-red-100 text-red-700',
  },
}

function getRiskCategory(probability) {
  if (probability < 0.35) return 'low'
  if (probability < 0.65) return 'moderate'
  return 'high'
}

/**
 * Semi-circular gauge using pure SVG.
 * @param {number} probability  0–1 float (e.g. 0.72 = 72%)
 * @param {string} [category]   'low'|'moderate'|'high' — inferred if omitted
 */
export default function RiskGauge({ probability = 0.5, category }) {
  const pct = Math.max(0, Math.min(1, probability))
  const riskKey = category || getRiskCategory(pct)
  const config = RISK_CONFIG[riskKey] || RISK_CONFIG.moderate

  // SVG semi-circle parameters
  const cx = 100
  const cy = 100
  const r = 80
  const strokeWidth = 18
  // Arc goes from 180° to 0° (left to right), total = π*r circumference
  const circumference = Math.PI * r        // half circle
  const offset = circumference * (1 - pct) // unfilled portion

  // Zone boundaries (0-35 low, 35-65 moderate, 65-100 high) → normalized
  const lowEnd = 0.35
  const modEnd = 0.65

  return (
    <div className={clsx('rounded-2xl p-6 flex flex-col items-center', config.bgClass)}>
      <svg viewBox="0 0 200 110" className="w-56 h-auto" aria-label={`Risk gauge: ${config.label}`}>
        {/* Background track */}
        <path
          d={`M ${cx - r},${cy} A ${r},${r} 0 0 1 ${cx + r},${cy}`}
          fill="none"
          stroke={config.trackColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Low zone (green) */}
        <path
          d={`M ${cx - r},${cy} A ${r},${r} 0 0 1 ${cx + r},${cy}`}
          fill="none"
          stroke="#86efac"
          strokeWidth={strokeWidth}
          strokeLinecap="butt"
          strokeDasharray={`${circumference * lowEnd} ${circumference * (1 - lowEnd)}`}
          strokeDashoffset="0"
          opacity="0.5"
        />
        {/* Moderate zone (amber) */}
        <path
          d={`M ${cx - r},${cy} A ${r},${r} 0 0 1 ${cx + r},${cy}`}
          fill="none"
          stroke="#fcd34d"
          strokeWidth={strokeWidth}
          strokeLinecap="butt"
          strokeDasharray={`${circumference * (modEnd - lowEnd)} ${circumference * (1 - (modEnd - lowEnd))}`}
          strokeDashoffset={`-${circumference * lowEnd}`}
          opacity="0.5"
        />
        {/* High zone (red) */}
        <path
          d={`M ${cx - r},${cy} A ${r},${r} 0 0 1 ${cx + r},${cy}`}
          fill="none"
          stroke="#fca5a5"
          strokeWidth={strokeWidth}
          strokeLinecap="butt"
          strokeDasharray={`${circumference * (1 - modEnd)} ${circumference * modEnd}`}
          strokeDashoffset={`-${circumference * modEnd}`}
          opacity="0.5"
        />

        {/* Filled arc (animated) */}
        <path
          d={`M ${cx - r},${cy} A ${r},${r} 0 0 1 ${cx + r},${cy}`}
          fill="none"
          stroke={config.color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }}
        />

        {/* Needle */}
        {(() => {
          const angle = Math.PI * pct  // 0 = left, π = right
          const nx = cx - r * Math.cos(angle)
          const ny = cy - r * Math.sin(angle)
          return (
            <g>
              <line
                x1={cx} y1={cy}
                x2={nx} y2={ny}
                stroke={config.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ transition: 'all 1.2s cubic-bezier(0.4,0,0.2,1)' }}
              />
              <circle cx={cx} cy={cy} r="4" fill={config.color} />
            </g>
          )
        })()}

        {/* Center text */}
        <text x={cx} y={cy - 10} textAnchor="middle" className="font-bold" style={{ fontFamily: 'Inter, sans-serif', fontSize: 26, fontWeight: 800, fill: config.color }}>
          {Math.round(pct * 100)}%
        </text>
      </svg>

      {/* Labels */}
      <div className="flex items-center gap-2 mt-1">
        <span className={clsx('badge text-sm font-bold px-4 py-1.5 rounded-full', config.badgeClass)}>
          {config.label}
        </span>
      </div>

      {/* Scale labels */}
      <div className="flex justify-between w-56 mt-1 px-2">
        <span className="text-xs text-green-600 font-semibold">Low</span>
        <span className="text-xs text-amber-600 font-semibold">Moderate</span>
        <span className="text-xs text-red-600 font-semibold">High</span>
      </div>
    </div>
  )
}
