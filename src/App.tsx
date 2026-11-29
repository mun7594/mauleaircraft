import { Hero } from './hero/Hero'
import { Specification } from './specs/Specification'

export default function App() {
  return (
    <main>
      <Hero />
      <Specification />

      <footer className="border-t border-white/8 bg-void py-8">
        <div className="content flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[0.6rem] tracking-[0.2em] text-muted/70 uppercase">
            Concept piece · Figures are placeholders
          </p>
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
