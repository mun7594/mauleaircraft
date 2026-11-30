/**
 * Closing section and the page's one real conversion point.
 *
 * The hero's ghost CTA points here, so this has to deliver on it. Both actions
 * are genuine links — `mailto:` and `tel:` work on click — rather than a form
 * that posts nowhere. The addresses themselves are placeholders, like every
 * other figure on the page.
 *
 * No scroll animation. Four sections already hold the page while something
 * resolves; the end of the page should simply arrive.
 */

const DETAILS = [
  { label: 'Based', value: 'Boise, Idaho' },
  { label: 'Registration', value: 'N-NYGS' },
  { label: 'Viewing', value: 'By appointment, seven days' },
]

const EMAIL = 'hello@example.com'
const PHONE = '+1 208 555 0147'

export function Contact() {
  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-white/8 bg-void py-[clamp(5rem,14vh,9rem)]"
    >
      <span className="glow-contact" aria-hidden="true" />

      <div className="content relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.26em] text-ember-400 uppercase">
              Contact
            </p>

            <h2 className="mt-4 max-w-[14ch] font-display text-[clamp(2.6rem,6.4vw,5.2rem)] leading-[0.86] font-extrabold tracking-[-0.02em] text-bone uppercase">
              Come and see it
            </h2>

            <p className="mt-6 max-w-[42ch] text-[0.95rem] leading-[1.6] text-muted md:text-[1.05rem]">
              It is on the field and it flies. Bring your mechanic, bring a
              pre-purchase inspector, take it round the pattern yourself.
            </p>

            <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center md:mt-11 md:gap-4">
          <a
            href={`mailto:${EMAIL}?subject=Maule%20M-7-235%20%C2%B7%20viewing%20enquiry`}
            className="cta-primary inline-flex items-center justify-center gap-3 px-7 py-4 font-mono text-[0.7rem] tracking-[0.18em] text-bone uppercase sm:flex-none md:px-9"
          >
            Arrange a viewing
            <svg
              aria-hidden="true"
              width="13"
              height="13"
              viewBox="0 0 13 13"
              fill="none"
              className="translate-y-px"
            >
              <path
                d="M1 6.5h11M7 1.5l5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="square"
              />
            </svg>
          </a>

          <a
            href={`tel:${PHONE.replace(/\s/g, '')}`}
            className="cta-ghost inline-flex items-center justify-center px-7 py-4 font-mono text-[0.7rem] tracking-[0.18em] text-bone uppercase sm:flex-none md:px-9"
          >
            {PHONE}
          </a>
            </div>
          </div>

          {/* The page opens on this aircraft turning; it should close on it
              too. Rendered from the same model at a hero-like angle, on
              transparency, so the section's glow reads behind it. */}
          <div className="order-first lg:order-last">
            <img
              src="/contact/aircraft.webp"
              alt="The Maule M-7-235 in three-quarter view"
              width={1100}
              height={825}
              loading="lazy"
              decoding="async"
              className="mx-auto block w-full max-w-[32rem] lg:max-w-none"
            />
          </div>
        </div>

        <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/10 pt-7 md:mt-16 md:grid-cols-3 md:gap-x-16">
          {DETAILS.map(({ label, value }) => (
            <div key={label}>
              <dt className="font-mono text-[0.56rem] tracking-[0.2em] text-muted/70 uppercase">
                {label}
              </dt>
              <dd className="mt-2 font-mono text-[0.72rem] tracking-[0.1em] text-bone uppercase">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
