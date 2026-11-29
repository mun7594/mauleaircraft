export function ScrollCue() {
  return (
    <div
      aria-hidden="true"
      data-hero="cue"
      // Centred: the drag control owns the bottom-left and the sell owns the
      // bottom-right, so the only free ground is between them.
      className="pointer-events-none absolute bottom-9 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-3 md:flex"
    >
      <span className="font-mono text-[0.6rem] tracking-[0.24em] text-muted/70 uppercase">
        Scroll
      </span>
      <span className="relative block h-12 w-px overflow-hidden bg-white/12">
        <span className="absolute inset-x-0 top-0 block h-4 animate-[cue_2.2s_ease-in-out_infinite] bg-ember-500" />
      </span>
    </div>
  )
}
