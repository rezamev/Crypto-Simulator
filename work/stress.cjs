const fs=require('fs'),assert=require('node:assert/strict');
const engine=['engine','loans','events','achievements'].map(n=>fs.readFileSync('work/'+n+'.js','utf8')).join('\n');
eval(engine+`
function signal(){}
createGame(42);s.seed=1273534;
for(let k=0;k<16000;k++){
 if(k%3===0){
 let i=Math.floor(rand()*8),buy=rand()<.52,frac=rand()<.14?1:rand(),lim=rand()<.32?s.coins[i].p*(1+(rand()-.5)*.04):0;
 let result=order(i,buy,frac*free(buy?-1:i)/(buy?1+fee:1),lim);
 }
 if(k%9===0)openPosition(k%8,k%2===0?1:-1,1+k%30,free()*.06);
 if(k%13===0&&s.positions.length)settle(last(s.positions),k%2===0?1:.5);
 if(k%33===0)publish(k%8,k%2===0?1:-1,'test');
 if(k%17===0&&s.orders.length)s.orders.shift();
 advance();
 if(s.cash-locked()<-1e-6||s.coins.some((c,i)=>c.q-locked(i)<-1e-6||!Number.isFinite(c.p)||c.cost<-.00001))throw Error('balance '+k);
 assert(Math.abs(value()-s.initial-s.stats.real-floating())<.00001,'P&L mismatch '+k);
}
console.log('PASS',s.t,s.stats,stories.length,s.posts.length,s.news.length)
`)
