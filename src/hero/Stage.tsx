import { useMemo } from 'react'
import { AdditiveBlending, CanvasTexture, DoubleSide } from 'three'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'

/**
 * A soft radial gradient drawn at runtime. Avoids shipping a texture file for
 * what is three lines of canvas work.
 */
function useGlowTexture() {
  return useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0, 'rgba(255, 74, 58, 0.42)')
    g.addColorStop(0.3, 'rgba(225, 29, 42, 0.14)')
    g.addColorStop(1, 'rgba(225, 29, 42, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
    return new CanvasTexture(canvas)
  }, [])
}

/**
 * Sits behind the aircraft in world space, so the fuselage occludes it and it
 * parallaxes with the camera. A CSS gradient can do neither.
 *
 * Kept tight around the airframe on purpose. Everything drawn in the canvas
 * composites *over* the title in layer 0, so a large additive quad would wash
 * the headline pink.
 */
function GlowPlane() {
  const texture = useGlowTexture()
  return (
    <mesh position={[0.12, -0.02, -0.85]} scale={[2.1, 1.35, 1]}>
      <planeGeometry />
      <meshBasicMaterial
        map={texture}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
        side={DoubleSide}
      />
    </mesh>
  )
}

export function Stage() {
  return (
    <>
      <ambientLight intensity={0.5} />

      {/* Hard red key raking the fuselage from camera-left-high. */}
      <directionalLight position={[-3.4, 3.2, 2.2]} intensity={3.4} color="#ff4038" />

      {/* Cool fill from below, separating the belly from the background. */}
      <directionalLight position={[2.6, -1.8, 1.4]} intensity={0.9} color="#4f7bff" />

      {/* Rim from behind, so the wing edges catch light against the void. */}
      <directionalLight position={[1.2, 1.6, -3.4]} intensity={2.1} color="#ff6a5e" />

      {/*
        Reflections for the glossy paint and the glass, generated from these
        lightformers at runtime. No HDR download, no third-party request.
      */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#050506']} />
        <Lightformer intensity={3} color="#ff2d2d" position={[-4, 2, 2]} scale={[8, 8, 1]} />
        <Lightformer intensity={0.6} color="#6f8dff" position={[4, -2, 2]} scale={[6, 6, 1]} />
        <Lightformer intensity={1.2} color="#ffffff" position={[0, 5, -2]} scale={[10, 3, 1]} />
      </Environment>

      <GlowPlane />

      <ContactShadows
        position={[0, -0.62, 0]}
        opacity={0.62}
        scale={6}
        blur={2.6}
        far={1.6}
        resolution={512}
        color="#000000"
      />
    </>
  )
}
