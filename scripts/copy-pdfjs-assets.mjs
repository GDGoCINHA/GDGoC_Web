/**
 * PDF 미리보기가 실행 중에 받는 파일을 `public/` 으로 옮긴다. `yarn dev`·`yarn build` 앞에서 저절로 돈다.
 *
 * 글꼴을 넣지 않은 한글 PDF 는 cMap 이 없으면 글자가 비어 보인다.
 * 주소에 버전을 넣어 본체와 작업 스크립트의 버전이 어긋나지 않게 한다 (`PdfPreview.tsx`).
 */
import { cpSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'node_modules', 'pdfjs-dist')
const { version } = JSON.parse(readFileSync(join(source, 'package.json'), 'utf8'))

// 배포가 `static/` 아래를 오래 캐시한다 (`deploy.yml`).
const parent = join(root, 'public', 'static', 'pdfjs')
const target = join(parent, version)

rmSync(parent, { recursive: true, force: true })
mkdirSync(target, { recursive: true })
for (const directory of ['cmaps', 'standard_fonts', 'wasm']) {
  cpSync(join(source, directory), join(target, directory), { recursive: true })
}
// `.mjs` 는 서버에 따라 스크립트로 인정하지 않는다. 이름만 `.js` 로 바꾼다.
cpSync(join(source, 'legacy/build/pdf.worker.min.mjs'), join(target, 'pdf.worker.min.js'))
