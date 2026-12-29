import SafeExternalLink from '@/components/ui/common/SafeExternalLink'
import type { RecruitFormAnswer } from '@/types/recruitForm'
import { formatFormAnswer } from '@/utils/recruitForm'

const LINK_CLASS = 'break-all underline underline-offset-2'

/** 제출한 답변. 파일과 링크는 눌러서 열 수 있게, 나머지는 글자로 그린다. 글자 모양은 감싼 쪽이 정한다. */
export function RecruitAnswerView({ answer }: { answer: RecruitFormAnswer }) {
  const text = formatFormAnswer(answer)

  if (answer.type === 'LINK') {
    return (
      <SafeExternalLink href={answer.value} className={LINK_CLASS} fallback={text}>
        {text}
      </SafeExternalLink>
    )
  }
  if (answer.type === 'FILE' && Array.isArray(answer.value) && answer.value.length > 0) {
    return (
      <span className="flex flex-col items-start gap-1.5">
        {answer.value.map((file) =>
          typeof file === 'object' && 'url' in file ? (
            <SafeExternalLink
              key={file.url}
              href={file.url}
              className={LINK_CLASS}
              fallback={file.name}
            >
              {file.name}
            </SafeExternalLink>
          ) : null
        )}
      </span>
    )
  }
  return <>{text}</>
}
