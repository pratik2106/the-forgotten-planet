import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { interact, toggleLamp } from './gameState'

const MOUSE_SENSITIVITY = 0.0025 // radians per pixel
const MIN_PITCH = -0.2
const MAX_PITCH = 1.2

const KEYS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
}
const ALL_KEYS = Object.values(KEYS).flat()

class Controls {
  yaw = 0
  pitch = 0.3
  readonly held = new Set<string>()

  /** Forward/back and left/right input, each -1, 0 or 1. */
  getMove() {
    const pressed = (codes: string[]) => Number(codes.some((code) => this.held.has(code)))
    return {
      forward: pressed(KEYS.forward) - pressed(KEYS.back),
      right: pressed(KEYS.right) - pressed(KEYS.left),
    }
  }

  look(movementX: number, movementY: number) {
    this.yaw -= movementX * MOUSE_SENSITIVITY
    const pitch = this.pitch + movementY * MOUSE_SENSITIVITY
    this.pitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, pitch))
  }
}

export function useControls() {
  const canvas = useThree((state) => state.gl.domElement)
  const controlsRef = useRef<Controls>(null)
  controlsRef.current ??= new Controls()

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    const events = new AbortController()
    const { signal } = events
    const releaseAll = () => controls.held.clear()

    window.addEventListener(
      'keydown',
      (event) => {
        // Browser shortcuts such as Cmd+D can swallow the key release.
        if (event.metaKey || event.ctrlKey || event.altKey) return releaseAll()
        if (event.code === 'KeyE' && !event.repeat) interact()
        if (event.code === 'KeyF' && !event.repeat) toggleLamp()
        if (!ALL_KEYS.includes(event.code)) return
        event.preventDefault()
        controls.held.add(event.code)
      },
      { signal },
    )
    window.addEventListener('keyup', (event) => controls.held.delete(event.code), { signal })
    window.addEventListener('blur', releaseAll, { signal })

    canvas.addEventListener(
      'click',
      () => {
        // The browser refuses if Esc was pressed a moment ago; clicking again works.
        Promise.resolve(canvas.requestPointerLock()).catch(() => {})
      },
      { signal },
    )
    document.addEventListener(
      'mousemove',
      (event) => {
        // Dragging also works, because some browsers refuse to capture the mouse.
        const captured = document.pointerLockElement === canvas
        const dragging = event.target === canvas && (event.buttons & 1) === 1
        if (captured || dragging) controls.look(event.movementX, event.movementY)
      },
      { signal },
    )

    return () => {
      events.abort()
      releaseAll()
      if (document.pointerLockElement === canvas) document.exitPointerLock()
    }
  }, [canvas])

  return controlsRef
}
