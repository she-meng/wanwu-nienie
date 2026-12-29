"""Offline interactions in Chromium. Set BROWSER_CHANNEL=chrome to use local Chrome."""

import os
from pathlib import Path

from playwright.sync_api import sync_playwright

PAGE = Path(__file__).resolve().parents[1] / "index.html"
CHECK_TOY = """i => {
  choose(i);
  const t = performance.now() / 1000;
  if (!start('test', keyPoint())) throw Error('Input missed: ' + names[i]);
  const finger = fingers.get('test');
  finger.age = .63;
  chip(finger, t + .63);
  end('test');
  if (!cleared) throw Error('No shell fragments: ' + names[i]);
  toPutty(t + .7, true);
  clutch();
  for (let k = 0; k < 60; k++) advanceGel(1/60);
  sampleGel();
  return phase === 2 && paste.length > 270 && foldProgress === 1 &&
    paste.every(p => Number.isFinite(p.x + p.y + p.h)) &&
    rho.filter(v => v > .77).length > 6500;
}"""


def run(chromium, software):
    errors = []
    browser = chromium.launch(
        channel=os.getenv("BROWSER_CHANNEL") or None,
        args=["--disable-webgl"] if software else [],
    )
    try:
        page = browser.new_page(
            viewport={"width": 390, "height": 844},
            has_touch=True, is_mobile=True, offline=True
        )
        page.on("pageerror", lambda error: errors.append(str(error)))

        def check_request(request):
            if not request.url.startswith(("file:", "data:", "blob:")):
                errors.append("Unexpected network request: " + request.url[:100])

        page.on("request", check_request)
        page.goto(PAGE.as_uri())
        page.wait_for_function("ready && !waitFrame")
        assert page.locator("#shelf .card").count() == 13
        page.locator("#smash").click()
        page.wait_for_function("phase === 2 && !waitFrame")
        before = page.evaluate("Array.from(rho, x => x > .77)")
        box = page.locator("#surface").bounding_box()
        session = page.context.new_cdp_session(page)

        def touch(action, *points):
            coords = [
                {"id": i + 1, "x": box["x"] + x * box["width"],
                 "y": box["y"] + y * box["height"]}
                for i, (x, y) in enumerate(points)
            ]
            session.send("Input.dispatchTouchEvent", {
                "type": "touch" + action, "touchPoints": coords,
            })

        touch("Start", (.31, .44), (.68, .54))
        assert page.evaluate("fingers.size") == 2
        for i in range(1, 10):
            touch("Move", (.31 - i*.024, .44 - i*.024), (.68 + i*.024, .54 + i*.024))
        touch("End")
        page.wait_for_function("!waitFrame")
        delta = page.evaluate("old => rho.filter((v, i) => (v > .77) !== old[i]).length", before)
        assert delta > 240, "Stretch did not persist"
        page.locator("#smash").click()
        page.wait_for_function("foldProgress === 1 && !waitFrame")
        page.locator("#reset").click()
        assert page.evaluate("phase === 0 && !paste.length")
        page.locator("#book").click()
        page.locator('#shelf [data-idx="5"]').click()
        page.locator("#tune").click()
        page.locator('#bag [value="2"]').click()
        page.locator("#apply").click()
        assert page.evaluate("index === 5 && recipe.bag === 2")
        page.locator("#tune").click()
        page.locator("#natural").click()
        page.locator("#apply").click()
        for i in range(13):
            assert page.evaluate(CHECK_TOY, i), f"Toy {i} failed"
        for width, height in [(320, 568), (430, 932), (1366, 824)]:
            page.set_viewport_size({"width": width, "height": height})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors
        print("PASS", page.evaluate("renderer.mode"), "13 toys, stretch, fold, reset, tuning")
    finally:
        browser.close()


if __name__ == "__main__":
    with sync_playwright() as toolkit:
        for disable_webgl in (False, True):
            run(toolkit.chromium, disable_webgl)
