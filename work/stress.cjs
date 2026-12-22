const fs=require('fs'),assert=require('node:assert/strict');
const engine=fs.readFileSync('work/engine.js','utf8');
eval(engine+`
function signal(){}
createGame();s.seed=1273534;
for(let k=0;k<16000;k++){
 if(k%3===0){
 let i=Math.floor(rand()*8),buy=rand()<.52,frac=rand()<.14?1:rand(),lim=rand()<.32?s.coins[i].p*(1+(rand()-.5)*.04):0;
 let result=order(i,buy,frac*free(buy?-1:i)/(buy?1+fee:1),lim);
 }
 if(k%33===0)publish(k%8,k%2===0?1:-1,'test');
 if(k%17===0&&s.orders.length)s.orders.shift();
 advance();
 if(s.cash-locked()<-1e-6||s.coins.some((c,i)=>c.q-locked(i)<-1e-6||!Number.isFinite(c.p)||c.cost<-.00001))throw Error('balance '+k);
 assert(Math.abs(value()-10000-s.stats.real-floating())<.00001,'P&L mismatch '+k);
}
console.log('PASS',s.t,s.stats,stories.length,s.posts.length,s.news.length)
`)
