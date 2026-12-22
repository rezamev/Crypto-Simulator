const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=['engine','loans','events','achievements'].map(n=>fs.readFileSync('work/'+n+'.js','utf8')).join('\n');
function near(a,b){assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)}
function signal(){}
eval(engine+`
const won=(k,n=1)=>s.career.earned[k+'_'+n]!==undefined;
function wait(n){for(let k=0;k<n;k++)advance()}
function reconcile(){near(value(),s.initial+s.stats.real+floating()+aidTotal())}
assert.equal(new Set(medals.map(m=>m.id)).size,74);
assert.deepEqual([0,1,2].map(k=>medals.filter(m=>m.group===k).length),[18,36,20]);
createGame(1);evaluate();assert.deepEqual(s.career.earned,{});
assert.ok(order(0,true,200000,0));assert.equal(order(0,true,100,s.coins[0].p/2),'');
assert.ok(!won('trade')&&!won('limit'));s.orders=[];
assert.equal(order(0,true,5000,s.coins[0].p*1.1),'');
assert.equal(s.career.earned.trade_1,0);assert.ok(won('buy')&&won('limit')&&!won('win'));
record(0,s.coins[0].p*1.1,1);evaluate();assert.ok(!won('win')&&!won('profit',100));
order(0,false,free(0),0);assert.ok(won('win')&&won('bigWin',100)&&won('profit',100));
assert.ok(publish(0,1,'测试'));assert.ok(won('post'));assert.equal(s.followers,650);
wait(1);assert.equal(s.career.earned.trade_1,0);reconcile();
createGame(2);openPosition(1,1,1,1000);assert.ok(!won('lever')&&!won('loss'));
record(1,s.coins[1].p*1.0015,1);settle(s.positions[0],.5);evaluate();
assert.ok(s.trades[0].pnl>0&&s.trades[0].netResult<0&&won('loss')&&!won('win')&&won('partial'));reconcile();
openPosition(2,-1,30,1000);record(2,s.coins[2].p*1.2,1);evaluate();
assert.ok(won('short')&&won('lever')&&won('maxLev')&&won('liquidated')&&won('bigLoss',1000));reconcile();
createGame(3);
for(const n of [500000,1000000,2000000,10000000]){
 s.stats.real=n-.01;evaluate();assert.ok(!won('profit',n));s.stats.real=n;evaluate();assert.ok(won('profit',n))
}
s.stats.real=-1e6;evaluate();assert.ok(won('deficit',1e6)&&won('profit',1e7)&&!won('bigWin',100));
createGame(4);openPosition(0,1,30,50000);record(0,s.coins[0].p*9,1);settle(s.positions[0],1);evaluate();
assert.ok(won('bigWin',1e7)&&won('profit',1e7));reconcile();
for(let i=0;i<105;i++){openPosition(0,1,1,10);settle(s.positions[0],1)}
assert.ok(s.trades.length===200&&won('bigWin',1e7)&&validCareer(s));reconcile();
createGame(5);borrow(80000,6);assert.ok(won('draw')&&won('principal',80000)&&!won('profit',100));
repay(100);assert.ok(won('repay')&&!won('paid'));repay(debt());assert.ok(won('paid'));
borrow(4000,6);wait(360);assert.ok(won('auto')&&!won('auction'));reconcile();
createGame(6);s.cash=1000.01;assert.ok(beginShift());s.cash=1000;
order(0,true,1,s.coins[0].p*.5);assert.ok(beginShift());s.orders=[];
order(0,true,1,0);assert.ok(beginShift());record(0,s.coins[0].p*.001,1);
assert.equal(order(0,false,free(0),0),'');assert.ok(canWork(s));borrow(1,6);assert.ok(beginShift());
for(const amount of [-10000000,-1000,0,.01,1000]){
 createGame(7);s.cash=amount;s.stats.real=s.cash-s.initial;evaluate();
 assert.equal(won('broke'),amount<.01001);assert.equal(won('negative'),amount<0);
 assert.equal(beginShift(),'');assert.ok(beginShift());assert.ok(borrow(1,6));assert.ok(order(0,true,1,0));assert.ok(openPosition(0,1,1,1));
 wait(amount<0?359:119);near(s.cash,amount);assert.ok(validCareer(s));assert.ok(!validCareer({...s,career:{...s.career,until:s.t+361}}));
 wait(1);near(s.cash,Math.max(amount,0)+5000);assert.equal(s.career.shifts,1);assert.ok(won('shift')&&!won('trade')&&!won('win')&&!won('profit',100));
 assert.equal(won('resetDebt'),amount<0);assert.ok(beginShift());wait(5);assert.equal(s.career.shifts,1);reconcile();
 order(0,true,500,0);assert.ok(won('return')&&!won('returnWin'));record(0,s.coins[0].p*1.5,1);order(0,false,free(0),0);
 assert.ok(won('returnWin')&&won('bigWin',100)&&!won('profit',100));reconcile()
}
console.log('PASS',medals.length,'medals, settlement fees, lifetime records, work eligibility, insolvency, large deficits and recovery')
`);
