import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferGeometry,
  Color,
  type DirectionalLight,
  Float32BufferAttribute,
  type Fog,
  type Group,
  type HemisphereLight,
  MathUtils,
  type Mesh,
  type PointsMaterial,
  Vector3,
} from 'three'
import { advanceTime, getDarkness, getSkyColors, getSunAngle, getTotalHours } from './dayCycle'
import { updateTime } from './gameState'
import { createRandom } from './random'

const MAX_FRAME_TIME = 0.1 // seconds, so time doesn't jump after a pause

const SUN_INTENSITY = 2.6
const MOON_INTENSITY = 0.55
const SUN_COLOR = new Color('#ffd3b0')
const LOW_SUN_COLOR = new Color('#ff7a4a')
const MOON_COLOR = new Color('#9db4ff')

const LIGHT_DISTANCE = 80
const SKY_DISTANCE = 140
const STAR_COUNT = 900
const PATH_TILT = 0.45 // leans the sun's path south, so noon still has shadows

function createStars() {
  const random = createRandom(7)
  const positions: number[] = []
  for (let i = 0; i < STAR_COUNT; i++) {
    const angle = random() * Math.PI * 2
    const height = random()
    const radius = Math.sqrt(1 - height * height)
    positions.push(
      Math.cos(angle) * radius * SKY_DISTANCE,
      height * SKY_DISTANCE,
      Math.sin(angle) * radius * SKY_DISTANCE,
    )
  }
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3))
}

export function Sky() {
  const skyRef = useRef<Color>(null)
  const fogRef = useRef<Fog>(null)
  const ambientRef = useRef<HemisphereLight>(null)
  const lightRef = useRef<DirectionalLight>(null)
  const domeRef = useRef<Group>(null)
  const sunRef = useRef<Mesh>(null)
  const moonRef = useRef<Mesh>(null)
  const starsRef = useRef<PointsMaterial>(null)
  const sunDirection = useRef(new Vector3())
  const [starGeometry] = useState(createStars)

  useFrame(({ camera }, frameTime) => {
    advanceTime(Math.min(frameTime, MAX_FRAME_TIME))
    const now = getTotalHours()
    updateTime(now)

    const colors = getSkyColors(now)
    skyRef.current?.copy(colors.sky)
    if (fogRef.current) {
      fogRef.current.color.copy(colors.sky)
      fogRef.current.near = colors.fogNear
      fogRef.current.far = colors.fogFar
    }
    if (ambientRef.current) {
      ambientRef.current.color.copy(colors.ambient)
      ambientRef.current.intensity = colors.ambientIntensity
    }

    const angle = getSunAngle(now)
    const height = Math.sin(angle)
    const direction = sunDirection.current.set(Math.cos(angle), height, PATH_TILT).normalize()
    sunRef.current?.position.copy(direction).multiplyScalar(SKY_DISTANCE)
    moonRef.current?.position
      .set(-direction.x, -direction.y, direction.z)
      .multiplyScalar(SKY_DISTANCE)

    // One light is shared by the sun and moon. Its strength is zero at the
    // moment it swaps between them, so the change can't be seen.
    const light = lightRef.current
    if (light) {
      const isSun = height >= 0
      const strength = MathUtils.smoothstep(Math.abs(height), 0, 0.2)
      light.intensity = strength * (isSun ? SUN_INTENSITY : MOON_INTENSITY)
      if (isSun) light.color.lerpColors(LOW_SUN_COLOR, SUN_COLOR, MathUtils.smoothstep(height, 0, 0.5))
      else light.color.copy(MOON_COLOR)
      light.position.copy(direction)
      if (!isSun) light.position.set(-direction.x, -direction.y, direction.z)
      light.position.multiplyScalar(LIGHT_DISTANCE)
    }

    if (starsRef.current) starsRef.current.opacity = getDarkness(now)
    domeRef.current?.position.copy(camera.position)
  })

  return (
    <>
      {/* Placeholder values: the real ones are set on every frame */}
      <color ref={skyRef} attach="background" args={['black']} />
      <fog ref={fogRef} attach="fog" args={['black']} />
      <hemisphereLight ref={ambientRef} groundColor="#5a4a42" />
      <directionalLight
        ref={lightRef}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-57}
        shadow-camera-right={57}
        shadow-camera-top={57}
        shadow-camera-bottom={-57}
        shadow-camera-far={150}
        shadow-normalBias={0.05}
      />

      {/* Moves with the camera, so the sky always looks far away */}
      <group ref={domeRef}>
        <mesh ref={sunRef}>
          <sphereGeometry args={[6, 32, 16]} />
          <meshBasicMaterial color="#ffe9c9" fog={false} />
        </mesh>
        <mesh ref={moonRef}>
          <sphereGeometry args={[4, 32, 16]} />
          <meshBasicMaterial color="#dfe6ff" fog={false} />
        </mesh>
        <points geometry={starGeometry}>
          <pointsMaterial
            ref={starsRef}
            color="#ffffff"
            size={2}
            sizeAttenuation={false}
            transparent
            depthWrite={false}
            fog={false}
          />
        </points>
      </group>
    </>
  )
}
