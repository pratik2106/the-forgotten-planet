import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { type Group, MathUtils, Vector3 } from 'three'
import { clearDistance, moveWithCollisions } from './collision'
import { updateNearby } from './gameState'
import { PLAYER_START } from './map'
import { useControls } from './useControls'

const SPEED = 5.5 // meters per second
const TURN_SPEED = 12 // higher = turns faster
const MAX_FRAME_TIME = 0.1 // seconds, so a slow frame can't cause a huge step

const CAMERA_DISTANCE = 5.5
const CAMERA_TARGET_HEIGHT = 1.6
const CAMERA_RETURN_SPEED = 4 // higher = moves back out faster after an obstacle
const HIDE_EXPLORER_DISTANCE = 1

const START_POSITION = [PLAYER_START.x, 0, PLAYER_START.z] as const
const START_ROTATION = [0, Math.PI, 0] as const // back to the camera

export function Explorer() {
  const groupRef = useRef<Group>(null)
  const cameraDistance = useRef(CAMERA_DISTANCE)
  const target = useRef(new Vector3())
  const direction = useRef(new Vector3())
  const controlsRef = useControls()

  useFrame(({ camera }, frameTime) => {
    const group = groupRef.current
    const controls = controlsRef.current
    if (!group || !controls) return

    const delta = Math.min(frameTime, MAX_FRAME_TIME)
    const { yaw, pitch } = controls
    const move = controls.getMove()
    const length = Math.hypot(move.forward, move.right)

    if (length > 0) {
      // Turn the input into a direction relative to the camera. Dividing by
      // the length keeps diagonal movement at the same speed.
      const x = (move.right * Math.cos(yaw) - move.forward * Math.sin(yaw)) / length
      const z = (-move.right * Math.sin(yaw) - move.forward * Math.cos(yaw)) / length
      moveWithCollisions(group.position, x * SPEED * delta, z * SPEED * delta)

      const turn = MathUtils.euclideanModulo(
        Math.atan2(x, z) - group.rotation.y + Math.PI,
        Math.PI * 2,
      ) - Math.PI
      group.rotation.y += turn * (1 - Math.exp(-TURN_SPEED * delta))
    }

    updateNearby(group.position.x, group.position.z)

    target.current.copy(group.position)
    target.current.y += CAMERA_TARGET_HEIGHT
    direction.current.set(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    )

    // Move in at once when something is in the way, but ease back out.
    const clear = clearDistance(target.current, direction.current, CAMERA_DISTANCE)
    const eased = MathUtils.damp(cameraDistance.current, clear, CAMERA_RETURN_SPEED, delta)
    cameraDistance.current = Math.min(clear, eased)

    camera.position
      .copy(target.current)
      .addScaledVector(direction.current, cameraDistance.current)
    camera.lookAt(target.current)
    group.visible = cameraDistance.current > HIDE_EXPLORER_DISTANCE
  })

  // Placeholder model, facing +z.
  return (
    <group ref={groupRef} position={START_POSITION} rotation={START_ROTATION}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <capsuleGeometry args={[0.3, 0.8, 8, 16]} />
        <meshStandardMaterial color="#f2a65a" />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.27, 24, 16]} />
        <meshStandardMaterial color="#f4ede4" />
      </mesh>
      <mesh position={[0, 1.57, 0.14]}>
        <sphereGeometry args={[0.19, 24, 16]} />
        <meshStandardMaterial color="#1b2432" roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.9, -0.33]} castShadow>
        <boxGeometry args={[0.42, 0.55, 0.24]} />
        <meshStandardMaterial color="#5c6b73" />
      </mesh>
    </group>
  )
}
