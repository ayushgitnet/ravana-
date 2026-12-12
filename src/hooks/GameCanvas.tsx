import { useEffect, useRef, useState } from 'react'
import { viewport } from '../game/config/viewport'

export function GameCanvas() {
  const container = useRef<HTMLDivElement>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let disposed = false
    let game: import('phaser').Game | undefined
    const parent = container.current!
    Promise.all([import('phaser'), import('../path/WorldScene')]).then(([{ default: Phaser }, { WorldScene }]) => {
      if (disposed) return
      game = new Phaser.Game({
        type: Phaser.AUTO, parent, pixelArt: false, roundPixels: false, antialias:true,
        backgroundColor: '#182218',
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: viewport.width, height: viewport.height },
        physics: { default: 'arcade', arcade: { gravity: { x: 0, y: viewport.gravity } } },
        scene: WorldScene,
      })
      game.canvas?.setAttribute('aria-label', 'Dandakaranya playable game')
      game.events.once('ready', () => game?.canvas?.setAttribute('aria-label', 'Dandakaranya playable game'))
    }).catch(() => { if (!disposed) setError(true) })
    return () => { disposed = true; game?.destroy(true) }
  }, [])
  return <div className="game-canvas" ref={container}>{error && <p role="alert">The game could not load. Return to the title and try again.</p>}</div>
}
