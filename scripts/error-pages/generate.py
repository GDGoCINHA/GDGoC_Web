"""public/errors/ 의 단일 HTML 에러 페이지를 생성한다. 사용법은 README.md 참고."""

import base64
import io
import json
import textwrap
from pathlib import Path
from string import Template

from fontTools import subset

SOURCE_DIR = Path(__file__).resolve().parent
ROOT = SOURCE_DIR.parent.parent
FONT_PATH = ROOT / "public/fonts/pretendard/PretendardVariable.woff2"
LOGO_PATH = ROOT / "public/icons/gdgocIcon/pc.svg"
OUTPUT_DIR = ROOT / "public/errors"

LINE = "rgba(240,240,240,0.26)"
EMBER = "#91baff"

# src/components/ui/dusk/StatusFigure.tsx 와 같은 그림이다.
FIGURES = {
    "unauthorized": (
        f'<path d="M0 20H88" stroke="{EMBER}"/>'
        f'<path d="M88 20H290" stroke="{LINE}" stroke-dasharray="3 7"/>'
        f'<circle cx="299" cy="20" r="8" stroke="{EMBER}"/>'
    ),
    "forbidden": (
        f'<path d="M0 20H190" stroke="{EMBER}"/>'
        f'<path d="M190 4V36" stroke="{EMBER}" stroke-width="3"/>'
        f'<path d="M204 20H320" stroke="{LINE}"/>'
    ),
    "not-found": (
        f'<path d="M0 20H112" stroke="{EMBER}"/>'
        f'<circle cx="112" cy="20" r="3" fill="{EMBER}"/>'
        '<circle cx="208" cy="20" r="3" fill="#666666"/>'
        f'<path d="M211 20H320" stroke="{LINE}"/>'
    ),
    "error": (
        f'<path d="M0 20H132L144 6L160 34L172 20" stroke="{EMBER}" stroke-linejoin="round"/>'
        f'<path d="M172 20H320" stroke="{LINE}"/>'
    ),
}

# 모든 버튼은 JS 없이도 동작하는 링크다. 스크립트는 더 나은 목적지로 바꿔 줄 뿐이다.
ACTIONS = {
    "home": '<a class="$style" href="/">홈으로 이동</a>',
    # 빈 href 는 현재 주소를 다시 불러온다.
    "retry": '<a class="$style" href="">다시 시도</a>',
    "back": '<a class="$style" href="/" data-back>이전 페이지로</a>',
    "login": '<a class="$style" href="/login/" data-login>로그인하기</a>',
}

SCRIPTS = {
    # 우리 사이트에서 넘어왔을 때만 뒤로 간다. 새 탭으로 열렸으면 돌아갈 기록이 없어 홈으로 간다.
    "back": """
document.querySelector('[data-back]').addEventListener('click', function (event) {
  if (history.length > 1 && document.referrer.indexOf(location.origin + '/') === 0) {
    event.preventDefault()
    history.back()
  }
})""",
    # 로그인한 뒤 막혔던 페이지로 돌아오게 한다.
    "login": """
document.querySelector('[data-login]').href =
  '/login/?next=' + encodeURIComponent(location.pathname + location.search)""",
}


def build_font(text: str) -> str:
    """text 에 나오는 글자만 남긴 폰트를 base64 WOFF2 로 돌려준다."""
    options = subset.Options(flavor="woff2")
    font = subset.load_font(str(FONT_PATH), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    buffer = io.BytesIO()
    subset.save_font(font, buffer, options)
    return base64.b64encode(buffer.getvalue()).decode()


def render(page: dict, template: Template, css: str, logo: str) -> str:
    styles = ("button primary", "button")
    actions = [
        Template(ACTIONS[action]).substitute(style=style)
        for action, style in zip(page["actions"], styles, strict=True)
    ]
    scripts = [
        f"<script>{SCRIPTS[action]}\n</script>" for action in page["actions"] if action in SCRIPTS
    ]
    return template.substitute(
        code=page["code"],
        title=page["title"],
        description=page["description"],
        figure=FIGURES[page["figure"]],
        actions="".join(actions),
        script="\n".join(scripts),
        css=css,
        logo=logo,
    )


def main() -> None:
    pages = json.loads((SOURCE_DIR / "pages.json").read_text(encoding="utf-8"))
    template = Template((SOURCE_DIR / "template.html").read_text(encoding="utf-8"))
    css = textwrap.indent((SOURCE_DIR / "style.css").read_text(encoding="utf-8").strip(), " " * 6).lstrip()
    logo = LOGO_PATH.read_text(encoding="utf-8").strip()
    logo = logo.replace("<svg ", '<svg aria-hidden="true" ', 1)

    # 페이지마다 따로 만들지 않고, 전체에 쓰인 글자로 폰트를 한 번만 만든다.
    text = "\u00a0" + "".join(render(page, template, "", "") for page in pages)
    css = css.replace("__FONT__", build_font(text))

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for page in pages:
        path = OUTPUT_DIR / f"{page['code']}.html"
        path.write_text(render(page, template, css, logo), encoding="utf-8", newline="\n")
    print(f"{len(pages)}개 생성: {OUTPUT_DIR.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
