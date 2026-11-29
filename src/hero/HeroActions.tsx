import { DragControl } from './DragControl'

const STATS = [
  { label: 'Total time', value: '2,340 TTAF' },
  { label: 'Engine', value: 'Factory reman 2019' },
  { label: 'Based', value: 'Boise, ID' },
]

/**
 * Layer 2 — in front of the canvas, so no wing ever cuts across a control.
 *
 * Desktop splits the bottom band: drag affordance left, the sell on the right.
 * Putting the copy right also means it can never collide with the headline,
 * which owns the left column — no padding guesswork between the two layers.
 */
export function HeroActions() {
  return (
    <div className="absolute inset-x-0 bottom-0 z-30">
      <div className="content flex flex-col gap-8 pb-6 md:flex-row md:items-end md:justify-between md:gap-12 md:pb-9">
        {/* Left column, desktop only — phones get the aircraft band instead. */}
        <div className="hidden md:block">
          <DragControl />
        </div>

        <div className="md:max-w-[30rem] md:text-right">
          <p
            data-hero="subtitle"
            className="max-w-[34ch] text-[0.88rem] leading-[1.55] text-muted md:ml-auto md:text-[1.02rem] md:leading-[1.6]"
          >
            235&nbsp;hp Lycoming. 1,180&nbsp;ft takeoff roll. Lands on gravel, grass, and
            whatever else you find.
          </p>

          {/* Stacked full-width on phones. Side by side, these labels wrap
              mid-phrase at 375px. */}
          <div
            data-hero="cta"
            className="mt-5 flex flex-col items-stretch gap-2.5 sm:flex-row sm:flex-wrap sm:items-center md:mt-7 md:justify-end md:gap-3"
          >
            <a
              href="#specification"
              className="cta-primary inline-flex items-center justify-center gap-3 px-6 py-3.5 font-mono text-[0.68rem] tracking-[0.16em] text-bone uppercase sm:flex-none md:px-7 md:py-4 md:text-[0.72rem] md:tracking-[0.18em]"
            >
              View full spec
              <svg
                aria-hidden="true"
                width="13"
                height="13"
                viewBox="0 0 13 13"
                fill="none"
                className="translate-y-px"
              >
                <path
                  d="M6.5 1v11M1.5 7l5 5 5-5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="square"
                />
              </svg>
            </a>

            <a
              href="#contact"
              className="cta-ghost inline-flex items-center justify-center px-6 py-3.5 font-mono text-[0.68rem] tracking-[0.16em] text-bone uppercase sm:flex-none md:px-7 md:py-4 md:text-[0.72rem] md:tracking-[0.18em]"
            >
              Request a viewing
            </a>
          </div>

          {/* Phones get the values only. The labels are the first thing to go —
              812px of height does not pay for them. */}
          <dl
            data-hero="stats"
            className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4 md:mt-8 md:justify-end md:gap-x-10 md:gap-y-4 md:pt-5"
          >
            {STATS.map(({ label, value }) => (
              <div key={label} className="md:text-right">
                <dt className="hidden font-mono text-[0.58rem] tracking-[0.2em] text-muted/70 uppercase md:block">
                  {label}
                </dt>
                <dd className="font-mono text-[0.66rem] tracking-[0.12em] text-bone uppercase md:mt-1.5 md:text-[0.74rem] md:tracking-[0.14em]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
