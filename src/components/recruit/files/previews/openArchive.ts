import JSZip from 'jszip'

/** 업로드는 10MB 까지지만 압축을 풀면 수천 배가 되게 만들 수 있다. 넘으면 브라우저가 멈추기 전에 그만둔다. */
const MAX_UNPACKED_BYTES = 200 * 1024 * 1024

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

/** DOCX·PPTX·XLSX 도 압축 파일이다. 라이브러리에 넘기기 전에 풀어도 되는 크기인지 확인한다. */
export const assertSafeArchive = async (blob: Blob): Promise<void> => {
  const archive = await openArchive(blob)
  let remaining = MAX_UNPACKED_BYTES
  for (const entry of Object.values(archive.files)) {
    if (!entry.dir) remaining -= await measure(entry, remaining)
  }
}
