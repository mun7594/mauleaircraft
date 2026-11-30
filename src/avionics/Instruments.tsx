/**
 * Four instruments drawn as SVG. Nothing here animates itself — each exposes
 * the parts the section's timeline drives via `data-av` hooks, and renders in
 * its powered-down state so the sequence has somewhere to come up from.
 *
 * All four share a 200x200 viewBox with the face centred on 100,100, so GSAP
 * can rotate anything about `svgOrigin: '100 100'` without per-instrument maths.
 */

const FACE = 'fill-[#0b0b0e]'
const BEZEL = 'stroke-white/15'
const TICK = 'stroke-bone/55'
const TEXT = 'fill-muted font-mono'

function Bezel() {
  return (
    <>
      <circle cx="100" cy="100" r="96" className={`${FACE} ${BEZEL}`} strokeWidth="2" />
      <circle cx="100" cy="100" r="88" className="fill-none stroke-white/8" strokeWidth="1" />
    </>
  )
}

function Hub() {
  return (
    <>
      <circle cx="100" cy="100" r="7" className="fill-[#17171c] stroke-white/25" strokeWidth="1" />
      <circle cx="100" cy="100" r="2.5" className="fill-ember-500" />
    </>
  )
}

/**
 * Needle pointing at 12 o'clock, so a rotation equals the indicated angle.
 * The timeline reads both angles off the element, so the face and the
 * animation cannot drift apart.
 */
function Needle({ to, from, drift }: { to: number; from: number; drift: number }) {
  return (
    <g data-av="needle" data-angle={to} data-from={from} data-drift={drift} className="origin-center">
      <path d="M100 26 L104.5 100 L100 108 L95.5 100 Z" className="fill-bone" />
      <path d="M100 100 L103 100 L100 124 L97 100 Z" className="fill-bone/35" />
    </g>
  )
}

type Tick = { angle: number; major: boolean; text?: string }

function ticksFor(
  min: number,
  max: number,
  majorStep: number,
  minorStep: number,
  startAngle: number,
  sweep: number,
  label: (v: number) => string,
): Tick[] {
  const out: Tick[] = []
  const span = max - min
  // `max` is excluded when the sweep closes a full circle — 0 and 10 on an
  // altimeter are the same mark, and drawing both doubles the stroke.
  const closed = sweep >= 360
  for (let v = min; closed ? v < max : v <= max + 1e-9; v += minorStep) {
    const major = Math.abs(v / majorStep - Math.round(v / majorStep)) < 1e-9
    out.push({
      angle: startAngle + ((v - min) / span) * sweep,
      major,
      text: major ? label(v) : undefined,
    })
  }
  return out
}

type DialProps = {
  caption: string
  unit: string
  min: number
  max: number
  /** The indication the needle settles at. */
  value: number
  majorStep: number
  minorStep: number
  startAngle?: number
  sweep?: number
  label?: (v: number) => string
  /** Degrees the needle wanders either side of its indication once live. */
  drift?: number
}

/** Airspeed and altimeter: a fixed face with one rotating needle. */
export function Dial({
  caption,
  unit,
  min,
  max,
  value,
  majorStep,
  minorStep,
  startAngle = -135,
  sweep = 270,
  label = (v) => String(v),
  drift = 6,
}: DialProps) {
  const ticks = ticksFor(min, max, majorStep, minorStep, startAngle, sweep, label)
  const to = startAngle + ((value - min) / (max - min)) * sweep

  return (
    <InstrumentFrame caption={caption} unit={unit}>
      <Bezel />
      {ticks.map((t, i) => {
        const len = t.major ? 14 : 7
        return (
          <g key={i} transform={`rotate(${t.angle} 100 100)`}>
            <line
              x1="100"
              y1="16"
              x2="100"
              y2={16 + len}
              className={TICK}
              strokeWidth={t.major ? 2.5 : 1.2}
            />
            {t.text !== undefined && (
              <text
                x="100"
                y="48"
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="15"
                className={TEXT}
                transform={`rotate(${-t.angle} 100 48)`}
              >
                {t.text}
              </text>
            )}
          </g>
        )
      })}
      <Needle to={to} from={startAngle} drift={drift} />
      <Hub />
    </InstrumentFrame>
  )
}

/** Attitude indicator: the horizon moves, the aircraft symbol does not. */
export function Attitude({ caption, unit }: { caption: string; unit: string }) {
  return (
    <InstrumentFrame caption={caption} unit={unit}>
      <defs>
        <clipPath id="ai-clip">
          <circle cx="100" cy="100" r="86" />
        </clipPath>
      </defs>

      <circle cx="100" cy="100" r="96" className={`${FACE} ${BEZEL}`} strokeWidth="2" />

      <g clipPath="url(#ai-clip)">
        {/* Oversized so it never runs out of sky or ground while it settles. */}
        <g data-av="horizon">
          <rect x="-120" y="-180" width="440" height="280" className="fill-[#1b2838]" />
          <rect x="-120" y="100" width="440" height="280" className="fill-[#2a1d16]" />
          <line x1="-120" y1="100" x2="320" y2="100" className="stroke-bone/70" strokeWidth="2" />
          {[-20, -10, 10, 20].map((p) => (
            <line
              key={p}
              x1={p % 20 === 0 ? 76 : 86}
              y1={100 + p * 2.2}
              x2={p % 20 === 0 ? 124 : 114}
              y2={100 + p * 2.2}
              className="stroke-bone/40"
              strokeWidth="1.5"
            />
          ))}
        </g>
      </g>

      {/* Fixed aircraft reference. */}
      <path d="M62 100 L88 100 M112 100 L138 100" className="stroke-ember-500" strokeWidth="3" strokeLinecap="square" />
      <circle cx="100" cy="100" r="3" className="fill-ember-500" />
      <path d="M100 22 L94 34 L106 34 Z" className="fill-bone/70" />
    </InstrumentFrame>
  )
}

/** Heading indicator: the card rotates, the lubber line stays put. */
export function Heading({ caption, unit }: { caption: string; unit: string }) {
  const cardinals = [
    { a: 0, t: 'N' },
    { a: 45, t: '3' },
    { a: 90, t: 'E' },
    { a: 135, t: '12' },
    { a: 180, t: 'S' },
    { a: 225, t: '21' },
    { a: 270, t: 'W' },
    { a: 315, t: '30' },
  ]

  return (
    <InstrumentFrame caption={caption} unit={unit}>
      <Bezel />
      <g data-av="card">
        {Array.from({ length: 36 }, (_, i) => i * 10).map((a) => (
          <line
            key={a}
            x1="100"
            y1="16"
            x2="100"
            y2={a % 30 === 0 ? 30 : 23}
            className={TICK}
            strokeWidth={a % 30 === 0 ? 2.5 : 1.2}
            transform={`rotate(${a} 100 100)`}
          />
        ))}
        {cardinals.map(({ a, t }) => (
          <text
            key={a}
            x="100"
            y="48"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={t.length === 1 ? 19 : 15}
            className={t.length === 1 ? 'fill-bone/80 font-mono' : TEXT}
            transform={`rotate(${a} 100 100)`}
          >
            {t}
          </text>
        ))}
      </g>

      {/* Lubber line and aircraft symbol, both fixed. */}
      <path d="M100 8 L94 20 L106 20 Z" className="fill-ember-500" />
      <path
        d="M100 78 L100 128 M80 108 L120 108 M90 124 L110 124"
        className="stroke-bone/70"
        strokeWidth="2.5"
        strokeLinecap="square"
      />
    </InstrumentFrame>
  )
}

function InstrumentFrame({
  caption,
  unit,
  children,
}: {
  caption: string
  unit: string
  children: React.ReactNode
}) {
  return (
    <figure className="flex flex-col items-center">
      <svg viewBox="0 0 200 200" className="w-full max-w-[13rem]" role="img" aria-label={`${caption} indicator`}>
        {children}
      </svg>
      <figcaption className="mt-3 text-center">
        <p className="font-mono text-[0.58rem] tracking-[0.2em] text-bone uppercase">{caption}</p>
        <p className="mt-1 font-mono text-[0.52rem] tracking-[0.18em] text-muted/70 uppercase">{unit}</p>
      </figcaption>
    </figure>
  )
}
