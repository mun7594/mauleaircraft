/**
 * Slow scope for the contact column.
 *
 * Deliberately quiet — it sits next to the primary CTA, so it should be the
 * second thing noticed, not the first. One sweep every five seconds, one
 * contact, nothing else moving.
 *
 * The sweep and the blip are both CSS animations sharing one period, so the
 * flash lands exactly as the sweep crosses the field without anything syncing
 * them at runtime. See `.radar` in index.css.
 */

/** Degrees from twelve o'clock. Must match `--radar-bearing` in the CSS. */
const BEARING = 54
/** Fraction of the scope radius the field sits at. */
const RANGE = 0.58

const C = 100
const R = 92

const rad = (BEARING * Math.PI) / 180
const blipX = C + R * RANGE * Math.sin(rad)
const blipY = C - R * RANGE * Math.cos(rad)

const CARDINALS = [
  { a: 0, t: 'N' },
  { a: 90, t: 'E' },
  { a: 180, t: 'S' },
  { a: 270, t: 'W' },
]

export function Radar({ label = 'KBOI' }: { label?: string }) {
  return (
    <div className="radar mx-auto w-full max-w-[24rem]">
      {/* Grid underneath, sweep over it, contact on top — so the blip stays
          readable when the sweep washes across it. */}
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle cx={C} cy={C} r={R} className="fill-[#0b0b0e]/60 stroke-white/12" strokeWidth="1" />
        {[0.25, 0.5, 0.75].map((f) => (
          <circle key={f} cx={C} cy={C} r={R * f} className="fill-none stroke-white/8" strokeWidth="1" />
        ))}

        <line x1={C - R} y1={C} x2={C + R} y2={C} className="stroke-white/8" strokeWidth="1" />
        <line x1={C} y1={C - R} x2={C} y2={C + R} className="stroke-white/8" strokeWidth="1" />

        {Array.from({ length: 24 }, (_, i) => i * 15).map((a) => (
          <line
            key={a}
            x1={C}
            y1={C - R}
            x2={C}
            y2={C - R + (a % 90 === 0 ? 9 : 5)}
            className="stroke-bone/30"
            strokeWidth={a % 90 === 0 ? 1.6 : 1}
            transform={`rotate(${a} ${C} ${C})`}
          />
        ))}

        {CARDINALS.map(({ a, t }) => {
          const r2 = (a * Math.PI) / 180
          return (
            <text
              key={t}
              x={C + (R - 20) * Math.sin(r2)}
              y={C - (R - 20) * Math.cos(r2)}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="9"
              className="fill-muted/60 font-mono"
            >
              {t}
            </text>
          )
        })}
      </svg>

      <span className="radar__sweep" aria-hidden="true" />

      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" role="img" aria-label={`Scope showing the field at ${label}`}>
        <circle className="radar__ping fill-none stroke-ember-400" strokeWidth="1.2" cx={blipX} cy={blipY} r="6" />
        <circle className="radar__blip fill-ember-500" cx={blipX} cy={blipY} r="3.4" />
        <text
          x={blipX + 10}
          y={blipY - 7}
          fontSize="8"
          className="fill-bone/80 font-mono tracking-[0.14em]"
        >
          {label}
        </text>
        <circle cx={C} cy={C} r="2" className="fill-bone/40" />
      </svg>
    </div>
  )
}
