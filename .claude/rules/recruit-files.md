---
paths:
  - "src/components/recruit/files/**"
  - "src/services/recruit/recruitFileClient.ts"
  - "src/document-viewer/**"
  - "scripts/copy-pdfjs-assets.mjs"
  - "scripts/build-document-viewer.mjs"
---

# 지원서 파일을 건드릴 때

지원서 파일은 개인정보다. 공개 파일(게시판·소모임·랜딩)과 다루는 방법이 다르다.

- **화면과 상태에 AWS 주소를 두지 않는다.** 올리기와 받기 모두 `recruitFileClient.ts` 로 서버를 거친다. 공개 파일의 `uploadClient.ts` 를 쓰지 않는다.
- **외부 뷰어(구글·MS 문서 보기 등)에 넘기지 않는다.** 미리보기는 모두 브라우저 안에서 그린다.
- 받은 파일은 메모리에만 둔다. 미리보기와 카드의 썸네일은 10분이 지나면 지운다(`usePreviewExpiry`).

## 미리보기 형식을 늘릴 때

1. `previews/` 에 `FilePreviewProps` 를 받는 컴포넌트를 만든다. 그릴 수 없으면 `onFail()` 을 부른다.
2. `previewRegistry.ts` 에 확장자를 한 줄 더한다. 라이브러리가 지원서 화면에 실리지 않게 `dynamic` 으로 부른다.

미리보기 창은 화면 높이를 다 쓰는 세로 flex 다(`DuskDialog` 의 `fill`). 높이를 `vh` 로 정하지 말고 `flex-1` 로 채운다. 320px 휴대폰, 가로로 눕힌 휴대폰(844x390), PC 에서 확인한다.

지원자가 올린 파일이라 조작됐을 수 있다고 본다. 큰 파일이 화면을 멈추지 않게 그리는 양에 상한을 둔다.

DOCX·XLSX·PPTX·ZIP 은 모두 압축 파일이다. 라이브러리에 넘기기 전에 `assertSafeArchive` 로 푼 크기, XML 크기, 쪽 수를 확인한다(ZIP 은 이름만 읽어 풀지 않는다). 쪽 수 상한은 PDF 와 함께 `previews/limits.ts` 에 둔다.

## DOCX·PPTX 는 틀 안에서만 그린다

`src/document-viewer/` 는 Next 번들이 아니다. `scripts/build-document-viewer.mjs` 가 `public/document-viewer/` 로 따로 묶고, `DocumentFrame.tsx` 가 `iframe sandbox` 안에서 실행한다. 이 라이브러리들은 문서 속 글자를 `innerHTML` 로 넣기도 해서, 사이트 안에서 바로 그리면 조작된 문서가 로그인 토큰을 가져갈 수 있다.

- `sandbox` 에 `allow-same-origin` 을 더하지 않는다. 격리가 풀린다.
- 틀 안에는 사이트의 토큰·API 를 넘기지 않는다. 주고받는 말은 `protocol.ts` 에만 정한다.
- 이 폴더를 고치면 `yarn dev` 를 다시 켜야 반영된다.

## PDF 가 비어 보이면

글꼴을 넣지 않은 한글 PDF 는 `public/static/pdfjs/{버전}/` 의 cMap 이 있어야 보인다. `yarn dev`·`yarn build` 앞에서 `prepare:previews` 가 만든다. `npx next build` 처럼 직접 실행하면 만들어지지 않는다. DOCX·PPTX 가 안 열릴 때도 이것부터 확인한다.
