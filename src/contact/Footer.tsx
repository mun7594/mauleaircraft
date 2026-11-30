const SECTIONS = [
  { label: 'Specification', href: '#specification' },
  { label: 'Airframe', href: '#airframe' },
  { label: 'Avionics', href: '#avionics' },
  { label: 'Contact', href: '#contact' },
]

const EMAIL = 'hello@example.com'
const PHONE = '+1 208 555 0147'

export function Footer() {
  return (
    <footer className="border-t border-white/8 bg-void">
      <div className="content pt-[clamp(3rem,8vh,5rem)] pb-9">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <a
              href="#top"
              className="group flex items-baseline gap-2.5 font-mono text-[0.78rem] tracking-[0.2em] text-bone uppercase"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 translate-y-px bg-ember-500 transition-colors group-hover:bg-ember-400"
              />
              Maule&nbsp;M-7
            </a>
            <p className="mt-4 max-w-[30ch] text-[0.85rem] leading-[1.6] text-muted">
              1998 M-7-235 Super Rocket. Steel tube, fabric and a 235&nbsp;hp
              Lycoming, kept where the pavement runs out.
            </p>
          </div>

          <nav aria-label="Sections">
            <p className="font-mono text-[0.56rem] tracking-[0.22em] text-muted/60 uppercase">
              Sections
            </p>
            <ul className="mt-4 space-y-2.5">
              {SECTIONS.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="font-mono text-[0.66rem] tracking-[0.16em] text-muted uppercase transition-colors hover:text-bone"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-mono text-[0.56rem] tracking-[0.22em] text-muted/60 uppercase">
              Enquiries
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href={`mailto:${EMAIL}`}
                  className="font-mono text-[0.66rem] tracking-[0.12em] text-muted transition-colors hover:text-bone"
                >
                  {EMAIL}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${PHONE.replace(/\s/g, '')}`}
                  className="font-mono text-[0.66rem] tracking-[0.12em] text-muted transition-colors hover:text-bone"
                >
                  {PHONE}
                </a>
              </li>
              <li className="font-mono text-[0.66rem] tracking-[0.12em] text-muted/70">
                Boise, Idaho
              </li>
            </ul>
          </div>
        </div>

      </div>
    </footer>
  )
}
