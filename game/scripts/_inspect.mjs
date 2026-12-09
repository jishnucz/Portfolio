import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
for (const f of process.argv.slice(2)) {
  const doc = await io.read(f); const r = doc.getRoot();
  let tris = 0; for (const m of r.listMeshes()) for (const p of m.listPrimitives()) tris += (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3;
  console.log('==', f, 'nodes', r.listNodes().length, 'meshes', r.listMeshes().length, 'materials', r.listMaterials().length, 'textures', r.listTextures().length, 'tris', Math.round(tris), 'anims', r.listAnimations().length, 'ext', r.listExtensionsUsed().map((e) => e.extensionName).join(','));
  console.log('  names:', r.listNodes().map((n) => n.getName()).slice(0, 40).join(' | '));
  console.log('  textures:', r.listTextures().map((t) => `${t.getMimeType()} ${t.getSize()?.join('x')}`).join(', '));
}
