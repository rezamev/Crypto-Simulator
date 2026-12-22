const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/Tidal.html')).href;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);
(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'chrome',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4000);
  const run=q=>p.evaluate(q),click=selector=>p.click(selector);
  await p.goto(url);await run('setSpeed(0);for(let k=0;k<45;k++)advance();paint()');
  assert.deepEqual(await run('[value(),s.followers,s.done.length]'),[100000,0,0]);
  await click('[data-mode="1"]');
  assert.equal(await p.locator('#levSelect option').count(),30);
  await click('[data-lev="30"]');await p.fill('#amount','1000');await click('#submit');
  assert.deepEqual(await run('[s.cash,value(),s.positions[0].lev,s.positions[0].dir]'),[98970,99970,30,1]);
  await click('[data-buy="0"]');await p.selectOption('#levSelect','13');
  await p.fill('#amount','2000');await click('#submit');
  assert.deepEqual(await run('[s.positions[0].lev,s.positions[0].dir,s.positions[1].lev]'),[13,-1,30]);
  await run('record(0,s.positions[0].entry*1.01,1);paint();save()');
  close(await run('contractPnl()'),40);close(await run('value()'),99984);
  await p.fill('#amount','500');await p.screenshot({path:'work/contracts.png',fullPage:true});
  await p.reload();await run('setSpeed(0)');assert.equal(await run('s.positions.length'),2);
  await click('[data-ledger="3"]');await click('[data-exit="2"]');await click('[data-part="0.5"]');
  close(await run('s.positions[0].margin'),1000);
  await run('record(0,s.positions[0].entry*1.1,1);paint()');
  assert.deepEqual(await run('[s.positions.length,s.positions[0].dir,s.trades[0].action,s.trades[0].pnl]'),[1,1,'强平',-1000]);
  await click('[data-exit="1"]');await click('[data-part="1"]');
  close(await run('value()-s.initial-s.stats.real'),0);
  assert.equal(await run('s.positions.length'),0);
  await run('createGame();order(0,true,40000,s.coins[0].p*.7);paint()');
  await click('[data-mode="1"]');await click('[data-lev="30"]');await click('[data-pct="100"]');await click('#submit');
  assert.ok(await run('s.positions.length===1&&free()<.02&&s.cash>=locked()'));
  await run('record(0,s.positions[0].entry*.95,1);paint()');
  assert.ok(await run('s.positions.length===0&&s.cash>=locked()&&s.trades[0].action==="强平"'));
  await click('[data-buy="0"]');await click('[data-lev="1"]');
  await p.setViewportSize({width:390,height:844});await p.screenshot({path:'work/contract-mobile.png',fullPage:true});
  assert.ok(await run('document.body.scrollWidth<=innerWidth'));
  const test=await run(`(()=>{
   createGame();
   for(const dir of [1,-1])for(let lev=1;lev<=30;lev++){
    if(openPosition(1,dir,lev,100))return false;
    const pos=s.positions[0];
    record(1,pos.entry*(1+dir*.01),1);
    if(Math.abs(unrealized(pos)-lev)>1e-6)return false;
    record(1,liquidation(pos),1);
    if(s.positions.length||s.trades[0].action!=='强平')return false;
    record(1,pos.entry,1)
   }
   return [0,31,2.1].every(l=>!!openPosition(0,1,l,1))
  })()`);
  assert.ok(test);
  await run(`createGame();s.cash=s.initial=10000;s.followers=321;s.equity=[10000];order(0,true,500,0);
   const oldSave=JSON.parse(pack());oldSave.version=1;delete oldSave.initial;delete oldSave.positions;localStorage.setItem(LEGACY,JSON.stringify(oldSave));localStorage.removeItem(KEY);dirty=false`);
  await p.reload();await run('setSpeed(0)');
  assert.deepEqual(await run('[s.version,s.initial,s.followers,s.positions.length,s.coins[0].q>0]'),[2,10000,421,0,true]);
  close(await run('value()-s.initial-floating()-s.stats.real'),0);
  assert.deepEqual(errors,[]);console.log('PASS contracts, fees, liquidation, isolated collateral, 60 directions/leverage cases, legacy save');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
