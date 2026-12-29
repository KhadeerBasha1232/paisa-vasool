import {
  CanvasTexture,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
} from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"

import { coinFace, designs } from "@/pages/landing/lib/coin-face"
import { coinShape } from "@/pages/landing/lib/coin-shape"

interface Spot {
  /** A point on the card: 0 is its left or top edge, 1 its right or bottom edge */
  x: number
  y: number
  /** Pixels from that point, and the coin's radius */
  right: number
  down: number
  radius: number
}

interface Place {
  coin: keyof typeof designs
  /** Beside the card. Shrinks a little when there is less room */
  wide: Spot
  /** On a phone, above or below the card and fully on screen. Coins without one are left out */
  phone?: Spot
}

/** Coins touch the card's edges but stay off its words. */
const PLACES: Place[] = [
  {
    coin: "ten",
    wide: { x: 0, y: 0, right: -24, down: 6, radius: 44 },
    phone: { x: 0, y: 0, right: 26, down: -24, radius: 38 },
  },
  {
    coin: "two",
    wide: { x: 0.5, y: 0, right: 0, down: -26, radius: 28 },
    phone: { x: 0.5, y: 0, right: -4, down: -34, radius: 27 },
  },
  {
    coin: "twenty",
    wide: { x: 1, y: 0, right: 16, down: -6, radius: 48 },
    phone: { x: 1, y: 0, right: -28, down: -26, radius: 42 },
  },
  {
    coin: "five",
    wide: { x: 1, y: 0.47, right: 38, down: 0, radius: 32 },
    phone: { x: 0.5, y: 1, right: -2, down: 36, radius: 30 },
  },
  {
    coin: "ten",
    wide: { x: 1, y: 1, right: 22, down: 14, radius: 44 },
    phone: { x: 1, y: 1, right: -28, down: 30, radius: 40 },
  },
  { coin: "two", wide: { x: 0.4, y: 1, right: 0, down: 28, radius: 30 } },
  {
    coin: "twenty",
    wide: { x: 0, y: 0.8, right: -30, down: 0, radius: 38 },
    phone: { x: 0, y: 1, right: 28, down: 28, radius: 38 },
  },
]
/** The room beside the card that the wide layout is made for, and the least it can use */
const FULL_SPACE = 72
const LEAST_SPACE = 48

/** A soft round shadow that hangs just behind each coin. */
function shadowTexture() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 128
  const pen = canvas.getContext("2d")!
  const fade = pen.createRadialGradient(64, 64, 34, 64, 64, 64)
  fade.addColorStop(0, "rgba(38, 24, 60, 0.42)")
  fade.addColorStop(1, "rgba(38, 24, 60, 0)")
  pen.fillStyle = fade
  pen.fillRect(0, 0, 128, 128)
  return new CanvasTexture(canvas)
}

/**
 * Draws rupee coins that sway around the card, follow the mouse and flip when the page is
 * clicked. The canvas must be centred on the card, which is its parent element.
 * Returns a function that removes everything. Throws if the browser has no WebGL.
 */
export function startCoins(canvas: HTMLCanvasElement, still: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 10, 6000)
  const room = new RoomEnvironment()
  const light = new PMREMGenerator(renderer)
  const surroundings = light.fromScene(room, 0.04)
  scene.environment = surroundings.texture
  scene.environmentIntensity = 0.95
  const sun = new DirectionalLight("#fff4e2", 1.2)
  sun.position.set(-4, 5, 5)
  scene.add(sun)

  const shapes = { round: coinShape(false), twelve: coinShape(true) }
  const metals = Object.fromEntries(
    Object.entries(designs).map(([name, design]) => [
      name,
      new MeshStandardMaterial({ ...coinFace(design), metalness: 1, roughness: 1 }),
    ])
  )
  const shadow = {
    shape: new PlaneGeometry(2.5, 2.5),
    look: new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }),
  }

  const all = new Group()
  scene.add(all)
  const coins = PLACES.map((place) => {
    const shape = designs[place.coin].twelveSided ? shapes.twelve : shapes.round
    const mesh = new Mesh(shape, metals[place.coin])
    const shade = new Mesh(shadow.shape, shadow.look)
    all.add(shade, mesh)
    return { mesh, shade, place, turned: 0, goal: 0 }
  })

  /** Faces the viewer with a slight sway, so the value can always be read. */
  const pose = (now: number) =>
    coins.forEach(({ mesh, turned }, index) => {
      mesh.rotation.y = turned + 0.55 * Math.sin(now / 1500 + index * 1.4)
      mesh.rotation.x = 0.16 * Math.sin(now / 1900 + index * 2.1)
      mesh.rotation.z = 0.2 * Math.cos(index * 1.9)
    })

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    const card = canvas.parentElement!
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // From this far away, one unit is one pixel
    camera.position.z = height / 2 / Math.tan((camera.fov * Math.PI) / 360)
    camera.updateProjectionMatrix()
    const { left, right } = card.getBoundingClientRect()
    const space = Math.min(left, document.documentElement.clientWidth - right)
    const isPhone = space < LEAST_SPACE
    const fit = isPhone ? 1 : Math.min(1, space / FULL_SPACE)
    coins.forEach(({ mesh, shade, place }) => {
      const spot = isPhone ? place.phone : place.wide
      mesh.visible = shade.visible = spot !== undefined
      if (!spot) return
      const radius = spot.radius * fit
      mesh.position.x = (spot.x - 0.5) * card.clientWidth + spot.right * fit
      mesh.position.y = (0.5 - spot.y) * card.clientHeight - spot.down * fit
      mesh.scale.setScalar(radius)
      shade.position.set(
        mesh.position.x + radius * 0.1,
        mesh.position.y - radius * 0.2,
        -radius * 1.1
      )
      shade.scale.setScalar(radius)
    })
    pose(0)
    if (still) renderer.render(scene, camera)
  }

  const mouse = { x: 0, y: 0 }
  const follow = (event: PointerEvent) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1
    mouse.y = (event.clientY / window.innerHeight) * 2 - 1
  }
  const flip = () => coins.forEach((coin) => (coin.goal += Math.PI * 2))

  let frame = 0
  let last = 0
  let onScreen = true
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    const step = Math.min(0.05, (now - last) / 1000)
    last = now
    for (const coin of coins) coin.turned += (coin.goal - coin.turned) * step * 3
    pose(now)
    all.position.x += (mouse.x * 5 - all.position.x) * step * 3
    all.position.y += (Math.sin(now / 1800) * 4 - mouse.y * 5 - all.position.y) * step * 3
    renderer.render(scene, camera)
  }
  const play = () => {
    cancelAnimationFrame(frame)
    if (still || !onScreen || document.hidden) return
    last = performance.now()
    frame = requestAnimationFrame(draw)
  }

  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  // Rests while scrolled away, to save battery
  const watcher = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    play()
  })
  watcher.observe(canvas)
  document.addEventListener("visibilitychange", play)
  if (!still) {
    window.addEventListener("pointermove", follow, { passive: true })
    window.addEventListener("pointerdown", flip, { passive: true })
  }
  resize()

  return () => {
    cancelAnimationFrame(frame)
    sizes.disconnect()
    watcher.disconnect()
    document.removeEventListener("visibilitychange", play)
    window.removeEventListener("pointermove", follow)
    window.removeEventListener("pointerdown", flip)
    shapes.round.dispose()
    shapes.twelve.dispose()
    shadow.shape.dispose()
    shadow.look.map?.dispose()
    shadow.look.dispose()
    for (const metal of Object.values(metals)) {
      metal.map?.dispose()
      metal.normalMap?.dispose()
      metal.roughnessMap?.dispose()
      metal.dispose()
    }
    surroundings.dispose()
    light.dispose()
    room.dispose()
    renderer.dispose()
  }
}
