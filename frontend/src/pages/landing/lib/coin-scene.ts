import {
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"

interface Place {
  /** A point on the card: 0 is its left or top edge, 1 its right or bottom edge */
  x: number
  y: number
  /** Pixels from that point, and the coin's radius. All shrink when there is little space */
  right: number
  down: number
  radius: number
}

/** Coins touch the card's edges but stay off its words. */
const PLACES: Place[] = [
  { x: 0, y: 0, right: -24, down: 6, radius: 38 },
  { x: 0.5, y: 0, right: 0, down: -26, radius: 22 },
  { x: 1, y: 0, right: 16, down: -6, radius: 42 },
  { x: 1, y: 0.47, right: 38, down: 0, radius: 26 },
  { x: 1, y: 1, right: 22, down: 14, radius: 38 },
  { x: 0.4, y: 1, right: 0, down: 28, radius: 24 },
  { x: 0, y: 0.8, right: -30, down: 0, radius: 32 },
]
/** The room beside the card that the numbers above are made for */
const FULL_SPACE = 72

function faceTexture(turned: boolean) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 256
  const pen = canvas.getContext("2d")!
  const gold = pen.createRadialGradient(96, 80, 10, 128, 128, 150)
  gold.addColorStop(0, "#ffe79a")
  gold.addColorStop(1, "#ffbe2e")
  pen.fillStyle = gold
  pen.fillRect(0, 0, 256, 256)
  pen.fillStyle = "#c98510"
  for (let dot = 0; dot < 36; dot++) {
    const angle = (dot / 36) * Math.PI * 2
    pen.beginPath()
    pen.arc(128 + 98 * Math.cos(angle), 128 + 98 * Math.sin(angle), 3.5, 0, Math.PI * 2)
    pen.fill()
  }
  pen.font = "700 150px sans-serif"
  pen.textAlign = "center"
  pen.textBaseline = "middle"
  // A light copy below the dark one makes the sign look pressed in
  pen.fillStyle = "#fff3c4"
  pen.fillText("₹", 131, 139)
  pen.fillStyle = "#94580a"
  pen.fillText("₹", 128, 136)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  if (turned) {
    texture.center.set(0.5, 0.5)
    texture.rotation = Math.PI
  }
  return texture
}

/**
 * Draws gold rupee coins that sway around the card, follow the mouse and flip when the page is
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
  scene.environmentIntensity = 0.85
  const sun = new DirectionalLight("#fff1d6", 1.1)
  sun.position.set(-3, 5, 6)
  scene.add(sun)

  const shape = new CylinderGeometry(1, 1, 0.17, 72)
  // Turns the flat faces towards the camera, with the rupee sign upright
  shape.rotateX(Math.PI / 2).rotateZ(Math.PI / 2)
  const textures = [faceTexture(false), faceTexture(true)]
  // A raised rim, slightly thicker than the coin
  const rim = new TorusGeometry(0.94, 0.11, 16, 72)
  const metal = { metalness: 0.45, roughness: 0.3 }
  const materials = [
    new MeshStandardMaterial({ ...metal, color: "#f2ab1d" }),
    ...textures.map((map) => new MeshStandardMaterial({ ...metal, map })),
  ]

  const all = new Group()
  scene.add(all)
  const coins = PLACES.map((place) => {
    const mesh = new Mesh(shape, materials)
    mesh.add(new Mesh(rim, materials[0]))
    all.add(mesh)
    return { mesh, place, turned: 0, goal: 0 }
  })

  /** Faces the viewer with a slight sway, so the rupee sign can always be read. */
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
    const fit = Math.min(1, Math.max(0.45, space / FULL_SPACE))
    coins.forEach(({ mesh, place }) => {
      mesh.position.x = (place.x - 0.5) * card.clientWidth + place.right * fit
      mesh.position.y = (0.5 - place.y) * card.clientHeight - place.down * fit
      mesh.scale.setScalar(place.radius * fit)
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
    shape.dispose()
    rim.dispose()
    textures.forEach((texture) => texture.dispose())
    materials.forEach((material) => material.dispose())
    surroundings.dispose()
    light.dispose()
    room.dispose()
    renderer.dispose()
  }
}
