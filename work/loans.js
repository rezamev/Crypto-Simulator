// Simulated USDT credit. Balances are booked in cents, with a single maturity for all draws.
const DAILY_RATE=.005, LOAN_RATIO=.8, TERMS=[6,24,72];
const cents=n=>Math.round(n*100)/100;
const wallet=()=>s.cash+sum(s.coins.map(c=>c.q*c.p))+marginUsed()+contractPnl();
const debt=()=>s.loan?cents(s.loan.principal+s.loan.interest):0;
const credit=()=>Math.floor(Math.max(0,value())*LOAN_RATIO*100+1e-7)/100;
const availableCredit=()=>Math.max(0,cents(credit()-debt()));
const dueIn=()=>s.loan?s.loan.due-s.t:0;
const accrued=(l,t)=>Math.max(0,cents(l.fraction+l.principal*DAILY_RATE*(t-l.since)/1440));
function projected(amount=0,hours=24){
 if(!s.loan)return cents(amount+cents(amount*DAILY_RATE*hours/24));
 const l=s.loan;
 return cents(debt()+amount+cents(l.fraction+l.principal*DAILY_RATE*(l.due-l.since)/1440+amount*DAILY_RATE*dueIn()/1440)-accrued(l,s.t))
}
function amortize(){
 const l=s.loan;
 // Carry sub-cent interest across changes in principal so repeated draws cannot reset the clock.
 l.fraction+=l.principal*DAILY_RATE*(s.t-l.since)/1440-accrued(l,s.t);
 l.since=s.t
}
function loanLog(kind,amount,interest=0,spot=0,contracts=0,cancelled=0){
 s.loanHistory.unshift({kind,t:s.t,amount,interest,spot,contracts,cancelled,cash:s.cash,balance:debt(),principal:s.loan?.principal||0});
 s.loanHistory.length=Math.min(50,s.loanHistory.length);
 trackLoan(s.career,s.loanHistory[0]);award(s)
}
function borrow(amount,hours){
 if(atWork())return '兼职期间无法借款，请先交班';
 if(!Number.isFinite(amount)||amount<1||amount!==cents(amount))return '借款至少 1 USDT，最多两位小数';
 if(!s.loan&&!TERMS.includes(hours))return '请选择借款期限';
 if(amount>availableCredit())return '超出当前可借额度';
 if(!s.loan)s.loan={principal:0,interest:0,since:s.t,due:s.t+hours*60,fraction:0};
 else amortize();
 s.loan.principal=cents(s.loan.principal+amount);
 s.cash+=amount;s.loanNotice=null;loanLog('借入',amount);return ''
}
function repay(amount){
 if(!s.loan||!Number.isFinite(amount)||amount<=0||amount!==cents(amount)||amount>debt())return '请输入有效的还款金额';
 if(amount>free()+1e-9)return '可用现金不足，可先撤单或手动平仓';
 amortize();
 const l=s.loan,interest=Math.min(l.interest,amount);
 l.interest=cents(l.interest-interest);l.principal=cents(l.principal-(amount-interest));
 s.cash=Math.max(0,s.cash-amount);
 if(!debt())s.loan=null;
 loanLog('主动还款',amount,interest);return ''
}
function collectLoan(){
 const total=debt(),interest=s.loan.interest;
 const forced=s.cash+1e-9<total;
 const before=s.orders.length;
 let contracts=0,spot=0;
 if(forced){
  s.orders=[];
  contracts=s.positions.length;
  for(const p of [...s.positions])settle(p,1,'还贷');
  s.coins.forEach((c,i)=>{
   if(c.q<=0)return;
   const f=quote(i,false,c.q);
   // A liquidation auction clears any quantity beyond the visible book at the last bid.
   f.total+=Math.max(0,c.q-f.q)*f.p;f.q=c.q;f.avg=f.total/f.q;
   fill(i,false,f,'还贷');spot++
  })
 }else if(free()+1e-9<total){
  s.orders=s.orders.filter(o=>!o.buy)
 }
 s.cash-=total;
 if(Math.abs(s.cash)<1e-8)s.cash=0;
 s.loan=null;
 const kind=forced?'还贷清仓':'到期还款';
 loanLog(kind,total,interest,spot,contracts,before-s.orders.length);
 s.loanNotice=s.t;
 signal(kind+' · 已扣 '+total.toFixed(2)+' U，现金余额 '+s.cash.toFixed(2)+' U')
}
function loanTick(){
 const l=s.loan;if(!l)return;
 const diff=cents(accrued(l,s.t)-accrued(l,s.t-1));
 l.interest=cents(l.interest+diff);s.stats.real-=diff;trackReal(s);s.interestCost=cents(s.interestCost+diff);
 if(s.t>=l.due)collectLoan();
 else if([60,10].includes(dueIn()))signal('借款将在 '+dueIn()+' 个游戏分钟后到期，请检查现金余额')
}
function validCredit(a){
 if(!Number.isFinite(a.interestCost)||a.interestCost<0||!Array.isArray(a.loanHistory)||a.loanHistory.length>50)return false;
 if(!a.loanHistory.every(h=>['借入','主动还款','到期还款','还贷清仓'].includes(h.kind)&&[h.t,h.interest,h.amount,h.spot,h.contracts,h.cancelled,h.balance,h.cash].every(Number.isFinite)))return false;
 if(a.loanNotice!==null&&(!a.loanHistory.length||a.loanNotice!==a.loanHistory[0].t))return false;
 const l=a.loan;
 if(l===null)return true;
 return [l.principal,l.interest,l.fraction].every(Number.isFinite)&&l.principal>0&&l.interest>=0&&Math.abs(l.fraction)<.005001&&
  Number.isSafeInteger(l.since)&&Number.isSafeInteger(l.due)&&l.since<=a.t&&l.since>=0&&l.due>a.t&&l.due-l.since<=4320
}
