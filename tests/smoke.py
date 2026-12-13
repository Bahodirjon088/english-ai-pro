import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-background-networking','--disable-sync','--no-first-run'])
        ctx = await b.new_context(viewport={'width':1280,'height':800}, bypass_csp=True); pg = await ctx.new_page()
        errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html')
        await pg.wait_for_function('window.EAP_READY===true', timeout=10000)
        for scr in ['home','texts','read/t-a1-routine','dict','practice','stats','settings']:
            await pg.goto('http://localhost:8765/index.html#/'+scr); await pg.wait_for_timeout(400)
            await pg.screenshot(path='shots/'+scr.replace('/','_')+'.png')
        print('errors:', errs)
        await b.close()
asyncio.run(main())
