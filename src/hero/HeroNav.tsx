const LINKS = [
  { label: 'Specification', href: '#specification' },
  { label: 'Airframe', href: '#airframe' },
  { label: 'Avionics', href: '#avionics' },
  { label: 'Contact', href: '#contact' },
]

export function HeroNav() {
  return (
    <header className="absolute inset-x-0 top-0 z-40 pt-6 md:pt-8">
      <nav className="content flex items-center justify-between gap-6">
        <a
          href="#top"
          className="group flex items-baseline gap-2.5 font-mono text-[0.72rem] tracking-[0.2em] text-bone uppercase"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 translate-y-px bg-ember-500 transition-colors group-hover:bg-ember-400"
          />
          Maule&nbsp;M-7
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {LINKS.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                className="relative font-mono text-[0.7rem] tracking-[0.18em] text-muted uppercase transition-colors hover:text-bone after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-ember-500 after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#contact"
          className="font-mono text-[0.7rem] tracking-[0.18em] text-bone uppercase md:hidden"
        >
          Contact
        </a>
      </nav>
    </header>
  )
}
