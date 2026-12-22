const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/Tidal.html')).href;
(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'chrome',headless:true});
 try{
  const p=await b.newPage({viewport:{width:1366,height:840}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
  const run=cmd=>p.evaluate(cmd),click=sel=>p.click(sel),shot=name=>p.screenshot({path:'work/'+name+'.png'});
  const reload=async()=>{await p.reload();await run('setSpeed(0)')};
  await p.goto(url);await run('setSpeed(0)');await click('#badgeNav');
  assert.equal(await p.locator('.badgeTile').count(),18);
  await click('[data-act="badgeFilter"][data-k="1"]');assert.equal(await p.locator('.badgeTile').count(),0);
  await click('[data-act="badgeGroup"][data-k="1"]');assert.equal(await p.locator('.badgeTile').count(),36);
  await click('[data-act="badgeGroup"][data-k="2"]');assert.equal(await p.locator('.badgeTile').count(),20);
  await click('[data-act="goals"]');await click('#popup .icon');
  await run(`createGame(42);borrow(80000,6);openPosition(0,1,5,1000);order(1,true,150000,0);record(1,s.coins[1].p*.05,100);
  for(let i=0;i<360;i++)advance();paint();
  const old=JSON.parse(pack());old.version=3;delete old.career;for(const o of old.trades)delete o.netResult;
  localStorage.setItem(KEY,JSON.stringify(old));dirty=false`);
  await reload();
  const [cash,followers,profit]=await run('[s.cash,s.followers,s.stats.real]');
  assert.ok(cash<0&&await run('s.version===4&&s.career.earned.trade_1===-1&&s.career.best.negative&&s.career.best.auction&&s.career.best.draw&&s.career.best.lever'));
  await click('[data-act="dismissBill"]');await reload();await click('#workNotice button');
  await click('[data-act="badgeGroup"][data-k="2"]');await shot('badges');
  for(const width of [1024,971,740,390,360,320]){
   await p.setViewportSize({width,height:844});
   assert.ok(await run('document.body.scrollWidth<=innerWidth'),width+' overflow');
   assert.ok(await run("innerWidth>735||$('badgeNav').getBoundingClientRect().right<=$('clock').getBoundingClientRect().left"),width+' clock overlap');
   if(width===390)await shot('badges-small')
  }
  await click('[data-act="startShift"]');await run('for(let k=0;k<200;k++)advance();save()');await reload();
  assert.equal(await run('s.career.until-s.t'),160);assert.equal(await run('s.cash'),cash);
  await click('#workNotice button');await click('[data-act="skipShift"]');
  assert.deepEqual(await run('[s.cash,s.followers,s.stats.real,s.career.shifts,s.career.relief,s.career.until]'),[5000,followers,profit,1,-cash,null]);
  assert.ok(await run('!s.career.best.return&&!s.career.best.profit&&s.career.best.resetDebt'));
  await reload();assert.equal(await run('s.cash'),5000);
  await p.setViewportSize({width:1366,height:840});await p.fill('#amount','500');await click('#submit');
  assert.ok(await run('s.career.best.return&&s.cash<5000&&s.coins[0].q>0'));
  await click('#unlocked');assert.ok(await p.locator('.badgeTile.won').count()>0);
  await click('[data-act="badgeGroup"][data-k="1"]');await shot('badges-profit');
  await reload();assert.equal(await run('s.career.shifts'),1);
  assert.deepEqual(errors,[]);console.log('PASS achievement UI, v1.2 migration, forced sale, reload mid-shift, payout, re-entry and mobile layout')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
