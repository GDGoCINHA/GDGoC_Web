"""Generate the standalone CloudFront error pages in public/errors/.

Each page inlines its CSS, logo and a subset font, so it renders even when the
origin that serves the site's assets is down. The look mirrors
src/components/ui/dusk/StatusScreen.tsx; keep the two in sync.

Usage: pip install fonttools brotli && python scripts/generate_error_pages.py
"""

import base64
import html
import io
from pathlib import Path
from typing import NamedTuple

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
FONT_PATH = ROOT / "public/fonts/pretendard/PretendardVariable.woff2"
LOGO_PATH = ROOT / "public/icons/gdgocIcon/pc.svg"
OUTPUT_DIR = ROOT / "public/errors"

LINE = "rgba(240,234,228,0.26)"
EMBER = "#d08155"

# Same drawings as src/components/ui/dusk/StatusFigure.tsx
FIGURES = {
    "unauthorized": f'<path d="M0 20H88" stroke="{EMBER}"/><path d="M88 20H290" stroke="{LINE}" stroke-dasharray="3 7"/><circle cx="299" cy="20" r="8" stroke="{EMBER}"/>',
    "forbidden": f'<path d="M0 20H190" stroke="{EMBER}"/><path d="M190 4V36" stroke="{EMBER}" stroke-width="3"/><path d="M204 20H320" stroke="{LINE}"/>',
    "not-found": f'<path d="M0 20H112" stroke="{EMBER}"/><circle cx="112" cy="20" r="3" fill="{EMBER}"/><circle cx="208" cy="20" r="3" fill="#6b626b"/><path d="M211 20H320" stroke="{LINE}"/>',
    "error": f'<path d="M0 20H132L144 6L160 34L172 20" stroke="{EMBER}" stroke-linejoin="round"/><path d="M172 20H320" stroke="{LINE}"/>',
}

# An empty href points at the current URL, so "retry" works without JavaScript.
HOME = ("홈으로 이동", "/", "")
RETRY = ("다시 시도", "", "")
BACK = ("이전 페이지로", "/", "data-back")
LOGIN = ("로그인하기", "/login/", "data-login")

SCRIPTS = {
    # Go back only when the visitor came from this site and this tab has history
    # (a link opened in a new tab has none); otherwise follow the link home.
    "data-back": "document.querySelector('[data-back]').addEventListener('click',function(e){"
    "if(history.length>1&&document.referrer.indexOf(location.origin+'/')===0){e.preventDefault();history.back()}})",
    # Return to the blocked page after login.
    "data-login": "document.querySelector('[data-login]').href='/login/?next='+"
    "encodeURIComponent(location.pathname+location.search)",
}


class Page(NamedTuple):
    code: int
    figure: str
    title: str
    description: str
    primary: tuple[str, str, str]
    secondary: tuple[str, str, str]


PAGES = [
    Page(400, "error", "잘못된 요청입니다", "주소가 올바른지 확인한 뒤 다시 시도해 주세요.", HOME, BACK),
    Page(401, "unauthorized", "로그인이 필요합니다", "로그인하면 이 페이지를 볼 수 있습니다.", LOGIN, HOME),
    Page(403, "forbidden", "접근 권한이 없습니다", "이 페이지에 접근할 수 없습니다.", HOME, BACK),
    Page(404, "not-found", "페이지를 찾을\u00a0수\u00a0없습니다", "주소가 바뀌었거나 삭제된 페이지입니다.", HOME, BACK),
    Page(405, "forbidden", "허용되지 않은 요청입니다", "이 주소에서는 요청한 방식을 사용할 수 없습니다.", HOME, BACK),
    Page(414, "error", "주소가 너무 깁니다", "주소를 줄이거나 홈에서 다시 찾아 주세요.", HOME, BACK),
    Page(416, "error", "요청한 범위를 불러올\u00a0수\u00a0없습니다", "파일을 처음부터 다시 받아 주세요.", HOME, BACK),
    Page(500, "error", "페이지를 불러오지 못했습니다", "다시 시도해도 같은 화면이 나오면 Tech팀에 알려 주세요.", RETRY, HOME),
    Page(501, "error", "지원하지 않는 요청입니다", "서버가 이 요청을 처리하는 기능을 지원하지 않습니다.", HOME, BACK),
    Page(502, "error", "서버 응답에 문제가 있습니다", "잠시 후 다시 시도해 주세요. 계속되면 Tech팀에 알려 주세요.", RETRY, HOME),
    Page(503, "error", "지금은 이용할\u00a0수\u00a0없습니다", "점검 중이거나 접속이 몰리고 있습니다. 잠시 후 다시 시도해 주세요.", RETRY, HOME),
    Page(504, "error", "서버 응답이 늦어지고 있습니다", "잠시 후 다시 시도해 주세요. 계속되면 Tech팀에 알려 주세요.", RETRY, HOME),
]

CSS = """\
@font-face{font-family:"Pretendard Error";src:url(data:font/woff2;base64,%FONT%) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0}
html{background:#1b1622;color-scheme:dark;-webkit-text-size-adjust:100%}
body{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:48px;min-height:100vh;min-height:100svh;overflow-x:hidden;padding:30px clamp(20px,4vw,44px) 34px;background:radial-gradient(120% 86% at 50% 118%,rgba(208,129,85,.16) 0%,rgba(208,129,85,0) 60%),radial-gradient(90% 70% at 12% 6%,rgba(110,74,134,.16) 0%,rgba(110,74,134,0) 62%),#1b1622;color:#f0eae4;font-family:"Pretendard Error",Pretendard,system-ui,sans-serif;line-height:1.5;word-break:keep-all;-webkit-font-smoothing:antialiased}
body::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.28;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")}
a{color:inherit;text-decoration:none}
a:focus-visible{outline:2px solid #d08155;outline-offset:3px}
.brand{display:inline-flex;align-items:center;gap:11px;margin:-10px;padding:10px;font-size:13px;color:#968b91}
.brand svg{display:block;width:auto;height:22px;opacity:.85}
main{display:flex;flex-direction:column;align-items:flex-start;gap:22px;width:100%;max-width:476px;margin:0 auto}
.status{display:flex;align-items:center;gap:20px;width:100%;margin-bottom:6px;font-size:15px;font-weight:500;color:#d08155}
.status svg{display:block;width:100%;min-width:0;max-width:320px;height:auto}
h1{font-size:clamp(30px,4.6vw,58px);font-weight:600;line-height:1.16;letter-spacing:-.04em;text-wrap:balance}
main p{font-size:15px;line-height:1.7;color:#b1a6ac}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.button{padding:11px 22px;border:1px solid rgba(240,234,228,.2);border-radius:999px;font-size:14px;line-height:20px;white-space:nowrap;color:#cbc1c6;transition:color .15s,background-color .15s,border-color .15s}
.button:hover{border-color:rgba(240,234,228,.5);color:#f0eae4}
.button:active{transform:scale(.97)}
.primary{padding:12px 24px;border:0;background:#d08155;font-weight:500;color:#241c22}
.primary:hover{background:#f0eae4;color:#1b1622}
footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 20px;font-size:13px;color:#968b91}"""

TEMPLATE = """\
<!doctype html>
<!-- Generated by scripts/generate_error_pages.py. Do not edit by hand. -->
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1b1622">
<title>{code} {title} | GDGoC INHA</title>
<style>
{css}
</style>
</head>
<body>
<header><a class="brand" href="/">{logo}<span>GDGoC INHA</span></a></header>
<main>
<div class="status"><span>{code}</span><svg aria-hidden="true" viewBox="0 0 320 40" fill="none" stroke-width="1.5">{figure}</svg></div>
<h1>{title}</h1>
<p>{description}</p>
<div class="actions">{actions}</div>
</main>
<footer><span>모두가 함께하는 성장을 꿈꿉니다.</span><span>Inha University</span></footer>
{script}</body>
</html>
"""


def build_font(text: str) -> str:
    """Return the font reduced to the glyphs in `text`, as base64 WOFF2."""
    options = subset.Options(flavor="woff2")
    font = subset.load_font(str(FONT_PATH), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    buffer = io.BytesIO()
    subset.save_font(font, buffer, options)
    return base64.b64encode(buffer.getvalue()).decode()


def render_button(action: tuple[str, str, str], class_name: str) -> str:
    label, href, hook = action
    return f'<a class="{class_name}" href="{href}"{" " + hook if hook else ""}>{label}</a>'


def render(page: Page, css: str, logo: str) -> str:
    hooks = [action[2] for action in (page.primary, page.secondary) if action[2]]
    return TEMPLATE.format(
        code=page.code,
        title=html.escape(page.title),
        description=html.escape(page.description),
        figure=FIGURES[page.figure],
        actions=render_button(page.primary, "button primary") + render_button(page.secondary, "button"),
        script="".join(f"<script>{SCRIPTS[hook]}</script>\n" for hook in hooks),
        css=css,
        logo=logo,
    )


def main() -> None:
    logo = LOGO_PATH.read_text(encoding="utf-8").strip().replace("<svg ", '<svg aria-hidden="true" ', 1)
    # One shared subset: printable ASCII plus every character the pages use.
    text = "".join(map(chr, range(0x20, 0x7F))) + "".join(render(page, "", "") for page in PAGES)
    css = CSS.replace("%FONT%", build_font(text))

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for page in PAGES:
        path = OUTPUT_DIR / f"{page.code}.html"
        path.write_text(render(page, css, logo), encoding="utf-8", newline="\n")
        print(f"{path.relative_to(ROOT)} ({path.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
