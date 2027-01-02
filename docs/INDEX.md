# 문서 안내

문서는 읽는 주체에 따라 두 곳에 둔다. 사람이 읽는 문서는 `docs/`에, AI 도구가 읽는 문서는 `.claude/`에 있다.

## 어디에 무엇이 있나

| 문서 | 내용 |
|---|---|
| [`README.md`](../README.md) | 레포 소개 |
| [`docs/DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) | 색 토큰, Dusk·Admin·Gdg 컴포넌트 |
| [`scripts/error-pages/README.md`](../scripts/error-pages/README.md) | 정적 에러 페이지 생성, CloudFront 등록 |
| [`CLAUDE.md`](../CLAUDE.md) | AI 작업의 시작점. 구조, 핵심 규칙, 함정 |
| [`.claude/rules/`](../.claude/rules/) | 특정 파일을 건드릴 때만 읽히는 규칙 |
| [`.claude/README.md`](../.claude/README.md) | 훅 구성과 문제 해결 |
| [`.claude/HACKING.md`](../.claude/HACKING.md) | 훅 수정, 부모 폴더 설치 |

### `.claude/rules/`

| 규칙 | 다루는 것 |
|---|---|
| `api-client.md` | 인증 요청, 응답 래퍼, 타입, URL 검사 |
| `forbidden.md` | 403 처리 |
| `design-system.md` | 컴포넌트, 버튼 피드백, 메뉴, 상세 창 |
| `user-data.md` | 학과·전화번호의 저장 형식과 표시 형식 |
| `recruit-files.md` | 지원서 파일 올리기·받기, 미리보기 형식 추가 |
| `deployment.md` | 배포 워크플로, 정적 export |
| `dependencies.md` | yarn, 버전 고정, 보안 패치 |
| `artifact-lifecycle.md` | 문서를 어디에 남기나 |

## 옮기면 안 되는 파일

- `CLAUDE.md`, `.claude/settings.json`, `.claude/rules/`는 Claude Code가 정해진 위치에서 읽는다. `docs/`로 옮기면 적용되지 않는다.
- `.claude/README.md`, `HACKING.md`, `rules/artifact-lifecycle.md`는 백엔드 레포에도 같은 경로로 있다. 한쪽만 옮기면 짝이 어긋난다.

## 새 문서를 쓸 때

| 내용 | 위치 |
|---|---|
| 사람이 결론을 찾아 읽는 문서 | `docs/<주제>.md` |
| 특정 파일을 고칠 때 알아야 하는 규칙 | `.claude/rules/<주제>.md` (`paths:` 지정) |
| 모든 작업에 필요한 규칙 | `CLAUDE.md` |
| 조사 메모, 계획, 진행 상황 | `.claude/work/<과제>/` (커밋되지 않음) |

루트에 새 문서를 만들지 않는다. 문서를 추가하거나 옮기면 위 표도 고친다. 자세한 기준은 [`artifact-lifecycle.md`](../.claude/rules/artifact-lifecycle.md)에 있다.
