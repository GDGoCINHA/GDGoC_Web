import { useEffect, useState } from 'react'

/** 받은 파일을 화면에 그릴 수 있는 주소. 쓰지 않게 되면 메모리에서 지운다. */
export function useObjectUrl(blob: Blob | null): string | null {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!blob) return
    const next = URL.createObjectURL(blob)
    setUrl(next)
    return () => {
      URL.revokeObjectURL(next)
      setUrl(null)
    }
  }, [blob])

  return url
}
