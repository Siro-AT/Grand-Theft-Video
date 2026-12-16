"""Integration check with Chromium and Playwright. Run against Vite, from the project root."""

from pathlib import Path
import os
from playwright.sync_api import sync_playwright

# Only the frame scheduler is replaced. Drive the real movement, controls,
# camera, occlusion tests and take scoring. Never teleport or change progress.
scheduler = """
window.tick = (n=1, paint=false)=>{
  for(let i=0;i<n;i++) {
    move(.02);
    draw(performance.now(),.02);
  }
  if(paint){
    r.shadowMap.needsUpdate=true;
    render(s,c);
  }
  return {x:pos.x,z:pos.z,stage,mode,finder,active,held:rig.parent===julian.body,
    parts:target.children.length,hint:hud.innerText,dialog:dialog.innerText}
}
"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
        args=["--enable-unsafe-swiftshader"],
    )
    page = browser.new_page(viewport={"width": 820, "height": 520})
    page.set_default_timeout(240000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "console", lambda m: errors.append(m.text[:250]) if m.type == "error" else None
    )
    page.on(
        "response", lambda r: errors.append(r.url[:120]) if r.status >= 400 else None
    )

    def inject(route):
        res = route.fetch()
        src = res.text()
        assert "requestAnimationFrame(frame);" in src
        route.fulfill(
            response=res,
            body=src.replace("requestAnimationFrame(frame);", "") + scheduler,
        )

    page.route("**/main.js*", inject)
    page.goto(os.getenv("GTV_URL", "http://localhost:3000"))
    page.wait_for_function("!!window.tick")

    def tick(n=1):
        return page.evaluate("n=>tick(n)", n)

    def shot(name):
        page.evaluate("tick(1,true)")
        page.screenshot(path="screenshots/v9/" + name + ".png")

    def hold(key, n):
        page.keyboard.down(key)
        state = tick(n)
        page.keyboard.up(key)
        return state

    def press(key):
        page.keyboard.press(key)
        return tick()

    def lock(want):
        page.wait_for_function("v=>!!document.pointerLockElement===v", arg=want)

    def record(photo=None):
        state = press("r")
        assert "Bild passt" in state["hint"], state
        for i in range(10):
            page.wait_for_timeout(420)
            tick(2)
            if i == 4 and photo:
                shot(photo)
        state = press("r")
        lock(False)
        print(state, flush=True)
        return state

    page.mouse.click(375, 345)
    lock(True)
    assert tick()["parts"] >= 20
    hold("ArrowLeft", 41)
    shot("Lounge")
    hold("ArrowRight", 41)
    state = hold("a", 60)
    print("Table", state, flush=True)
    assert -1.32 < state["x"] < -1.28, state
    hold("d", 16)
    hold("w", 89)
    assert press("e")["mode"] == "Briefing"
    lock(False)
    press("Enter")
    lock(True)
    assert press("e")["held"]
    tick(36)
    shot("Drehbereit")
    press("c")
    press("f")
    press("r")
    tick(3)
    assert "Zu kurz" in press("r")["dialog"]
    lock(False)
    press("Enter")
    lock(True)
    assert record("Weit")["stage"] == 3
    press("Enter")
    lock(True)
    press("c")
    hold("ArrowLeft", 59)
    hold("s", 112)
    hold("d", 92)
    press("c")
    press("f")
    for _ in range(6):
        page.mouse.wheel(0, -100)
    page.wait_for_timeout(350)
    print("Detail", tick(), flush=True)
    assert record("Sucher")["mode"] == "Abschluss"
    shot("Abschluss")
    state = press("Enter")
    assert state["stage"] == 0 and not state["held"] and abs(state["x"] + 0.12) < 0.001
    lock(True)
    press("p")
    lock(False)
    assert not errors, errors
    print("Studio OK")
    browser.close()
