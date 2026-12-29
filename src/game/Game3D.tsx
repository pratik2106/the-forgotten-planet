import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Explorer } from './Explorer'
import { Hud } from './Hud'
import { Resources } from './Resources'
import { Ship } from './Ship'
import { World } from './World'

const SKY_COLOR = '#c98f78'

export function Game3D() {
  const [mouseCaptured, setMouseCaptured] = useState(false)

  useEffect(() => {
    const update = () => setMouseCaptured(document.pointerLockElement !== null)
    document.addEventListener('pointerlockchange', update)
    return () => document.removeEventListener('pointerlockchange', update)
  }, [])

  return (
    <div className="game-container">
      <Canvas shadows="percentage" camera={{ fov: 60, near: 0.1, far: 200 }}>
        <color attach="background" args={[SKY_COLOR]} />
        <fog attach="fog" args={[SKY_COLOR, 10, 60]} />
        <hemisphereLight args={['#ffd9c2', '#5a4a42', 1.2]} />
        <directionalLight
          position={[-40, 35, 25]}
          intensity={2.5}
          color="#ffc49a"
          castShadow
          shadow-mapSize={[4096, 4096]}
          shadow-camera-left={-60}
          shadow-camera-right={60}
          shadow-camera-top={45}
          shadow-camera-bottom={-45}
          shadow-camera-far={130}
          shadow-normalBias={0.05}
        />
        <World />
        <Ship />
        <Resources />
        <Explorer />
      </Canvas>
      <Hud showControls={!mouseCaptured} />
    </div>
  )
}
