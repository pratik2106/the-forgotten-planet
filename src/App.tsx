import { lazy, Suspense } from 'react'

// Temporary: the 2D version stays available at /?2d while we try out 3D.
const show2D = new URLSearchParams(window.location.search).has('2d')

const Game = show2D
  ? lazy(() => import('./components/PhaserGame').then((m) => ({ default: m.PhaserGame })))
  : lazy(() => import('./game3d/Game3D').then((m) => ({ default: m.Game3D })))

function App() {
  return (
    <main>
      <Suspense fallback={null}>
        <Game />
      </Suspense>
    </main>
  )
}

export default App
