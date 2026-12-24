"""Optional Chromium multitouch integration test. Python playwright + Chromium required."""
import os
from playwright.sync_api import sync_playwright
URL=os.environ.get("GAME_URL","http://localhost:8080/")+"?test=1"
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage","--enable-unsafe-swiftshader"])
    context=browser.new_context(viewport={"width":844,"height":390},device_scale_factor=2,is_mobile=True,has_touch=True)
    page=context.new_page()
    errors=[]
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.goto(URL)
    page.locator("#easy").tap()
    page.locator("#start").tap()
    page.locator("canvas").wait_for()
    page.wait_for_function("window.__demo.game?.isRunning")
    page.wait_for_timeout(350)
    assert page.evaluate("window.__demo.battle.player.maxHp")==12000
    assert page.evaluate("window.__demo.audio")=="running"
    page.evaluate("""() => {
      const b=window.__demo.battle; const [p,a,c,d]=b.fighters;
      Object.assign(p,{x:800,y:950,charge:100});Object.assign(a,{x:905,y:950,hp:6000}); 
      Object.assign(c,{x:1270,y:1080});Object.assign(d,{x:300,y:1080});
      for(const e of [a,c,d]) {e.botThink=30;e.botDir={x:0,y:0};}
    }""")
    page.wait_for_timeout(100)
    def point(selector,dx=0,dy=0,id=1):
        b=page.locator(selector).bounding_box()
        return {"x":b["x"]+b["width"]/2+dx,"y":b["y"]+b["height"]/2+dy,"id":id}
    cdp=context.new_cdp_session(page)
    move=point("#move",30,0,1)
    attack=point("#attack",id=2)
    special=point("#super",id=3)
    cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[move,attack,special]})
    page.wait_for_timeout(350)
    ids=page.evaluate("window.__demo.input.activePointers")
    print("three independent pointers:", ids)
    assert len(set(ids.values()))==3 and None not in ids.values()
    assert page.evaluate("window.__demo.battle.player.x")>800
    assert page.evaluate("window.__demo.battle.fighters[1].hp")<5100
    assert page.evaluate("window.__demo.battle.player.charge")<=20  # super spent; the held attack may already have hit once
    page.screenshot(path="/tmp/mongle-battle.png")
    cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    page.wait_for_timeout(100)
    assert all(v is None for v in page.evaluate("window.__demo.input.activePointers").values())
    x=page.evaluate("window.__demo.battle.player.x")
    page.wait_for_timeout(150)
    assert abs(page.evaluate("window.__demo.battle.player.x")-x)<.1
    cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[move,attack]})
    page.wait_for_timeout(50)
    cdp.send("Input.dispatchTouchEvent",{"type":"touchCancel","touchPoints":[]})
    assert all(v is None for v in page.evaluate("window.__demo.input.activePointers").values())
    page.locator("#pause").tap()
    assert page.locator("#overlay").is_visible()
    page.locator("#resume").tap()
    page.evaluate("window.__demo.battle.fighters.slice(1).forEach(f=>f.alive=false)")
    page.wait_for_function("!document.querySelector('#again').hidden")
    assert page.locator("#modal-stars").inner_text()=="★ +10"
    assert page.evaluate("JSON.parse(localStorage.getItem('mongle-brawl-save-v1')).stars")==10
    page.locator("#home-btn").tap()
    assert page.locator("#stars").inner_text()=="10"
    page.reload()
    assert page.locator("#stars").inner_text()=="10"
    page.evaluate("localStorage.setItem('mongle-brawl-save-v1',JSON.stringify({stars:70,unlocked:['bear'],wins:7}))")
    page.reload()
    page.locator('[data-hero="rabbit"]').tap()
    assert page.locator("#stars").inner_text()=="70"  # choosing a locked hero spends nothing yet
    page.locator("#start").tap()
    assert page.locator("#stars").inner_text()=="40"
    assert page.locator("#home").is_visible()
    page.reload()
    assert "보유" in page.locator('[data-hero="rabbit"]').inner_text()
    page.evaluate("document.querySelector('#mute').click()")
    page.reload()
    assert page.locator("#mute").text_content()=="×"
    page.set_viewport_size({"width":390,"height":844})
    page.locator("#start").tap()
    page.wait_for_function("window.__demo.game?.isRunning")
    for selector in ["#move","#attack","#super"]:
        b=page.locator(selector).bounding_box()
        assert b["x"]>=0 and b["y"]>=0 and b["x"]+b["width"]<=390 and b["y"]+b["height"]<=844
    page.screenshot(path="/tmp/mongle-portrait.png")
    assert not errors,errors
    print("PASS: three simultaneous touches, automatic aim + charge, super, release/cancel, audio, pause, rewards, unlock persistence, portrait viewport, no page errors")
    browser.close()
