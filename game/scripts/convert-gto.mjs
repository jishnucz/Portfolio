/**
 * Converts "1965 Pontiac GTO" by Ddiaz Design (Sketchfab, CC BY-NC-SA 4.0) into the game's vehicle format:
 *   chassis/            body meshes, the car paint mesh named bodyPainted (so the paint rewards recolour it)
 *   wheelContainer/wheelCylinder/wheel   one wheel, centred, axle on z, hub facing -z (VisualVehicle clones it 4 times)
 * Game frame: forward +x, up y, left/right z. The wheel radius and positions are printed and must match
 * the `gto` entry in KonamiCode.js (the physics uses them).
 *
 * Usage: node scripts/convert-gto.mjs <path to 1965_pontiac_gto.glb>
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { transformPrimitive, compactPrimitive, prune, dedup, textureCompress } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'
import sharp from 'sharp'
import { Matrix4 } from 'three'

const source = process.argv[2]
const output = new URL('../static/vehicle/gto.glb', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')

// Target shape (game units): wheelbase matches the jeep's physics (2 × 0.9), body widened for the chunky toy look
const WHEELBASE = 1.8
const WIDTH_FACTOR = 1.45
const HEIGHT_FACTOR = 1.25
const WHEEL_SCALE = 1 // true size: the arches are tight, a bigger tyre pokes through the wings
// Chassis-local wheel centre at rest: suspension 0.688 below the GTO's wheel mount (offset.y 0.137 in KonamiCode.js).
// The GTO rides lower than the jeep so its body bottom stays level with the chassis collider (it sank into the road on landings).
const WHEEL_CENTER_Y = -0.551
const DROP = /Internal|disk|Caliper|phong16|plate|Badges|mirror|REF/ // hidden or sub-pixel parts

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'draco3d.encoder': await draco3d.createEncoderModule(),
})
const doc = await io.read(source)
const root = doc.getRoot()
const scene = root.listScenes()[0]

const meshNodes = root.listNodes().filter((n) => n.getMesh())
const isWheel = (n) => /tire|rims/.test(n.getName())

// 1. Bake world transforms + rotation (model front is +z) into geometry, unscaled for now
const rotate = new Matrix4().makeRotationY(Math.PI / 2)
for(const node of meshNodes)
{
    const matrix = rotate.clone().multiply(new Matrix4().fromArray(node.getWorldMatrix()))
    for(const prim of node.getMesh().listPrimitives())
        transformPrimitive(prim, matrix.elements)
}

// 2. Measure the four wheels from the tyre mesh (split by quadrant of each triangle)
const tire = meshNodes.find((n) => /tire/.test(n.getName())).getMesh().listPrimitives()[0]
const pos = tire.getAttribute('POSITION')
const idx = tire.getIndices()
const quadrants = {}
const v = [ 0, 0, 0 ]
for(let i = 0; i < idx.getCount(); i++)
{
    pos.getElement(idx.getScalar(i), v)
    const key = (v[0] > 0 ? 'f' : 'r') + (v[2] > 0 ? 'R' : 'L')
    const q = quadrants[key] ??= { min: [ Infinity, Infinity, Infinity ], max: [ -Infinity, -Infinity, -Infinity ] }
    for(let a = 0; a < 3; a++) { q.min[a] = Math.min(q.min[a], v[a]); q.max[a] = Math.max(q.max[a], v[a]) }
}
const centers = Object.fromEntries(Object.entries(quadrants).map(([ k, q ]) => [ k, q.min.map((m, a) => (m + q.max[a]) / 2) ]))
const rawRadius = (quadrants.fL.max[1] - quadrants.fL.min[1]) / 2
const rawHalfWheelbase = (Math.abs(centers.fL[0]) + Math.abs(centers.fR[0]) + Math.abs(centers.rL[0]) + Math.abs(centers.rR[0])) / 4
const rawHalfTrack = (Math.abs(centers.fL[2]) + Math.abs(centers.fR[2]) + Math.abs(centers.rL[2]) + Math.abs(centers.rR[2])) / 4
const rawAxleY = (centers.fL[1] + centers.rL[1]) / 2
const rawAxleX = (centers.fL[0] + centers.rL[0]) / 2

const s = WHEELBASE / 2 / rawHalfWheelbase
const sx = s, sy = s * HEIGHT_FACTOR, sz = s * WIDTH_FACTOR
const radius = rawRadius * s * WHEEL_SCALE
const settings = { radius: +radius.toFixed(3), offset: { x: +(rawHalfWheelbase * sx).toFixed(3), z: +(rawHalfTrack * sz).toFixed(3) } }

// 3. Body: centre between the axles, scale, and put the axle line at the wheels' rest height
const bodyMatrix = new Matrix4().makeTranslation(0, WHEEL_CENTER_Y, 0)
    .multiply(new Matrix4().makeScale(sx, sy, sz))
    .multiply(new Matrix4().makeTranslation(- rawAxleX, - rawAxleY, 0))
    .elements

const chassis = doc.createNode('chassis')
const wheelContainer = doc.createNode('wheelContainer')
const wheelCylinder = doc.createNode('wheelCylinder')
wheelContainer.addChild(wheelCylinder)
scene.addChild(chassis)
scene.addChild(wheelContainer)

const wheelMesh = doc.createMesh('wheel')
const wheelNode = doc.createNode('wheel').setMesh(wheelMesh)
wheelCylinder.addChild(wheelNode)

// The wheel: the triangles of the front-left wheel (hub faces -z), centred, uniformly scaled
const fl = centers.fL
const wheelMatrix = new Matrix4().makeScale(s * WHEEL_SCALE, s * WHEEL_SCALE, s * WHEEL_SCALE)
    .multiply(new Matrix4().makeTranslation(- fl[0], - fl[1], - fl[2]))
    .elements

for(const node of meshNodes)
{
    const name = node.getName()
    const mesh = node.getMesh()

    if(DROP.test(name))
    {
        node.dispose()
        continue
    }

    if(isWheel(node))
    {
        for(const prim of mesh.listPrimitives())
        {
            // keep only the front-left wheel's triangles
            const p = prim.getAttribute('POSITION')
            const ind = prim.getIndices()
            const kept = []
            const a = [ 0, 0, 0 ], b = [ 0, 0, 0 ], c = [ 0, 0, 0 ]
            for(let i = 0; i < ind.getCount(); i += 3)
            {
                p.getElement(ind.getScalar(i), a); p.getElement(ind.getScalar(i + 1), b); p.getElement(ind.getScalar(i + 2), c)
                if(a[0] + b[0] + c[0] > 0 && a[2] + b[2] + c[2] < 0)
                    kept.push(ind.getScalar(i), ind.getScalar(i + 1), ind.getScalar(i + 2))
            }
            ind.setArray(new Uint32Array(kept))
            compactPrimitive(prim)
            transformPrimitive(prim, wheelMatrix)
            wheelMesh.addPrimitive(prim)
        }
        node.dispose()
        continue
    }

    for(const prim of mesh.listPrimitives())
        transformPrimitive(prim, bodyMatrix)

    // other parts get a gto prefix: VisualVehicle finds its parts by name prefix (chassis, antenna, energy…)
    const part = doc.createNode(/CarPaint/.test(name) ? 'bodyPainted' : 'gto_' + name.replace(/^GTO:lod\d+_/, '').replace(/_0$/, '')).setMesh(mesh)
    chassis.addChild(part)
    node.dispose()
}

// Old hierarchy (now empty) goes
for(const node of scene.listChildren())
    if(node !== chassis && node !== wheelContainer)
        node.dispose()

// 4. Materials: unique names (the game shares materials by name), only base colour kept (the game's toon shading ignores the rest)
for(const material of root.listMaterials())
{
    material.setName('gto_' + material.getName())
    material.setNormalTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null).setEmissiveTexture(null)
    material.setAlphaMode('OPAQUE')
}

await doc.transform(
    prune(),
    dedup(),
    textureCompress({ encoder: sharp, targetFormat: 'png', resize: [ 256, 256 ] }),
)

for(const ext of root.listExtensionsUsed())
    if(ext.extensionName === 'KHR_draco_mesh_compression')
        ext.dispose()

await io.write(output, doc)

let tris = 0
for(const m of root.listMeshes()) for(const p of m.listPrimitives()) tris += p.getIndices().getCount() / 3
console.log('wrote', output, 'triangles', tris)
console.log('physics settings for KonamiCode.js:', JSON.stringify(settings))
console.log('raw', { rawRadius, rawHalfWheelbase, rawHalfTrack, rawAxleY, centers })
