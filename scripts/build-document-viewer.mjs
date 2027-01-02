/**
 * DOCX·PPTX 를 그리는 코드를 `public/document-viewer/` 로 묶는다. `yarn dev`·`yarn build` 앞에서 저절로 돈다.
 *
 * 사이트와 떨어진 `iframe sandbox` 안에서 돌아야 해서 Next 번들에 넣지 않고 따로 만든다.
 * 이유는 `src/document-viewer/frame.ts` 에 있다.
 */
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build } from 'esbuild'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

await build({
  entryPoints: ['docx', 'pptx'].map((kind) => join(root, 'src', 'document-viewer', `${kind}.ts`)),
  outdir: join(root, 'public', 'document-viewer'),
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020', 'safari15'],
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning'
})
