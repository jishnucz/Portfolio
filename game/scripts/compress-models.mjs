/**
 * Portfolio port: Draco-compress every static/**\/*.glb into *-compressed.glb, with the
 * quantization upstream's compress.js uses. The production build loads these
 * (VITE_COMPRESSED_MODELS in .env.production); dev loads the originals.
 * Textures are not converted to KTX2 (needs `toktx`), so VITE_COMPRESSED stays off.
 * Skips files whose compressed copy is already newer than the source.
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { draco } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'
import { glob } from 'glob'
import { stat } from 'node:fs/promises'

const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
        'draco3d.encoder': await draco3d.createEncoderModule(),
        'draco3d.decoder': await draco3d.createDecoderModule(),
    })

const files = (await glob('static/**/*.glb', { posix: true })).filter((f) => !f.endsWith('-compressed.glb'))
let written = 0
for (const file of files) {
    const out = file.replace(/\.glb$/, '-compressed.glb')
    const outStat = await stat(out).catch(() => null)
    if (outStat && outStat.mtimeMs >= (await stat(file)).mtimeMs) continue
    const doc = await io.read(file)
    await doc.transform(draco({ quantizePosition: 12, quantizeNormal: 6, quantizeTexcoord: 6, quantizeColor: 2, quantizeGeneric: 2 }))
    await io.write(out, doc)
    written++
}
console.log(`compress-models: ${written} written, ${files.length - written} up to date`)
