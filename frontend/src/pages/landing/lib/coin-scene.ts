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
  WebGLRenderer,
} from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"

/** Where each coin floats: across and up from -1 to 1, then depth and size. */
const PLACES = [
  [-0.86, 0.72, 0, 0.62],
  [0.84, 0.8, -1, 0.7],
  [0.95, 0.1, 0.5, 0.5],
  [-0.96, -0.05, -1.5, 0.6],
  [-0.78, -0.78, 0.4, 0.55],
  [0.8, -0.74, -0.5, 0.72],
  [0.12, 0.96, -2, 0.55],
  [-0.2, -0.98, -1.5, 0.5],
  [-0.42, 0.92, -3, 0.45],
  [0.45, -0.95, -3, 0.45],
]

function faceTexture(turned: boolean) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 256
  const pen = canvas.getContext("2d")!
  pen.fillStyle = "#ffc845"
  pen.fillRect(0, 0, 256, 256)
  pen.strokeStyle = "#b97708"
  pen.lineWidth = 7
  pen.beginPath()
  pen.arc(128, 128, 104, 0, Math.PI * 2)
  pen.stroke()
  pen.fillStyle = "#a86a04"
  pen.font = "700 138px sans-serif"
  pen.textAlign = "center"
  pen.textBaseline = "middle"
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
 * Draws gold rupee coins that drift, follow the mouse and spin when the page is clicked.
 * Returns a function that removes everything. Throws if the browser has no WebGL.
 */
export function startCoins(canvas: HTMLCanvasElement, still: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  const camera = new PerspectiveCamera(35, 1, 0.1, 50)
  camera.position.z = 10
  const room = new RoomEnvironment()
  const light = new PMREMGenerator(renderer)
  const surroundings = light.fromScene(room, 0.04)
  scene.environment = surroundings.texture
  const sun = new DirectionalLight("#fff1d6", 2)
  sun.position.set(-3, 5, 6)
  scene.add(sun)

  const shape = new CylinderGeometry(1, 1, 0.17, 72)
  // Turns the flat faces towards the camera, with the rupee sign upright
  shape.rotateX(Math.PI / 2).rotateZ(Math.PI / 2)
  const textures = [faceTexture(false), faceTexture(true)]
  const metal = { metalness: 0.85, roughness: 0.28 }
  const materials = [
    new MeshStandardMaterial({ ...metal, color: "#e0a020" }),
    ...textures.map((map) => new MeshStandardMaterial({ ...metal, map })),
  ]

  const all = new Group()
  scene.add(all)
  const coins = PLACES.map(([across, up, depth, size], index) => {
    const mesh = new Mesh(shape, materials)
    mesh.scale.setScalar(size)
    mesh.rotation.set(0.25 * Math.sin(index * 2), index * 1.3, 0.3 * Math.cos(index))
    all.add(mesh)
    return { mesh, across, up, depth, speed: 0.35 + (index % 4) * 0.12, extra: 0 }
  })

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const halfHeight = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
    // Coins shrink with a narrow screen, so they frame the card instead of covering it
    const fit = Math.min(1, camera.aspect * 0.95)
    coins.forEach(({ mesh, across, up, depth }, index) => {
      mesh.position.set(across * halfHeight * camera.aspect * 0.78, up * halfHeight * 0.86, depth)
      mesh.scale.setScalar(PLACES[index][3] * fit)
    })
    if (still) renderer.render(scene, camera)
  }

  const mouse = { x: 0, y: 0 }
  const follow = (event: PointerEvent) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1
    mouse.y = (event.clientY / window.innerHeight) * 2 - 1
  }
  const flip = () => coins.forEach((coin) => (coin.extra = 9))

  let frame = 0
  let last = 0
  let onScreen = true
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    const step = Math.min(0.05, (now - last) / 1000)
    last = now
    coins.forEach((coin, index) => {
      coin.mesh.rotation.y += (coin.speed + coin.extra) * step
      coin.extra *= 1 - Math.min(1, step * 2.2)
      coin.mesh.position.z = coin.depth + Math.sin(now / 1400 + index * 1.7) * 0.35
    })
    all.rotation.y += (mouse.x * 0.16 - all.rotation.y) * step * 3
    all.rotation.x += (mouse.y * 0.1 - all.rotation.x) * step * 3
    all.position.y = Math.sin(now / 1800) * 0.08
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
    textures.forEach((texture) => texture.dispose())
    materials.forEach((material) => material.dispose())
    surroundings.dispose()
    light.dispose()
    room.dispose()
    renderer.dispose()
  }
}
