import { SubmittedFileList } from '@/components/recruit/files/SubmittedFileList'
import SafeExternalLink from '@/components/ui/common/SafeExternalLink'
import type { SubmittedFileSource } from '@/services/recruit/recruitFileClient'
import type { RecruitFormAnswer, RecruitSubmittedFile } from '@/types/recruitForm'
import { formatFormAnswer } from '@/utils/recruitForm'

const LINK_CLASS = 'break-all underline underline-offset-2'

const isFileAnswer = (value: RecruitFormAnswer['value']): value is RecruitSubmittedFile[] =>
  Array.isArray(value) && value.length > 0 && typeof value[0] === 'object' && 'id' in value[0]

/**
 * 제출한 답변. 파일은 카드로, 링크는 눌러서 열 수 있게, 나머지는 글자로 그린다. 글자 모양은 감싼 쪽이 정한다.
 * 파일 카드가 들어갈 수 있으므로 `<p>` 로 감싸지 않는다.
 */
export function RecruitAnswerView({
  answer,
  fileSource
}: {
  answer: RecruitFormAnswer
  /** 파일을 받을 곳. 없으면 파일 이름만 보인다. */
  fileSource?: SubmittedFileSource
}) {
  const text = formatFormAnswer(answer)

  if (answer.type === 'LINK') {
    return (
      <SafeExternalLink href={answer.value} className={LINK_CLASS} fallback={text}>
        {text}
      </SafeExternalLink>
    )
  }
  if (answer.type === 'FILE' && fileSource && isFileAnswer(answer.value)) {
    return <SubmittedFileList files={answer.value} source={fileSource} />
  }
  return <>{text}</>
}
