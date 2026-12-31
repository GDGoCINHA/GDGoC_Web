# 프로젝트: GDGoC INHA 프론트엔드

인하대학교 GDGoC 공식 웹사이트. 백엔드 API는 별도 리포(`GDGoCINHA/GDGoC_Server`, Spring Boot)에서 관리한다.

## 기술 스택

- Next.js 15 (App Router) — **`output: 'export'` 정적 사이트**
- React 18.3 / TypeScript 5.9
- Tailwind CSS 4 (`@tailwindcss/postcss`)
- NextUI + HeroUI
- axios (인증 클라이언트)
- framer-motion (애니메이션), lucide-react·react-icons (아이콘)

패키지 매니저는 **yarn**을 쓴다 (배포 워크플로우 기준).

## 디렉터리 구조

```
src/
├── app/          라우트. board·club·dashboard·recruit·event·profile·login·signup
├── components/   {도메인}/ 와 ui/ (dusk · design-system · common · feedback)
├── services/     도메인별 백엔드 호출 함수
├── lib/          api(인증·공개 클라이언트) · auth(토큰 저장·갱신 판정) · toast · seo
├── hooks/  context/  utils/  types/
├── constant/     학과·모집 상수, navigation/(메뉴 정의)
└── styles/globals.css   색·글자 토큰
public/errors/    생성물. scripts/error-pages/ 로 만든다
public/homecoming/  Next 밖의 독립 정적 페이지
docs/             사람이 읽는 문서
.claude/          AI 규칙과 훅
```

## 아키텍처 규칙

- CRITICAL: **이 프로젝트에는 서버가 없다.** `next.config.ts`의 `output: 'export'`로 정적 파일을 생성해 S3에 올린다. SSR·ISR·Route Handler·미들웨어·서버 액션은 **동작하지 않는다.** 데이터는 클라이언트에서 백엔드 API를 직접 호출해 가져온다.
- CRITICAL: 인증이 필요한 요청은 `src/lib/api/authorizedClient.ts`(axios) 또는 `authorizedFetch.ts`를 통한다. `axios`를 새로 생성해 직접 호출하지 않는다 — 토큰 주입과 401 재발급 인터셉터를 우회하게 된다. 비로그인도 보는 공개 조회는 `publicClient.ts` 를 쓴다.
- CRITICAL: 백엔드 주소는 `NEXT_PUBLIC_BASE_API_URL`로 주입된다. **빌드 타임에 번들로 인라인되므로 런타임에 바꿀 수 없다.** 하드코딩하지 않는다.
- CRITICAL: 403 은 전역에서 처리하지 않는다. 요청한 화면이 처리하고, 판정은 `isPermissionDenied` 로 한다 — `status === 403` 만 보면 로그인 만료를 권한 부족으로 오인한다. 자세한 규칙은 `.claude/rules/forbidden.md`.
- 경로 별칭은 `@` → `src`, `@public` → `public` (`next.config.ts`의 webpack alias).
- 컴포넌트는 `src/components/{도메인}/`, 공용 UI는 `src/components/ui/`에 둔다. 새 화면은 Dusk 디자인을 쓴다 (`docs/DESIGN_SYSTEM.md`).
- `trailingSlash: true`이므로 내부 링크 경로 끝에 슬래시가 붙는다.
- 이미지는 `unoptimized: true` — `next/image` 최적화가 꺼져 있다.

## 코드 작성 원칙

- **가독성**: 이름만 보고 역할을 알 수 있게 짓는다. 함수와 파일은 한 가지 일만 한다. 주석에는 코드로 알 수 없는 **이유**를 적는다.
- **확장성**: 값이나 종류가 늘어날 곳은 조건문을 화면마다 늘리지 말고 한곳의 정의로 모은다 (예: `src/constant/navigation/`). 지금 필요 없는 옵션이나 추상화를 미리 만들지는 않는다.
- **지속가능성**: 새로 만들기 전에 기존 컴포넌트·훅·서비스를 찾아 쓴다. 의존성은 꼭 필요할 때만 추가한다. 쓰지 않게 된 코드는 같은 작업에서 지운다. 동작이나 구조가 바뀌면 관련 문서와 `.claude/rules/`도 함께 고친다.

## 개발 프로세스

### 작업 순서

1. **이슈를 먼저 만든다.** 코드를 고치기 전에 같은 이슈가 있는지 찾고, 없으면 만든다. `develop` → `main` 릴리스 PR 은 예외다.
2. `develop`에서 브랜치를 만든다.
3. 작은 단위로 커밋한다.
4. `yarn build`를 통과시키고, 바뀐 화면을 브라우저에서 직접 확인한다.
5. `develop`으로 PR 을 올린다. PR 하나에는 이슈 하나의 변경만 담는다.

### 이슈

`.github/ISSUE_TEMPLATE/`의 템플릿을 골라 항목을 그대로 채운다. `gh issue create --body`는 템플릿을 자동으로 넣지 않으므로, 파일을 읽고 같은 제목 형식과 항목으로 쓴다.

| 종류 | 템플릿 | 제목 |
|---|---|---|
| 새 기능 | `신규-기능-개발.md` | `[Feat] {제목}` |
| 버그 | `문제-수정-요청.md` | `[NeedFix] {제목}` |
| 리팩터링·정리·문서 | `할일-요청.md` | `[Todo] {제목}` |

### 브랜치

`{종류}/{영문 소문자 내용}` 형식으로, 이름만 보고 무엇을 하는지 알 수 있게 짓는다. 단어는 하이픈 하나로 잇고 2~4단어로 쓴다. 만들기 전에 기존 이름을 보고 같은 기능은 같은 단어를 쓴다.

```bash
gh pr list --state merged --limit 30 --json headRefName --jq '.[].headRefName'
```

- 종류: `feature`, `fix`, `refactor`, `chore`, `docs`
- 좋은 예: `feature/recruit-member-alert`, `fix/mobile-search-overflow`
- 쓰지 않는다: `claude/brave-gauss-fg78zz`(도구가 만든 임의 이름), `feature/issue-5`(번호만 있는 이름). 도구가 이런 이름을 만들었으면 push 전에 바꾼다.

### 커밋

- 형식은 `{종류}(#이슈번호): 내용` 이다. 예: `fix(#502): 모바일 검색창 가로 넘침 수정`
- 종류: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`
- **커밋 하나에는 한 가지 변경만 담는다.** 리팩터링과 기능 변경, 포맷 정리와 로직 수정을 섞지 않는다. 각 커밋은 그 자체로 빌드되어야 한다.
- `git add .` 대신 파일을 지정하고, 커밋 전에 `git diff --cached`로 무관한 변경이 없는지 확인한다.

### PR

- `.github/PULL_REQUEST_TEMPLATE.md`의 항목과 체크리스트를 그대로 채운다. `gh pr create --body`도 템플릿을 자동으로 넣지 않는다.
- 제목은 `{종류}(#이슈번호): 제목`, 본문에는 `Closes #이슈번호`를 적는다.
- 확인하지 못한 항목은 체크하지 않고, 하지 못한 검증은 본문에 적는다.

### 배포와 코드 스타일

- 작업 브랜치 → `develop` → `main` 순으로 올린다. PR을 열면 CI(`ci.yml`)가 `yarn build`를 돌린다.
- 코드 스타일은 Prettier가 강제한다. 단 **`yarn format`은 쓰지 마라** — 아래 함정 참고. 만진 파일만 지정해 돌린다.

```bash
npx --yes yarn@1.22.22 prettier --write src/app/board/events/new/page.tsx
```

## 명령어

```bash
yarn dev            # 개발 서버
yarn build          # 정적 빌드 (out/ 생성)
yarn lint           # ESLint
yarn format         # ⚠️ 리포 전체 재포맷 — 쓰지 마라 (아래 함정)
yarn format:check   # 포맷 검사만 (읽기 전용이라 안전)
```

**테스트 스크립트는 없다.** 테스트 인프라가 구성돼 있지 않으므로 검증은 `yarn build`와 수동 확인에 의존한다.

## ⚠️ 이 프로젝트의 함정

코드만 읽어서는 드러나지 않는 것들. **작업 전에 반드시 인지할 것.**

### 운영 브랜치는 `main`이다

2026-12-24에 `master`에서 `main`으로 바꿨다(#446). 백엔드 리포와 같다. 원격에 `master`는 없으므로 옛 문서나 로컬에 남은 `master`를 기준으로 삼지 마라.

| 브랜치 | 배포 대상 | `NEXT_PUBLIC_APP_ENV` |
|---|---|---|
| `develop` push | 개발 S3 버킷 | `dev` |
| `main` push | **운영 S3 버킷** | `production` |

머지가 곧 배포다. 승인 단계가 없으며, 빌드 후 S3 sync(`--delete`) → CloudFront 캐시 무효화까지 자동 실행된다.

또한 **`develop`을 거치지 않고 `main`으로 직접 머지되는 경우가 있다.** 그래서 `develop`이 `main`보다 뒤쳐져 있을 수 있다. 작업을 시작하기 전에 두 브랜치의 차이를 확인하라. `develop` → `main` 머지 커밋은 늘 나오므로 뺀다.

```bash
git log --no-merges --oneline origin/develop..origin/main
```

### `yarn format`은 리포 전체를 재포맷한다

이 리포는 Prettier 기준으로 정리된 적이 **없다.** 그래서 `yarn format`을 한 번 돌리면 변경 파일이 아니라 **100개 가까운 파일이 수정되고**(2026-12-31 기준 98개) diff가 통째로 오염된다. 만진 파일만 지정해 돌려라.

이미 돌려버렸다면 — **`git status`가 거짓말을 한다.** `core.autocrlf=true`인 PC(주로 Windows)에서는 Prettier가 LF로 다시 쓰므로 `git checkout -- .`로 내용을 복원해도 워킹트리는 LF로 남아 100개 넘는 파일이 `M`으로 보인다. 판정은 **`git diff --stat`으로 한다** — EOL만 다른 파일은 blob이 같아 커밋에 들어가지 않는다. 커밋을 마친 뒤 `git checkout -- .`을 한 번 더 돌리면 EOL까지 정리된다.

되돌릴 때 내 변경만 남기는 필터:

```bash
KEEP="src/a.ts|src/b.tsx"
git diff --name-only -z | grep -zvE "^($KEEP)$" | xargs -0 --no-run-if-empty git checkout --
```

이 필터는 **파일 단위**라, 만진 파일 *안에* 섞인 무관한 재배치(JSX 줄바꿈 등)는 안 지워진다. 커밋 전에 `git diff --cached`를 눈으로 읽는 수밖에 없다.

---

나머지 함정은 해당 파일을 건드릴 때 자동으로 로드된다 — `.claude/rules/` 참조.

## 관련 문서

- `docs/INDEX.md` — **전체 문서 목록과 새 문서를 둘 위치.** 루트에 문서를 새로 만들지 않는다
- `docs/DESIGN_SYSTEM.md` — 색 토큰과 컴포넌트. 화면을 만들거나 스타일을 고치기 전에 읽는다
- `.claude/README.md` — 훅이 안 뜨거나 이상하게 동작할 때
- `.claude/HACKING.md` — 훅을 고치거나 부모 폴더에 설치할 때
