import { Hero } from './hero/Hero'

export default function App() {
  return (
    <main>
      <Hero />

      {/*
        Stub. Sections 2-4 are out of scope for this pass — this exists so the
        primary CTA has a real scroll target rather than a dead link, and so the
        shared content width can be verified across a section boundary.
      */}
      <section
        id="specification"
        className="relative flex min-h-[100dvh] items-center border-t border-white/8 bg-void"
      >
        <div className="content">
          <p className="font-mono text-[0.68rem] tracking-[0.26em] text-ember-400 uppercase">
            Section 02
          </p>
          <h2 className="mt-5 font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.9] font-extrabold tracking-[-0.02em] text-bone uppercase">
            Specification
          </h2>
          <p className="mt-6 max-w-[42ch] text-[1.05rem] leading-[1.6] text-muted">
            Placeholder. Reuses the same <code className="font-mono text-bone">.content</code>{' '}
            container as the hero, so every section starts and ends on the same vertical lines.
          </p>
        </div>
      </section>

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
