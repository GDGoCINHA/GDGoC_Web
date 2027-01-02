import JSZip from 'jszip'

import { MAX_PAGES } from '@/components/recruit/files/previews/limits'

/** 업로드는 10MB 까지지만 압축을 풀면 수천 배가 되게 만들 수 있다. 넘으면 브라우저가 멈추기 전에 그만둔다. */
const MAX_UNPACKED_BYTES = 200 * 1024 * 1024

/**
 * 글과 표가 든 XML 의 합계. 그림과 달리 그대로 화면 요소가 되어 조금만 커도 화면이 멈춘다.
 *
 * 글로 가득한 150쪽 문서가 1.4MB 이고, 5MB 를 그리는 데 PC 에서 4초쯤 걸린다.
 */
const MAX_XML_BYTES = 5 * 1024 * 1024

const XML_NAME = /\.(xml|rels)$/i
const SLIDE_NAME = /^ppt\/slides\/[^/]+\.xml$/i
const WORD_DOCUMENT_NAME = 'word/document.xml'
const WORD_PAGE_BREAK = /type\s*=\s*["']page["']|pageBreakBefore|<\/(\w+:)?sectPr>/g

/** UTF-8 표시가 없는 이름은 한국어 윈도우에서 압축한 것으로 본다. */
const decodeFileName = (bytes: string[] | Uint8Array): string =>
  new TextDecoder('euc-kr').decode(bytes as Uint8Array)

export const openArchive = (blob: Blob): Promise<JSZip> => JSZip.loadAsync(blob, { decodeFileName })

/** 파일 하나를 조금씩 풀며 크기를 센다. 압축 파일에 적힌 크기는 속일 수 있어 믿지 않는다. */
const measure = (entry: JSZip.JSZipObject, limit: number): Promise<number> =>
  new Promise((resolve, reject) => {
    let size = 0
    const stream = (entry as StreamableEntry).internalStream('uint8array')
    stream
      .on('data', (chunk) => {
        size += chunk.length
        if (size <= limit) return
        stream.pause()
        reject(new Error('압축을 풀면 너무 크다'))
      })
      .on('error', reject)
      .on('end', () => resolve(size))
      .resume()
  })

/** JSZip 문서에는 있지만 타입에는 빠져 있다. */
type StreamableEntry = JSZip.JSZipObject & {
  internalStream: (type: 'uint8array') => JSZip.JSZipStreamHelper<Uint8Array>
}

const countPages = async (archive: JSZip): Promise<number> => {
  const slides = Object.keys(archive.files).filter((name) => SLIDE_NAME.test(name)).length
  const document = await archive.file(WORD_DOCUMENT_NAME)?.async('string')
  return slides + (document?.match(WORD_PAGE_BREAK)?.length ?? 0)
}

/** DOCX·PPTX·XLSX 도 압축 파일이다. 라이브러리에 넘기기 전에 풀고 그려도 되는 크기인지 확인한다. */
export const assertSafeArchive = async (blob: Blob): Promise<void> => {
  const archive = await openArchive(blob)
  let remaining = MAX_UNPACKED_BYTES
  let remainingXml = MAX_XML_BYTES
  for (const entry of Object.values(archive.files)) {
    if (entry.dir) continue
    const isXml = XML_NAME.test(entry.name)
    const size = await measure(entry, isXml ? Math.min(remaining, remainingXml) : remaining)
    remaining -= size
    if (isXml) remainingXml -= size
  }
  if ((await countPages(archive)) > MAX_PAGES) throw new Error('쪽이 너무 많다')
}
