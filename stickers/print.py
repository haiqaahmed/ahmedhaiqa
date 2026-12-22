"""Prints the text from facts.json onto the shells and saves sticker-1.webp to sticker-4.webp.
Needs: pip install playwright pillow. Then run: python3 print.py"""
import io, json, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright

here = pathlib.Path(__file__).resolve().parent
# Room for the text inside each shell (top, right, bottom, left) and the title colour.
LOOK = [("22% 14% 13% 13%", "#c4161c"), ("24% 12.5% 20% 12.5%", "#0b5a1e"), ("15% 13% 16% 13%", "#1230a8"), ("18% 14% 17% 14%", "#0b5a1e")]
with sync_playwright() as p:
    try:
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    except Exception:
        browser = p.chromium.launch()
    for n, (fact, (inset, colour)) in enumerate(zip(json.loads((here / "facts.json").read_text()), LOOK), 1):
        shell = here / "shells" / f"{n}.png"
        w, h = Image.open(shell).size
        html = f"""<style>
          @font-face {{ font-family: K; src: url(kalam.woff2); font-weight: 400; }}
          @font-face {{ font-family: K; src: url(kalam-bold.woff2); font-weight: 700; }}
          body {{ margin: 0; width: {w}px; height: {h}px; background: url(shells/{n}.png); }}
          div {{ position: absolute; inset: {inset}; display: flex; flex-direction: column; justify-content: center; text-align: center;
                 font: 400 41px/1.27 K; color: #33302c; text-wrap: balance; }}
          b {{ font-size: 48px; line-height: 1.12; margin-bottom: 10px; color: {colour}; }}
        </style><div><b>{fact['title']}</b>{fact['text']}</div>"""
        tmp = here / "_print.html"
        tmp.write_text(html, encoding="utf-8")
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(tmp.as_uri())
        page.evaluate("document.fonts.ready")
        over = page.evaluate("(d => d.scrollHeight - d.clientHeight)(document.querySelector('div'))")
        Image.open(io.BytesIO(page.screenshot(omit_background=True))).save(here / f"sticker-{n}.webp", quality=88, method=6)
        print(n, "too long by" if over > 0 else "fits", max(over, 0))
        tmp.unlink()
