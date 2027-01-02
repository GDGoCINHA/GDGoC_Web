/** 한국어 윈도우의 메모장과 엑셀이 만든 파일은 EUC-KR 일 때가 많다. UTF-8 로 읽히지 않으면 그렇게 본다. */
export const decodeText = async (blob: Blob): Promise<string> => {
  const bytes = await blob.arrayBuffer()
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('euc-kr').decode(bytes)
  }
}
