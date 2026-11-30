import { Hero } from './hero/Hero'
import { Specification } from './specs/Specification'
import { Airframe } from './airframe/Airframe'
import { AirframeStatement } from './airframe/AirframeStatement'
import { Avionics } from './avionics/Avionics'
import { Contact } from './contact/Contact'
import { SPECS } from './specs/specData'

export default function App() {
  return (
    <main>
      <Hero />
      <Specification />
      <Airframe />
      <AirframeStatement />
      <Avionics />
      <Contact />

      <footer className="border-t border-white/8 bg-void py-8">
        <div className="content flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="font-mono text-[0.6rem] tracking-[0.2em] text-muted/70 uppercase">
              Concept piece · Figures are placeholders
            </p>
            {/* The Unsplash licence does not require attribution. Crediting
                anyway, because shipping someone's photograph unattributed is
                a choice and this is the better one. */}
            <p className="mt-2 font-mono text-[0.6rem] tracking-[0.16em] text-muted/50">
              Specification photography:{' '}
              {SPECS.map((spec, i) => (
                <span key={spec.id}>
                  {i > 0 && ', '}
                  <a
                    className="underline underline-offset-4 transition-colors hover:text-bone"
                    href={`https://unsplash.com/@${spec.credit}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    @{spec.credit}
                  </a>
                </span>
              ))}{' '}
              on Unsplash
            </p>
          </div>
          <p className="font-mono text-[0.6rem] tracking-[0.2em] text-muted/70">
            Aircraft model by{' '}
            <a
              className="text-muted underline underline-offset-4 transition-colors hover:text-bone"
              href="https://sketchfab.com/ismael.tharin"
              target="_blank"
              rel="noreferrer"
            >
              ismael.tharin
            </a>{' '}
            ·{' '}
            <a
              className="text-muted underline underline-offset-4 transition-colors hover:text-bone"
              href="http://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
            >
              CC BY 4.0
            </a>
          </p>
        </div>
      </footer>
    </main>
  )
}
