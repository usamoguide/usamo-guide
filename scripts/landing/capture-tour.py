"""
Captures the lesson the landing page's hero tour scrolls through, and writes
the numbers the tour runs on.

With the site running locally (npm run dev on :8000):

    uv run --with playwright --with pillow python scripts/landing/capture-tour.py

Writes
  static/images/landing/lesson-preview-{1440,390}.{jpg,webp}  the still / first frame
  static/images/landing/tour/side-1440.webp       the module sidebar (fixed)
  static/images/landing/tour/article-1440.webp    the lesson column, tall
  static/images/landing/tour/toc-1440.webp        the table of contents (sticky)
  static/images/landing/tour/article-390.webp     the phone layout, tall
  src/styles/landing-tour.css                     sizes, stops and the TOC
                                                  highlight, in design pixels

Re-run it when the lesson or the lesson layout changes.
"""

import asyncio
import io
import json
import os
import sys

from PIL import Image
from playwright.async_api import async_playwright

BASE = os.environ.get("TOUR_BASE", "http://localhost:8000")
PATH = "/intermediate/shoelace-theorem-p1"
OUT = "static/images/landing"
TOUR = f"{OUT}/tour"
CSS = "src/styles/landing-tour.css"

# The features the tour stops at, in reading order: (selector, label).
# "selector@n" takes the nth match.
STOPS = [
    (".module-anatomy", "Every lesson mapped at a glance"),
    (".kind-tile@1", "Sections marked by kind"),
    (".math-display@4", "Typeset like a textbook"),
    ('.md-h2[data-kind="example"]', "Worked examples, step by step"),
]
ACTIVATION = 280  # a heading becomes current this far below the top (below the stops' lead)
MAX_HEIGHT = 7000

HIDE_OVERLAYS = """() => {
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if ((s.position === 'fixed') && !el.closest('aside, nav') && el.getBoundingClientRect().width < 200)
      el.style.visibility = 'hidden';
  }
}"""


def save(img: Image.Image, path: str, quality=72):
    img.save(path, "WEBP", quality=quality, method=6)


async def settle(pg):
    await pg.goto(BASE + PATH, wait_until="networkidle")
    await pg.wait_for_timeout(2500)
    close = pg.get_by_role("button", name="Close")
    if await close.count():
        await close.first.click()
    await pg.add_style_tag(content='[class*="fixed"][class*="bottom-20"] { display: none !important; }')
    await pg.evaluate(HIDE_OVERLAYS)
    await pg.wait_for_timeout(300)


async def measure_stops(pg, left):
    """Each stop's content box (the ink, not the full-width block)."""
    out = []
    for i, (sel, label) in enumerate(STOPS):
        box = await pg.evaluate(
            """(s) => { const [q, n] = s.split('@'); let e = document.querySelectorAll(q)[+(n || 0)];
               if (!e) return null; e = e.closest('h2, h3') || e;
               const r = document.createRange(); r.selectNodeContents(e);
               const c = r.getBoundingClientRect(), b = e.getBoundingClientRect();
               return [c.left + scrollX, b.top + scrollY, c.right - c.left, b.height]; }""",
            sel,
        )
        if box:
            out.append({"k": i, "label": label, "x": box[0] - left, "y": box[1], "w": box[2], "h": box[3]})
    return out


def read_keyframes(stops, travel, lead):
    """Scroll keyframes with a hold at each stop: [(percent, scroll)]."""
    targets = sorted({max(0, min(travel, round(s["y"] - lead))) for s in stops} | {travel})
    hold, start, end = 7.0, 5.0, 4.0
    moves = [b - a for a, b in zip([0] + targets[:-1], targets)]
    budget = 100 - start - end - hold * (len(targets) - 1)
    total = sum(moves) or 1
    frames, p, pos = [(0, 0), (start, 0)], start, 0
    for i, (t, m) in enumerate(zip(targets, moves)):
        p += budget * m / total
        frames.append((round(p, 2), t))
        if i < len(targets) - 1:
            p += hold
            frames.append((round(p, 2), t))
    frames.append((100, travel))
    return frames, targets


def css_frames(name, frames):
    body = "\n".join(f"  {p}% {{ --read: {v}; }}" for p, v in frames)
    return f"@keyframes {name} {{\n{body}\n}}\n"


def sum_of_ramps(base, steps, ramp=24):
    """calc(): base plus each step's delta, ramped in as --read passes its point."""
    terms = " ".join(
        f"+ {d} * clamp(0, (var(--read) - {a}) / {ramp}, 1)" for a, d in steps if d
    )
    return f"calc({base} {terms})" if terms else str(base)


async def desktop(p):
    b = await p.chromium.launch(channel="chrome", headless=True)
    pg = await b.new_page(viewport={"width": 1440, "height": 900})
    await settle(pg)

    # The still: the first frame of the tour and the no-motion fallback.
    shot = Image.open(io.BytesIO(await pg.screenshot())).convert("RGB")
    shot.save(f"{OUT}/lesson-preview-1440.jpg", "JPEG", quality=84, optimize=True, progressive=True)
    save(shot, f"{OUT}/lesson-preview-1440.webp", 80)

    left = await pg.evaluate(
        "() => document.querySelector('.lesson-frame').closest('.order-2').getBoundingClientRect().left"
    )
    left = round(left)
    save(shot.crop((0, 0, left, 900)), f"{TOUR}/side-1440.webp", 80)

    toc = await pg.evaluate(
        """() => { const t = document.querySelector('.lesson-toc'); const r = t.getBoundingClientRect();
           const links = [...t.querySelectorAll('a')].map(a => { const q = a.getBoundingClientRect();
             return { id: decodeURIComponent(a.hash.slice(1)), y: q.top - r.top, h: q.height }; });
           return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height, links }; }"""
    )
    toc_img = await pg.locator(".lesson-toc").screenshot()
    save(Image.open(io.BytesIO(toc_img)).convert("RGB"), f"{TOUR}/toc-1440.webp", 82)

    headings = await pg.evaluate(
        """(ids) => ids.map(id => { const e = document.getElementById(id);
             return e ? e.getBoundingClientRect().top + scrollY : null; })""",
        [l["id"] for l in toc["links"]],
    )
    stops = await measure_stops(pg, left)

    await pg.evaluate("() => { document.querySelector('.lesson-toc').style.visibility = 'hidden'; }")
    doc_h = await pg.evaluate("() => document.documentElement.scrollHeight")
    last = max((s["y"] for s in stops), default=MAX_HEIGHT)
    height = min(doc_h, MAX_HEIGHT, round(last + 900))
    tall = await pg.screenshot(full_page=True, clip={"x": left, "y": 0, "width": 1440 - left, "height": height})
    save(Image.open(io.BytesIO(tall)).convert("RGB"), f"{TOUR}/article-1440.webp", 70)
    await b.close()

    travel = height - 900
    frames, targets = read_keyframes(stops, travel, 230)

    # TOC highlight: the current heading's link, as --read passes each heading.
    marks = [(h - ACTIVATION, l) for h, l in zip(headings, toc["links"]) if h is not None]
    marks.sort(key=lambda m: m[0])
    first = marks[0][1]
    ys, hs, prev = [], [], first
    for a, l in marks[1:]:
        ys.append((round(max(a, 0)), round(l["y"] - prev["y"], 1)))
        hs.append((round(max(a, 0)), round(l["h"] - prev["h"], 1)))
        prev = l

    return {
        "left": left, "height": height, "travel": travel, "frames": frames,
        "toc": toc, "stops": stops, "targets": targets,
        "mark_y": sum_of_ramps(round(first["y"], 1), ys),
        "mark_h": sum_of_ramps(round(first["h"], 1), hs),
    }


async def phone(p):
    b = await p.chromium.launch(channel="chrome", headless=True)
    # 1.5x, not 2x: Chrome repeats the top of a full-page shot taller than
    # 16384 device pixels, and the lesson runs past 8192 CSS pixels.
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1.5, is_mobile=True, has_touch=True)
    pg = await ctx.new_page()
    await settle(pg)
    shot = Image.open(io.BytesIO(await pg.screenshot())).convert("RGB").resize((390, 844), Image.LANCZOS)
    shot.save(f"{OUT}/lesson-preview-390.jpg", "JPEG", quality=84, optimize=True, progressive=True)
    save(shot, f"{OUT}/lesson-preview-390.webp", 80)
    stops = await measure_stops(pg, 0)
    doc_h = await pg.evaluate("() => document.documentElement.scrollHeight")
    last = max((s["y"] for s in stops), default=MAX_HEIGHT)
    height = min(doc_h, 10000, round(last + 700))
    tall = Image.open(io.BytesIO(await pg.screenshot(full_page=True))).convert("RGB")
    tall = tall.crop((0, 0, 585, round(height * 1.5)))
    save(tall, f"{TOUR}/article-390.webp", 55)
    await b.close()
    travel = height - 844
    frames, targets = read_keyframes(stops, travel, 200)
    return {"height": height, "travel": travel, "frames": frames, "stops": stops}


def stop_vars(stops, frame_w, label_w=290):
    """Label beside the feature's content, or above it when there is no room."""
    rules = []
    for s in stops:
        right = s["x"] + s["w"] + 20
        if right + label_w <= frame_w - 12:
            x, y, ty = right, s["y"] + s["h"] / 2, "-50%"
        else:
            x, y, ty = max(12, min(s["x"], frame_w - label_w)), s["y"] - 10, "-100%"
        rules.append(
            f'.lx-callout[data-k="{s["k"]}"] {{ --cx: {round(x)}; --cy: {round(y)}; --ty: {ty}; --at: {round(s["y"])}; }}'
        )
    return rules


async def main():
    os.makedirs(TOUR, exist_ok=True)
    async with async_playwright() as p:
        d = await desktop(p)
        m = await phone(p)

    lead = 230
    d_rules = stop_vars(d["stops"], 1440 - d["left"])
    m_rules = stop_vars(m["stops"], 390)
    css = f"""/* Generated by scripts/landing/capture-tour.py: do not edit. */
/* Design pixels of the captured lesson; landing.css scales them with --u. */
.lx-screen {{
  --side-w: {d["left"]};
  --art-h: {d["height"]};
  --travel: {d["travel"]};
  --toc-x: {round(d["toc"]["x"] - d["left"])};
  --toc-y: {round(d["toc"]["y"])};
  --toc-w: {round(d["toc"]["w"])};
  --toc-h: {round(d["toc"]["h"])};
  --lead: {lead};
}}

.lx-scr-mark {{
  top: calc({d["mark_y"]} * var(--u));
  height: calc({d["mark_h"]} * var(--u));
}}

{chr(10).join(d_rules)}

{css_frames("lx-read", d["frames"])}
{css_frames("lx-read-phone", m["frames"])}
@media (max-width: 639px) {{
  .lx-screen {{
    --side-w: 0;
    --art-h: {m["height"]};
    --travel: {m["travel"]};
    --lead: 200;
  }}

{chr(10).join("  " + r for r in m_rules)}
}}
"""
    with open(CSS, "w") as f:
        f.write(css)
    print(json.dumps({"desktop": {k: d[k] for k in ("left", "height", "travel", "targets")},
                      "stops": [(s["label"], round(s["y"])) for s in d["stops"]],
                      "phone": {k: m[k] for k in ("height", "travel")}}, indent=1))


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
