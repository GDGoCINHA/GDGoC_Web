---
paths:
  - "src/components/**"
  - "src/styles/**"
---

# 컴포넌트를 만들거나 고칠 때

## 새로 만들기 전에 있는 것을 본다

**새 화면은 Dusk(`src/components/ui/dusk/`)로 만든다.** 어떤 색과 부품을 쓰는지는 `docs/DESIGN_SYSTEM.md` 에 있다. HEX 를 화면에 직접 적지 않는다.

초기 시스템인 `src/components/ui/design-system/index.ts` 가 `Gdg*` 를 배럴 export 한다.

```
GdgButton  GdgSegmentedButton  GdgTag  GdgColorTag  GdgCheckbox  GdgRadio
GdgInputField  GdgTextarea  GdgSearchField  GdgFieldContainer  GdgDropdown
GdgMajorDropdown  GdgFileCard  GdgUploadButton  GdgLogo  GdgGoogleLoginButton
GdgSiteHeader  GdgSiteFooter
```

이 중 제품 화면이 직접 쓰는 것은 `GdgSiteHeader`·`GdgLogo`·`GdgMajorDropdown`·`GdgCheckbox` 뿐이다. `Gdg*` 의 폭·크기는 `controlMeta.ts` 의 토큰을 쓴다. 임의 Tailwind 클래스를 새로 만들지 않는다.

## 서버에 요청하는 버튼은 세 가지를 보여준다

눌림 → 처리 중 → 성공·실패. 눌림은 `globals.css` 의 Button Feedback 이 모든 버튼에 준다. 나머지는 이렇게 한다.

```tsx
const { pending, busy, run } = useAction() // src/hooks/useAction.ts

<button
  disabled={busy}
  aria-busy={pending === 'delete'}
  onClick={() => run('delete', () => remove(id), { success: '삭제했습니다.' })}
>
```

- 스피너는 `aria-busy` 가 그린다. 누른 버튼에만 주고, 나머지는 `disabled` 로 잠근다.
- 결과는 `toast`(`src/lib/toast.ts`)로 알린다. 화면을 옮겨도 남는다. `alert` 는 쓰지 않는다.
- 입력 칸 옆에 오류를 보여주는 폼은 인라인 문구를 유지한다. 같은 실패를 두 번 알리지 않는다.
- 첫 조회 실패는 토스트가 아니라 화면의 오류 자리에 남긴다.

## 메뉴와 탭은 `src/constant/navigation/` 에서만 정한다

화면마다 메뉴 배열을 두었더니 옮길 때마다 항목과 순서가 바뀌었다. 화면은 메뉴를 만들거나 넘기지 않는다.

| 무엇 | 정의 | 그리는 곳 |
|---|---|---|
| 공개 화면 상단 메뉴 | `publicNav.ts` | `GdgSiteHeader` |
| 대시보드 주제·화면 탭, 첫 화면 목록 | `adminNav.ts` | `AdminShell` (`dashboard/layout.tsx`) |

- **고른 탭의 자리를 옮기지 않는다.** 강조와 `aria-current` 만 바뀐다.
- 항목이 달라지는 조건은 권한과 로그인 여부뿐이다. 빠져도 남은 항목의 순서는 그대로다.
- 헤더 오른쪽 끝은 `운영 → 내 정보(비로그인은 로그인)` 순서다. 랜딩만 그 뒤에 지원하기가 온다.
- 한 화면에만 필요한 링크(초대장 보기 등)는 헤더가 아니라 그 화면의 제목 줄에 둔다.
- 대시보드 화면을 늘리면 `adminNav.ts` 의 알맞은 주제에 한 줄 더한다. 탭과 첫 화면에 함께 나온다.
  `minRole`·`teams` 는 서버 `@Authorize` 와 같게 적는다.
- 헤더에서 로그인 정보로 글자를 바꿀 때는 `useHydrated` 를 거친다. 정적 HTML 은 비로그인 상태라 어긋난다.

## 운영 페이지의 바탕과 상세 창은 한 곳에서 정한다

- 운영 페이지의 바탕은 `dashboard/layout.tsx` 의 `DuskShell` 이 그린다. 화면에서 배경색을 주거나 `DuskShell` 을 또 감싸지 않는다.
- 제목·표·버튼·카드는 `components/admin/dashboard/adminStyles.ts` 상수를 쓴다. `admin-*` 색은 `dusk-*` 를 가리키므로 HEX 를 새로 적지 않는다.
- 상세·편집 창은 `components/ui/dusk/DuskDialog.tsx` 로 만든다. 읽기만 하는 창에만 `dismissible` 을 켠다. 입력하는 창에서 켜면 실수로 닫혀 적던 내용이 사라진다.
- 상세 창 위에 창을 또 열 수 있다. Esc 는 맨 위 창만 받는다. 창 안에 창 마크업을 직접 그리지 말고 `DuskDialog` 를 하나 더 연다.

## `GdgMajorDropdown` 은 `device` 를 꼭 넘긴다

타입은 선택이라 빠뜨려도 빌드가 통과한다. 하지만 기본값 `'auto'` 를 `GdgDropdown` 이 처리하지 못해 **편집 모드 진입 즉시 페이지가 크래시한다.** 실제로 배포된 적이 있다.

## 고치기 전에 그 컴포넌트가 렌더되는지 확인한다

```bash
grep -rn "<ComponentName" src/
```

지금은 지운 `MobileMenuDrawer` 는 정의만 있고 어디서도 호출되지 않았다. 그 안의 메뉴 항목을 고치고
"버그 수정 완료"로 보고한 적이 있다. 구현자도 리뷰어도 **렌더러가 도는 것까지만** 확인했다.

## 증상으로 원인을 찾을 때는 목적지로도 검색한다

`grep "마이페이지"` 로는 안 걸린다 — 진짜 원인이던 버튼이 **아이콘(svg)** 이었다.
문구뿐 아니라 이동 경로(`/dashboard`, `/login`)로도 찾는다.

## 화면이 도는 시점부터는 클릭이 리뷰보다 싸다

`user-profile` 은 정적 리뷰 29회를 통과하고도 배포 직후 3분 만에 버그 4건이 나왔다.
편집 진입 크래시, 학과 코드 노출, PC 헤더 버튼이 온보딩으로, 모바일 진입 수단 없음 —
전부 브라우저에서 한 번 눌러봤으면 즉시 드러날 것들이었다.
