const LINKS = [
  { label: 'Specification', href: '#specification' },
  { label: 'Airframe', href: '#airframe' },
  { label: 'Avionics', href: '#avionics' },
  { label: 'Contact', href: '#contact' },
]

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/8 bg-void">
      {/* The mark is the aircraft head on, rendered as type. Its baked
          background was stripped so it sits transparent on the footer rather
          than as a slightly-wrong dark rectangle — #0B0B0B against #08080A
          shows as a visible box edge. */}
      <div className="content pt-[clamp(3rem,8vh,5rem)]">
        <img
          src="/footer-mark.svg"
          alt=""
          aria-hidden="true"
          width={327.6}
          height={112.2}
          // Full width and dim. The mark draws the aircraft as negative space
          // in a field of characters, so it needs size for the glyphs to
          // resolve — at half this width they mush into grey noise and the
          // silhouette disappears — and low opacity so it reads as texture
          // rather than a bright slab on a dark page.
          className="mx-auto block w-full opacity-40"
        />
      </div>

      <div className="content pt-[clamp(2.5rem,6vh,4rem)] pb-9">
        <div className="flex flex-col gap-7 border-t border-white/10 pt-7 md:flex-row md:items-center md:justify-between">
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

          <nav>
            <ul className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {LINKS.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="font-mono text-[0.62rem] tracking-[0.18em] text-muted uppercase transition-colors hover:text-bone"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-7 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[0.58rem] tracking-[0.2em] text-muted/60 uppercase">
            Concept piece · Figures are placeholders
          </p>
          {/* CC BY 4.0 is an attribution licence — this line is a condition of
              using the model, not a courtesy, so it stays even though the
              optional photography credits have gone. */}
          <p className="font-mono text-[0.58rem] tracking-[0.14em] text-muted/50">
            Model{' '}
            <a
              className="underline underline-offset-4 transition-colors hover:text-muted"
              href="https://sketchfab.com/ismael.tharin"
              target="_blank"
              rel="noreferrer"
            >
              ismael.tharin
            </a>{' '}
            ·{' '}
            <a
              className="underline underline-offset-4 transition-colors hover:text-muted"
              href="http://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
            >
              CC BY 4.0
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
