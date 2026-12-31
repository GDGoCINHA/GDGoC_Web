# 디자인 시스템

화면을 만들 때 어떤 색과 컴포넌트를 쓰는지 정리한다. 컴포넌트를 고칠 때 지킬 동작 규칙(버튼 피드백, 메뉴 정의, 상세 창)은 [`.claude/rules/design-system.md`](../.claude/rules/design-system.md)에 있다.

## 두 세대가 함께 있다

| 세대 | 위치 | 쓰는 곳 |
|---|---|---|
| **Dusk** (2026 리디자인) | `src/components/ui/dusk/`, `dusk-*`·`ember` 토큰 | 랜딩, 게시판, 소모임, 마이페이지, 지원, 로그인·회원가입 |
| **Admin** (Dusk 위의 운영 페이지용 이름) | `src/components/admin/dashboard/`, `admin-*` 토큰 | `/dashboard/**` |
| **Gdg** (초기 Figma 시스템) | `src/components/ui/design-system/` | 아래 일부 컴포넌트만 |

**새 화면은 Dusk로 만든다.** 운영 페이지는 Admin 상수를 쓴다.

`Gdg*` 중 제품 화면에서 직접 쓰는 것은 넷뿐이다(2026-12-31 기준).

| 컴포넌트 | 쓰는 곳 |
|---|---|
| `GdgSiteHeader` | 게시판·소모임·마이페이지·모집 |
| `GdgLogo` | 로그인·회원가입·모집·MBTI |
| `GdgMajorDropdown` | 회원가입, 비로그인 행사 신청 (`tone="dusk"`) |
| `GdgCheckbox` | MBTI |

나머지는 제품 화면이 직접 쓰지 않는다(`/design-system/` 미리보기나 다른 `Gdg*` 안에서만 보인다). 지금 상태는 이렇게 확인한다.

```bash
git grep -n "<GdgButton" -- src ':!src/components/ui/design-system'
```

## Dusk 부품

| 파일 | 내용 |
|---|---|
| `DuskShell` | 화면 바탕과 노을 배경 |
| `DuskForm` | `DuskField`와 입력칸·선택칸·버튼·칩의 클래스 상수(`DUSK_*`) |
| `DuskDialog` | 상세·편집 창 |
| `StatusScreen`, `StatusFigure`, `ForbiddenScreen` | 404·403·오류 화면 |
| `EmberBackdrop`, `BottomBarBlend` | 배경 그라디언트, iOS 하단 바 처리 |

상태 화면을 바꾸면 정적 에러 페이지도 맞춘다 → [`scripts/error-pages/README.md`](../scripts/error-pages/README.md)

## 색

토큰은 `src/styles/globals.css`의 `@theme`에서 정의한다. Tailwind 4가 `--color-*`를 클래스로 바로 만들어 준다.

| 토큰 | 용도 |
|---|---|
| `dusk-base`·`raise`·`slot`·`card`·`field` | 표면 |
| `dusk-ink-100`~`800` | 글자. 번호가 낮을수록 밝다 |
| `dusk-line`, `line-soft`, `line-dashed` | 괘선 |
| `ember`, `signal-ok`, `signal-err`, `tag-info`, `tag-event` | 강조와 상태 |
| `admin-*` | 운영 페이지용. 대부분 `dusk-*`를 가리킨다 |
| `black`, `white`, `gray-100`~`900`, `red`·`blue`·`green`·`yellow`(+`-400`) | 초기 팔레트. 기존 화면용 |

- 화면 코드에 HEX·RGB를 직접 적지 않는다. `bg-dusk-card`처럼 유틸리티 클래스를 쓴다.
- `text-[var(--color-red)]` 대신 `text-red`를 쓴다.
- 투명도와 섞은 색은 `bg-dusk-card/80`이나 `color-mix`로 기존 토큰에서 만든다.
- 새 색이 필요하면 `globals.css`에 토큰을 먼저 추가한다.

내가 바꾼 줄에 HEX가 들어갔는지 확인한다.

```bash
git diff -U0 -- src | grep -E '^\+.*#[0-9A-Fa-f]{6}'
```

MBTI·빙고 같은 행사 페이지와 일부 프로필 화면에는 예전 HEX가 남아 있다.

## 반응형과 글자

- 분기점은 `mobile:`(767px 이하)과 `pc:`(768px 이상)다. `globals.css`의 custom variant다.
- `typo-*`와 `layout-grid--*`는 초기 Gdg 시스템의 유틸리티다. 쓰는 것만 남겨 두었다. `layout-grid--*`는 `GdgSiteFooter`만 쓴다. 새 화면에 적용할 의무는 없다.

## Gdg 컴포넌트를 고칠 때

- `index.ts`에서 named export로 내보낸다. default export는 쓰지 않는다.
- 폭과 크기는 `controlMeta.ts`의 토큰을 쓴다.
- 미리보기는 `/design-system/`의 `DesignSystemShowcase`다. 검색에는 노출되지 않지만 운영에도 배포된다.
