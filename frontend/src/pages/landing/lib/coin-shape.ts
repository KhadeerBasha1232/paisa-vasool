import { LatheGeometry, Vector2 } from "three"

const HALF = 0.075
const AROUND = 400
const REEDS = 100
const SIDES = 12

/** From the middle of the back, over the rim and round to the middle of the front. */
const outline: [distance: number, height: number][] = [
  [0, -HALF + 0.012],
  [0.93, -HALF + 0.012],
  [0.95, -HALF],
  [0.978, -HALF],
  [1, -HALF + 0.02],
  [1, -HALF + 0.02],
  [1, HALF - 0.02],
  [1, HALF - 0.02],
  [0.978, HALF],
  [0.95, HALF],
  [0.93, HALF - 0.012],
  [0, HALF - 0.012],
]

/** How far the edge is from the middle: 1 for a circle, a little less between corners. */
function reach(angle: number, twelveSided: boolean) {
  if (!twelveSided) return 1
  const slice = (Math.PI * 2) / SIDES
  const fromFlat = Math.abs((((angle % slice) + slice) % slice) - slice / 2)
  const flat = Math.cos(slice / 2) / Math.cos(slice / 2 - fromFlat)
  // Real corners are softly rounded
  return 0.22 + 0.78 * flat
}

/** A coin that faces the camera, with a raised rim and a ridged or twelve-sided edge. */
export function coinShape(twelveSided: boolean) {
  const shape = new LatheGeometry(
    outline.map(([distance, height]) => new Vector2(distance, height)),
    AROUND
  )
  const { position, uv } = shape.attributes
  const rows = outline.length
  for (let index = 0; index < position.count; index++) {
    const row = index % rows
    const angle = (Math.floor(index / rows) / AROUND) * Math.PI * 2
    const onEdge = row === 5 || row === 6
    const ridge =
      onEdge && !twelveSided && Math.floor(index / rows) % (AROUND / REEDS) > 1 ? 0.985 : 1
    const scale = reach(angle, twelveSided) * ridge
    const x = position.getX(index) * scale
    const z = position.getZ(index) * scale
    position.setX(index, x)
    position.setZ(index, z)
    // The picture lies flat on each side. The edge takes the plain metal of the ring.
    if (onEdge) uv.setXY(index, 0.5, 0.93)
    else uv.setXY(index, 0.5 + (row < rows / 2 ? -x : x) / 2, 0.5 - z / 2)
  }
  shape.computeVertexNormals()
  shape.rotateX(Math.PI / 2)
  return shape
}
