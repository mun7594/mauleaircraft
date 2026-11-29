import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ACESFilmicToneMapping } from 'three'
import { Aircraft } from './Aircraft'
import { Stage } from './Stage'
import { Rig } from './Rig'
import { CAMERA, isCoarsePointer } from './heroState'

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGL2RenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

/**
 * Shown while the GLB streams, and permanently if WebGL is unavailable or the
 * model fails to load. This is a capability fallback, not a mobile fallback —
 * live 3D runs on phones.
 */
function CanvasFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
      <div className="h-px w-40 animate-pulse bg-gradient-to-r from-transparent via-ember-500 to-transparent" />
    </div>
  )
}

export function HeroCanvas({ onReady }: { onReady: () => void }) {
  const [webgl, setWebgl] = useState<boolean | null>(null)

  useEffect(() => {
    const ok = supportsWebGL()
    setWebgl(ok)
    if (!ok) onReady()
  }, [onReady])

  if (webgl === false) return <CanvasFallback />
  if (webgl === null) return null

  return (
    <Canvas
      // Phones report a device pixel ratio of 3. Rendering at 3x is nine times
      // the pixels of 1x, and that — not triangle count — is where mobile GPUs fail.
      dpr={[1, isCoarsePointer() ? 1.5 : 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.15
      }}
      camera={{ fov: CAMERA.fov, near: 0.1, far: 60, position: [2, 1, 3] }}
      // The canvas spans the viewport and must never swallow clicks meant for
      // the CTAs sitting above it, or text selection on the title below it.
      style={{ pointerEvents: 'none' }}
    >
      <Suspense fallback={null}>
        <Stage />
        <Aircraft />
        <Ready onReady={onReady} />
      </Suspense>
      <Rig />
    </Canvas>
  )
}

/** Fires once the Suspense boundary resolves, i.e. the GLB is decoded and in the scene. */
function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady()
  }, [onReady])
  return null
}
