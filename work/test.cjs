const pw=require('playwright'),url=require('url').pathToFileURL(require('path').resolve('outputs/Tidal.html')).href,assert=require('node:assert/strict');
(async()=>{let b=await pw.chromium.launch({channel:process.argv[2]||'chrome',headless:true});try{
let p=await b.newPage({viewport:{width:1366,height:768},acceptDownloads:true});p.setDefaultTimeout(3600);let errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:'))errs.push('network '+r.url())});
const ev=arg=>p.evaluate(arg),click=sel=>p.click(sel),act=n=>click('[data-act="'+n+'"]'),shot=n=>p.screenshot({path:'work/'+n+'.png',fullPage:true});
await p.goto(url);await click('[data-speed="0"]');assert.equal(await ev('speed'),0);
assert.equal(await ev('valid(JSON.parse(pack()))'),true);console.log('save bytes',await ev('pack().length'));
assert.deepEqual(await ev('[s.cash,s.followers,value(),s.done.length]'),[100000,0,100000,0]);
await shot('initial');
await click('[data-coin="3"]');await click('[data-pct="100"]');await click('#submit');
assert.ok(await ev('s.coins[3].q>0&&s.cash<.02&&s.cash>=0'));console.log('market buy',await ev('[s.cash,s.coins[3].q,s.coins[3].p,s.stats]'));
await click('[data-buy="0"]');await click('[data-limit="1"]');await p.fill('#limit','18');await click('[data-pct="50"]');await click('#submit');assert.ok(await ev('s.orders.length===1&&free(3)<s.coins[3].q*.51'));await shot('order');
await click('[data-cancel]');assert.ok(await ev('s.orders.length===0&&free(3)===s.coins[3].q'));
await click('[data-limit="0"]');await click('[data-pct="100"]');await click('#submit');
assert.ok(await ev('s.coins[3].q===0&&s.cash>0'));console.log('market sell',await ev('[s.cash,s.coins[3].q,s.stats]'));
await click('[data-buy="1"]');await click('[data-limit="1"]');await p.fill('#limit','10');await p.fill('#amount','1000');await click('#submit');assert.ok(await ev('s.orders.length===1&&Math.abs(locked()-1001)<.001'));
const cash=await ev('s.cash');await p.reload();await ev('setSpeed(0)');assert.equal(await ev('s.cash'),cash);assert.equal(await ev('s.orders.length'),1);
await click('[data-ledger="1"]');await click('[data-cancel]');await act('book');await act('close');await act('plot');await act('ma');await act('full');await p.keyboard.press('Escape');await click('[data-period="60"]');await act('post');
await p.selectOption('#target','7');await p.fill('#body','月影看涨 <b>测试</b>');await click('#postForm button');
assert.equal(await ev('s.posts.length'),1);await click('[data-speed="20"]');await p.waitForFunction(()=>s.posts[0].res!==0,null,{timeout:8500});await click('[data-speed="0"]');console.log('post',await ev('s.posts[0]'));assert.ok(await ev('s.posts[0].acted>0&&s.posts[0].seen===s.posts[0].reach'));
await shot('social');await click('nav [data-page="2"]');await shot('assets');
await act('settings');const down=p.waitForEvent('download');await act('export');const download=await down;await download.saveAs('work/test.json');
await act('reset');await act('confirmReset');assert.equal(await ev('s.cash'),100000);await act('settings');await p.setInputFiles('#loadFile','work/test.json');await act('confirmImport');assert.equal(await ev('s.cash'),cash);assert.equal(await ev('s.posts.length'),1);
await ev('setSpeed(0)');await click('[data-coin="1"]');await click('[data-limit="1"]');await p.fill('#limit','4200');await p.fill('#amount','350');await click('#submit');assert.ok(await ev('s.coins[1].q>0&&s.orders.length===0'));console.log('limit filled');
await ev('for(let i=0;i<5000;i++)advance();paint();save()');assert.ok(await ev('valid(JSON.parse(pack()))'));console.log('simulation',await ev('[day(s.t),s.news.length,s.t,s.events.length,s.stats,pack().length]'));
await p.reload();assert.ok(await ev('s.t>=5000'));assert.deepEqual(errs,[]);console.log('PASS')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
