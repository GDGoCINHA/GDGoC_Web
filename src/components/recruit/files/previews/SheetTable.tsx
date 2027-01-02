import { PreviewNote } from '@/components/recruit/files/previews/PreviewNote'

/** 수만 줄을 한 번에 그리면 화면이 멈춘다. */
const MAX_ROWS = 500
const MAX_COLUMNS = 50

/** 넘쳤는지 알 수 있게 보일 것보다 한 줄, 한 열 더 읽는다. */
export const SHEET_ROWS_TO_READ = MAX_ROWS + 1
export const SHEET_COLUMNS_TO_READ = MAX_COLUMNS + 1

const CELL_CLASS = 'border border-dusk-line px-3 py-2 align-top'
const HEADING_CLASS = `${CELL_CLASS} bg-dusk-raise text-center font-normal text-dusk-ink-700`

/** 0 → A, 25 → Z, 26 → AA. */
const columnName = (index: number): string =>
  (index >= 26 ? columnName(Math.floor(index / 26) - 1) : '') +
  String.fromCharCode(65 + (index % 26))

/** 엑셀과 CSV 가 함께 쓰는 표. */
export function SheetTable({ rows }: { rows: string[][] }) {
  const columnCount = rows.reduce((most, row) => Math.max(most, row.length), 0)
  const columns = Array.from({ length: Math.min(columnCount, MAX_COLUMNS) }, (_, index) => index)
  const truncated = rows.length > MAX_ROWS || columnCount > MAX_COLUMNS

  if (rows.length === 0) return <PreviewNote>내용이 없습니다.</PreviewNote>

  return (
    <>
      {truncated ? (
        <PreviewNote>
          {MAX_ROWS}줄, {MAX_COLUMNS}열까지만 보입니다. 전체는 내려받아 확인해 주세요.
        </PreviewNote>
      ) : null}
      <div className="overflow-x-auto">
        <table className="min-w-max border-collapse text-[13px] text-dusk-ink-200">
          <thead>
            <tr>
              <th aria-label="줄 번호" className={HEADING_CLASS} />
              {columns.map((column) => (
                <th key={column} scope="col" className={HEADING_CLASS}>
                  {columnName(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, MAX_ROWS).map((row, index) => (
              <tr key={index}>
                <th scope="row" className={HEADING_CLASS}>
                  {index + 1}
                </th>
                {columns.map((column) => (
                  <td
                    key={column}
                    className={`${CELL_CLASS} max-w-80 whitespace-pre-wrap [overflow-wrap:anywhere]`}
                  >
                    {row[column] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
