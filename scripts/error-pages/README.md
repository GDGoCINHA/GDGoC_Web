# 에러 페이지 생성기

`public/errors/{코드}.html` 을 만든다. 배포하면 `/errors/{코드}.html` 로 올라간다.

오리진이 죽어도 보여야 하므로 CSS·로고·폰트를 HTML 한 파일에 모두 넣는다. 폰트는 페이지에 쓰인 글자만 남긴다. 그래서 문구를 바꾸면 HTML 을 직접 고치지 말고 다시 생성해야 한다.

```bash
pip install -r scripts/error-pages/requirements.txt
python scripts/error-pages/generate.py
```

| 고칠 것 | 파일 |
|---|---|
| 문구, 버튼 구성, 코드 추가 | `pages.json` |
| 스타일 | `style.css` |
| 마크업 | `template.html` |
| 선 그림, 버튼 동작 | `generate.py` |

디자인은 `src/components/ui/dusk/StatusScreen.tsx`, `StatusFigure.tsx`, `EmberBackdrop.tsx` 를 따른다. 한쪽을 바꾸면 다른 쪽도 맞춘다.

## CloudFront 등록

사용자 지정 오류 응답이 지원하는 코드는 **400, 403, 404, 405, 414, 416, 500, 501, 502, 503, 504** 뿐이다. 응답 페이지 경로에 `/errors/{코드}.html` 을 넣고, 응답 코드는 원래 코드와 같게 둔다.

나머지 코드의 파일은 자동으로 연결되지 않는다. Lambda@Edge 의 origin-response 등에서 직접 내려줘야 한다.

오류 응답은 배포 전체에 적용된다. 같은 배포에 API 오리진이 있으면 API 의 JSON 에러도 HTML 로 바뀐다.
