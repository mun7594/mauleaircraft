import { CompareSlider } from './CompareSlider'

/**
 * Deliberately a quiet section. The hero turns an aircraft and the
 * specification ring rotates on scroll; a third scroll-driven panel would start
 * to feel like the page is holding the reader in place. Nothing here pins, and
 * the only interaction is the slider itself.
 */

// Written against what the two photographs actually show. Note the wing is a
// built-up spar-and-rib structure under fabric, not a metal skin — an earlier
// draft claimed metal skinning, which the bare-frame image plainly contradicts.
const FACTS = [
  { label: 'Fuselage', value: 'Welded 4130 steel tube' },
  { label: 'Wing', value: 'Aluminium spar and ribs' },
  { label: 'Covering', value: 'Fabric, doped and painted' },
  { label: 'Gear', value: 'Spring steel, oversized tyres' },
  { label: 'Inspection', value: 'Structure open at recover' },
]

export function Airframe() {
  return (
    <section id="airframe" className="relative border-t border-white/8 bg-void py-[clamp(4rem,12vh,8rem)]">
      <div className="content">
        <p className="font-mono text-[0.62rem] tracking-[0.26em] text-ember-400 uppercase">
          Airframe
        </p>

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2 className="max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.6rem)] leading-[0.88] font-extrabold tracking-[-0.02em] text-bone uppercase">
            Down to the frame
          </h2>
          <p className="max-w-[46ch] text-[0.95rem] leading-[1.6] text-muted lg:text-right">
            Welded tube, aluminium ribs, fabric over the top — the way a backcountry aeroplane
            has always been built. Drag across to see the same airframe finished.
          </p>
        </div>

        <div className="mt-10 md:mt-14">
          <CompareSlider
            before={{
              src: '/airframe/before.webp',
              alt: 'A bare welded steel tube airframe in a hangar, uncovered, with engine, propeller and landing gear fitted',
            }}
            after={{
              src: '/airframe/after.webp',
              alt: 'The same aircraft photographed from the same position once covered and painted, finished in yellow with green trim',
            }}
            beforeLabel="Bare frame"
            afterLabel="Finished"
            hint="Drag"
            start={52}
            // Ratio comes from the component's own CSS, which steps it across
            // breakpoints. See `.compare--responsive`.
            className="compare--responsive"
            ariaLabel="Drag to compare the airframe before and after restoration"
          />
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/10 pt-8 md:mt-12 md:grid-cols-3 lg:grid-cols-5">
          {FACTS.map(({ label, value }) => (
            <div key={label}>
              <dt className="font-mono text-[0.58rem] tracking-[0.2em] text-muted/70 uppercase">
                {label}
              </dt>
              <dd className="mt-2 font-mono text-[0.7rem] leading-[1.5] tracking-[0.08em] text-bone uppercase">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
