const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const programs = require('../data/programs.json');
const sources = require('../data/sources.json');

async function run(browser, reducedMotion) {
  const page = await browser.newPage({ viewport: {width:1920,height:1080}, reducedMotion });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://hub.test' || url.pathname.includes('..')) return route.abort();
    return route.fulfill({ path:path.join('web',url.pathname) });
  });
  await page.addInitScript(catalog => {
    const state = window.fixture = { ids:[], active:0, peak:0, summaries:[], delay:8 };
    window.__TAURI__ = { core:{invoke:async (cmd,args) => {
      switch (cmd) {
        case 'get_catalog': return catalog;
        case 'get_version_cache': return {};
        case 'reveal_catalog': state.ready = true; return;
        case 'is_internet_available': return true;
        case 'start_version_check_log': return 'test';
        case 'finish_version_check_log': state.summaries.push(args.summary); return;
        case 'append_version_check_log': return;
        case 'check_version':
          state.ids.push(args.programId);
          state.peak = Math.max(state.peak,++state.active);
          await new Promise(resolve => setTimeout(resolve,state.delay));
          state.active--;
          if (state.fail) return {ok:false,reason:'network-timeout'};
          return {ok:true,version:'9.8.7'};
        case 'set_version_cache': state.cache=args.cache; return true;
        default: throw Error(cmd);
      }
    }}};
  }, {programs,sources});
  await page.goto('https://hub.test/index.html');
  await page.waitForFunction(()=>window.fixture.ready);
  assert.equal(await page.locator('#startupScreen').isVisible(),false);
  assert.equal(await page.locator('#grid .card').count(),20);
  assert.equal(await page.evaluate(()=>fixture.ids.length),0);
  await page.locator('[data-page="2"]').first().click();
  await page.fill('#search','CrystalDiskMark');
  await page.waitForFunction(()=>document.querySelectorAll('#grid .card').length===1);
  await page.fill('#search','');
  await page.click('#refreshBtn');
  await page.waitForFunction(()=>fixture.summaries.length===1);
  const a=await page.evaluate(()=>fixture);
  assert.equal(new Set(a.ids).size,77);
  assert.equal(a.ids.length,77);
  assert.equal(a.peak,5);
  assert.equal(a.summaries[0].deferred,0);
  await page.evaluate(()=>{fixture.fail=true;fixture.delay=700;fixture.ids=[]});
  await page.click('#refreshBtn');
  await page.waitForFunction(()=>fixture.active>0);
  assert.equal(await page.locator('.loading-spinner').evaluate(el=>getComputedStyle(el).animationIterationCount),'infinite');
  const stop = page.locator('#stopRefresh');
  const box = await stop.boundingBox();
  assert.equal(box.width,106);
  assert.equal(box.height,28);
  const count = await page.locator('#loadingCount').boundingBox();
  assert.ok(box.y > count.y + count.height);
  await stop.click();
  assert.equal(await stop.textContent(),'Остановка…');
  assert.ok(await stop.evaluate(el=>el.offsetWidth===106 && el.offsetHeight===28 && el.scrollWidth<=el.clientWidth));
  await page.waitForFunction(()=>fixture.summaries.length===2);
  const b=await page.evaluate(()=>fixture);
  assert.equal(b.summaries[1].status,'cancelled');
  assert.equal(b.summaries[1].deferred+b.ids.length,77);
  assert.equal(b.cache[b.ids[0]].version,'9.8.7');
  assert.equal(b.active,0);
  assert.deepEqual(errors,[]);
  console.log(reducedMotion,'passed',a.ids.length,b.summaries[1]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try { for(const mode of ['reduce','no-preference']) await run(browser,mode); }
  finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
