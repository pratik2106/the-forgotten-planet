import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Beacon } from './Beacon'
import { Explorer } from './Explorer'
import { Hud } from './Hud'
import { Resources } from './Resources'
import { Ship } from './Ship'
import { Sky } from './Sky'
import { World } from './World'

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
        <Sky />
        <World />
        <Ship />
        <Beacon />
        <Resources />
        <Explorer />
      </Canvas>
      <Hud showControls={!mouseCaptured} />
    </div>
  )
}
