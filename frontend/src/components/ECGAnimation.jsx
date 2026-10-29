import clsx from 'clsx'

/**
 * Animated SVG ECG waveform component.
 * Uses a realistic PQRST shape and pure CSS stroke-dashoffset animation.
 */
export default function ECGAnimation({ className = '', color = '#14b8a6', bgColor = 'transparent' }) {
  // PQRST path: P wave, QRS complex (sharp spike), T wave
  const ecgPath = `
    M0,50
    L30,50
    Q35,50 36,47
    Q37,44 38,50
    L48,50
    Q50,50 51,46
    Q52,42 53,50
    L55,50
    Q56,50 57,28
    Q58,6 59,50
    Q60,70 61,50
    Q62,50 63,52
    Q64,54 65,53
    Q68,50 70,50
    Q72,50 73,44
    Q76,38 79,44
    Q82,50 84,50
    L120,50
  `.trim()

  return (
    <div className={clsx('relative overflow-hidden', className)}>
      <svg
        viewBox="0 0 120 100"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        style={{ background: bgColor }}
      >
        {/* Grid lines (subtle) */}
        <defs>
          <pattern id="ecgGrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.2" strokeOpacity="0.15" />
          </pattern>
          <linearGradient id="ecgFade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0" />
            <stop offset="10%" stopColor={color} stopOpacity="1" />
            <stop offset="85%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="120" height="100" fill="url(#ecgGrid)" className="text-teal-400" />

        {/* Glowing duplicate for depth */}
        <path
          d={ecgPath}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeOpacity="0.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="blur(4px)"
          className="ecg-line"
        />

        {/* Main ECG line */}
        <path
          d={ecgPath}
          fill="none"
          stroke="url(#ecgFade)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ecg-line"
        />

        {/* Blinking dot at the "tip" of QRS */}
        <circle cx="59" cy="6" r="2" fill={color} opacity="0.9">
          <animate attributeName="opacity" values="0.9;0.1;0.9" dur="1.5s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  )
}
