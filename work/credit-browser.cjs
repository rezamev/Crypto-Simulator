const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/Tidal.html')).href;
(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'chrome',headless:true});
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4000);
  const run=cmd=>p.evaluate(cmd),click=sel=>p.click(sel),shot=name=>p.screenshot({path:'work/'+name+'.png',fullPage:true});
  await p.goto(url);await run('setSpeed(0)');assert.ok((await p.title()).includes('币圈模拟器'));
  await click('#creditNav');await click('[data-act="borrow"]');await p.selectOption('#loanTerm','6');
  await click('[data-act="loanAll"]');assert.equal(await p.inputValue('#loanAmount'),'80000.00');
  await shot('draw');await click('#loanConfirm');
  assert.deepEqual(await run('[s.cash,value(),dueIn(),projected()]'),[180000,100000,360,80100]);
  await run('for(let k=0;k<90;k++)advance();paint();save()');
  await click('#credit [data-act="repay"]');await p.fill('#loanAmount','25025');await click('#loanConfirm');
  assert.equal(await run('debt()'),55000);await run("document.getElementById('toast').className=''");
  await shot('credit');
  await p.reload();await run('setSpeed(0)');assert.deepEqual(await run('[s.loan.principal,dueIn()]'),[55000,270]);
  await click('nav [data-page="1"]');await click('[data-filter="3"]');await shot('scenarios');
  assert.ok(await p.locator('.feed').count()>=2);
  await click('nav [data-page="0"]');await click('[data-coin="1"]');await p.fill('#amount','130000');await click('#submit');
  await run('record(1,s.coins[1].p*.05,100);paint()');await shot('deficit');
  await run('for(let i=0;i<270;i++)advance();paint();save()');
  const balance=await run('s.cash');assert.ok(balance<0);
  await p.reload();await run('setSpeed(0)');assert.equal(await run('s.cash'),balance);
  await click('#creditNav');await shot('negative');
  assert.equal(await run('s.loanHistory[0].kind'),'还贷清仓');
  await p.setViewportSize({width:390,height:844});await shot('credit-small');assert.ok(await run('document.body.scrollWidth<=innerWidth'));
  await run(`createGame(11);s.cash=s.initial=10000;s.followers=600;openPosition(0,1,2,120);const a=JSON.parse(pack());a.version=2;
   for(const k of ['loan','loanNotice','loanHistory','interestCost','nextScenario','recentScenarios'])delete a[k];
   a.news=a.news.filter(n=>n.scenario===undefined);a.events=a.news;
   localStorage.setItem(V2,JSON.stringify(a));localStorage.removeItem(KEY);dirty=false`);
  await p.reload();await run('setSpeed(0)');
  assert.deepEqual(await run('[s.version,s.initial,s.followers,s.positions.length,s.loan]'),[3,10000,700,1,null]);
  assert.deepEqual(errors,[]);console.log('PASS UI loan lifecycle, news, negative cash reload, v1.1 migration')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
