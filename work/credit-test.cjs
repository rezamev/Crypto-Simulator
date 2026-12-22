const fs=require('node:fs'),assert=require('node:assert/strict');
const source=['engine','loans','events','achievements'].map(n=>fs.readFileSync('work/'+n+'.js','utf8')).join('\n');
function near(a,b){assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)}
function signal(){}
eval(source+`
function wait(n){for(let k=0;k<n;k++)advance()}
function reconcile(){near(value(),s.initial+s.stats.real+floating())}
for(const term of TERMS){
 createGame(1);
 near(availableCredit(),80000);assert.ok(borrow(80001,term));
 assert.equal(borrow(80000,term),'');near(availableCredit(),0);near(value(),100000);
 assert.ok(borrow(1,term));const due=projected();
 wait(term*60-1);assert.ok(s.loan);wait(1);assert.equal(s.loan,null);near(s.cash,180000-due);
 near(due,80000*(1+.005*term/24));reconcile()
}
createGame(2);
s.cash+=50000;near(availableCredit(),120000);s.cash-=50000;
borrow(10000,24);wait(720);near(debt(),10025);near(value(),99975);
const quoted=projected(5000);borrow(5000,72);near(projected(),quoted);near(dueIn(),720);
assert.ok(repay(debt()+1));repay(5025);near(s.loan.principal,10000);near(s.loan.interest,0);
wait(720);near(s.cash,99950);reconcile();
createGame(3);borrow(80000,6);
assert.equal(order(0,true,90000,s.coins[0].p*.1),'');
assert.equal(openPosition(1,1,1,10000),'');
assert.ok(free()<projected()&&s.cash>projected());wait(360);
assert.equal(s.positions.length,1);assert.equal(s.orders.length,0);assert.equal(s.loanHistory[0].cancelled,1);reconcile();
createGame(4);borrow(80000,6);wait(359);
assert.equal(order(0,true,65000,0),'');assert.equal(order(1,true,40000,0),'');
assert.equal(order(0,false,free(0),s.coins[0].p*2),'');
assert.equal(order(1,true,2000,s.coins[1].p*.5),'');
assert.equal(openPosition(2,1,1,25000),'');assert.equal(openPosition(6,-1,1,15000),'');
assert.ok(s.cash<debt());wait(1);
assert.ok(!s.orders.length&&!s.positions.length&&s.coins.every(c=>!c.q&&!c.cost));
assert.equal(s.loanHistory[0].kind,'还贷清仓');assert.equal(s.loanHistory[0].spot,2);assert.equal(s.loanHistory[0].contracts,2);
assert.ok(s.cash>0);reconcile();
createGame(5);borrow(80000,6);wait(359);
openPosition(0,1,1,5000);order(1,true,150000,0);record(1,s.coins[1].p*.05,5000);wait(1);
assert.ok(s.cash<0&&s.cash===value());near(availableCredit(),0);assert.ok(borrow(1,24));assert.ok(openPosition(0,1,1,1));assert.ok(order(0,true,1,0));reconcile();
const balance=s.cash;wait(150);near(s.cash,balance);assert.ok(validCredit(s));
console.log('Negative cash retained',balance);
createGame(6);borrow(80000,6);wait(359);s.cash=projected();wait(1);near(s.cash,0);
createGame(7);borrow(80000,6);wait(359);order(7,true,150000,0);
record(7,s.coins[7].p*8,10);assert.ok(!quote(7,false,s.coins[7].q).complete);
wait(1);assert.equal(s.coins[7].q,0);reconcile();
createGame(8);
for(let id=0;id<scenarios.length;id++){
 scenarioNews(id);const e=s.news[0];assert.ok(validNews(e));
 wait(e.follow-s.t);
 assert.ok(s.news.some(n=>n.scenario===id&&n.stage!==0&&n.t===s.t));
 assert.ok(s.news.every(validNews))
}
createGame(9);s.nextScenario=2;let seen=[s.news[0].scenario];
for(let k=0;k<50;k++){
 wait(s.nextScenario-s.t);const id=s.recentScenarios[0];assert.ok(!seen.slice(-20).includes(id));seen.push(id)
}
for(let k=0;k<40;k++){
 createGame(k+10);borrow(1234.56,6);
 for(let j=0;j<67;j++){
  wait(4);borrow(cents(10+rand()*300),24);repay(cents(5+rand()*200));reconcile()
 }
 const due=projected();wait(dueIn());near(s.loanHistory[0].amount,due);reconcile()
}
console.log('PASS loan terms, draws, repayment, cash, frozen orders, deficit, forced sale, follow-ups and cooldown',stories.length,scenarios.length)
`)
