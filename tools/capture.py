#!/usr/bin/env python3
"""Records the README GIFs frame by frame.

The page exposes a manual clock (window.__manual, window.__fdt, window.__step),
so every frame advances exactly 1/12 s no matter how slow the GPU is. Works in
headless Chromium with SwiftShader.

    python3 -m http.server 8766            # from the repo root, in another shell
    pip install playwright && python3 -m playwright install chromium
    python3 tools/capture.py               # frames land in tools/frames/
    sh tools/make_gifs.sh                  # frames -> media/*.gif
"""
import asyncio,sys,os,subprocess,shutil
FR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'frames')
from playwright.async_api import async_playwright
W,Hh=int(os.environ.get('VW',800)),int(os.environ.get('VH',450))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    pg=await b.new_page(viewport={"width":W,"height":Hh})
    await pg.goto("http://localhost:8766/index.html")
    await pg.wait_for_function("document.body.classList.contains('ready')",timeout=120000)
    await pg.wait_for_timeout(1500)
    await pg.evaluate("window.__manual=true;window.__fdt=1/12")
    await pg.wait_for_timeout(500)
    async def rec(name,n,pre=None,each=None):
      d=fFR+"/{name}";shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
      if pre: await pg.evaluate(pre)
      for i in range(n):
        if each: await pg.evaluate(each.replace('#',str(i)))
        await pg.evaluate("__step(1)")
        await pg.screenshot(path=f"{d}/{i:04d}.png")
      print(name,'done',flush=True)
    await rec('hero',72,"__heroReset()")
    await pg.evaluate("__step(30)")
    await pg.screenshot(path=FR+"/still_hero.png")
    d=FR+"/shatter";shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    await pg.evaluate("__play('all')")
    for i in range(30):
      await pg.evaluate("__step(1)");await pg.wait_for_timeout(150)
      await pg.screenshot(path=f"{d}/{i:04d}.png")
    print('shatter done',flush=True)
    await pg.evaluate("document.getElementById('pick').classList.remove('open')")
    await rec('startups',72,"__step(20);document.querySelector('[data-mode=startups]').click();__step(30);__bq.shopos()")
    await pg.screenshot(path=FR+"/still_startups.png")
    await rec('pubs',72,"document.querySelector('.modes [data-m=pubs]').click();__go('indiranagar');__step(36);__bq.visit(__bq.ALL.find(a=>a.kind==='pubs'&&a.name==='Toit'))")
    await pg.screenshot(path=FR+"/still_pubs.png")
    await rec('fx',72,"document.getElementById('cX').click();__go('koramangala');__step(30)","if(#%14==0)__fx(Math.floor(#/14)+1)")
    await pg.evaluate("__fx(0);__cheat('SILKBOARD')")
    await rec('cheat',36,None)
    await pg.evaluate("document.querySelector('.modes [data-m=cafes]').click();__step(40);document.getElementById('bKit').click()")
    await pg.screenshot(path=FR+"/still_kit.png")
    await b.close()
asyncio.run(main())
