/**
 * 따옴표 안의 쉼표와 줄바꿈은 값으로 본다.
 *
 * `maxRows` 줄, `maxColumns` 열까지만 담는다. 쉼표만 수백만 개인 파일을 다 담으면 화면이 멈춘다.
 */
export const parseCsv = (text: string, maxRows: number, maxColumns: number): string[][] => {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false

  const endCell = () => {
    if (row.length < maxColumns) row.push(cell)
    cell = ''
  }
  const endRow = () => {
    endCell()
    rows.push(row)
    row = []
  }

  for (let index = 0; index < text.length && rows.length < maxRows; index += 1) {
    const char = text[index]
    if (quoted) {
      if (char !== '"') cell += char
      else if (text[index + 1] === '"') {
        cell += '"'
        index += 1
      } else quoted = false
    } else if (char === '"' && cell === '') quoted = true
    else if (char === ',') endCell()
    else if (char === '\n') endRow()
    else if (char !== '\r') cell += char
  }
  if (rows.length < maxRows && (cell !== '' || row.length > 0)) endRow()
  return rows
}
