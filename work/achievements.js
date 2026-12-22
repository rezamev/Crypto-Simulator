// Records are independent of the rolling trade log. A timestamp of zero is valid.
const SHIFT_PAY=5000, SHIFT_LIMIT=1000;
const newCareer=()=>({best:{},earned:{},shifts:0,relief:0,until:null});
const medals=[];
function medal(group,key,title,detail,target=1,unit=''){
 medals.push({group,key,title,detail,target,unit,id:key+'_'+target})
}
for(const [key,title,detail] of [
 ['trade','敲响开市钟','完成第一笔交易'],
 ['buy','收入囊中','首次买入现货'],['sell','落袋为安','首次卖出现货'],
 ['limit','守株待兔','首笔限价委托成交'],
 ['long','看涨派','首次开多仓'],['short','逆风而行','首次开空仓'],
 ['lever','借力打力','首次使用 2× 及以上杠杆'],['maxLev','极限一刻','首次使用 30× 杠杆'],
 ['exit','见好就收','首次主动平仓'],['partial','留一手','首次分批平仓'],
 ['win','第一桶金','首次单笔净盈利'],['loss','交学费','首次单笔净亏损'],
 ['draw','信用初开','首次借入资金'],['repay','有借有还','首次主动还款'],
 ['post','打开话筒','首次在广场发布观点'],['hit','一语中的','首次预测正确'],
 ['follow','有人跟单','首次有 NPC 根据你的观点交易'],
 ['liquidated','猝不及防','首次触发合约强平']
])medal(0,key,title,detail);
const amountName=n=>n>=10000?n/10000+' 万':String(n);
function ladder(group,key,desc,levels,titles){
 levels.forEach((n,k)=>medal(group,key,titles[k],desc+'达 '+amountName(n)+' U',n,'U'))
}
ladder(1,'profit','累计已实现净盈利',[100,1000,10000,50000,100000,200000,500000,1000000,2000000,5000000,10000000],
 ['开门红','积少成多','万元户','渐入佳境','赚回本金','再上台阶','半个百万','百万之路','双百万','五百万俱乐部','千万大关']);
ladder(1,'deficit','累计已实现净亏损',[100,1000,10000,50000,90000,100000,200000,500000,1000000],
 ['小小回撤','一周饭钱','学费不菲','腰斩记忆','风暴中心','跌穿起点','两度寒冬','熊市老兵','百万教训']);
ladder(1,'bigWin','单笔净盈利',[100,1000,10000,50000,100000,500000,1000000,2000000,10000000],
 ['小试牛刀','一单千金','精准出击','乘风破浪','一锤定音','一战成名','百万神单','双倍惊喜','传说一役']);
ladder(1,'bigLoss','单笔净亏损',[100,1000,10000,50000,100000,500000,1000000],
 ['踩到水坑','判断失误','深水区','雪崩时刻','断崖之下','沉船现场','黑色星期五']);
ladder(2,'principal','未还本金',[10000,50000,80000,100000,500000,1000000],
 ['初试周转','信用放大','额度高手','十万借据','大额授信','百万借条']);
ladder(2,'overdraft','清算后欠款',[1000,10000,50000,100000,500000],
 ['千元赤字','债台高筑','谷底来信','深渊回声','负重前行']);
for(const [key,title,detail] of [
 ['paid','一身轻松','主动还清全部借款'],['auto','准时扣款','到期用现金还清本息'],
 ['auction','清仓抵债','现金不足，触发到期清仓'],['broke','宣告破产','清仓结贷后连最低买单也付不起'],
 ['negative','跌入负数','结算后现金余额为负'],['shift','另谋出路','完成一次交易所兼职'],
 ['resetDebt','无债重来','通过兼职抵清负余额'],['return','重返市场','兼职后再次成交'],
 ['returnWin','东山再起','兼职后首次实现单笔净盈利']
])medal(2,key,title,detail);

const peak=(r,key,n=1)=>{if(n>(r.best[key]||0))r.best[key]=n};
function trackReal(a){
 peak(a.career,'profit',a.stats.real);peak(a.career,'deficit',-a.stats.real)
}
function trackDirection(r,p){
 peak(r,p.dir===1?'long':'short');
 if(p.lev>1)peak(r,'lever');
 if(p.lev===30)peak(r,'maxLev')
}
function trackTrade(a,o){
 const r=a.career;
 peak(r,'trade');
 if(r.shifts)peak(r,'return');
 if(o.type==='合约'){
  trackDirection(r,o);
  if(o.action==='强平')peak(r,'liquidated');
  if(o.action==='平')peak(r,'exit');
 }else{
  peak(r,o.buy?'buy':'sell');
  if(o.type==='限价')peak(r,'limit')
 }
 // A close is one result. Deduct its share of the entry fee here only for the badge.
 const net=o.type==='合约'?o.netResult:o.buy?0:o.pnl;
 if(net>0){peak(r,'win');peak(r,'bigWin',net);if(r.shifts)peak(r,'returnWin')}
 if(net<0){peak(r,'loss');peak(r,'bigLoss',-net)}
 trackReal(a)
}
function trackLoan(r,h){
 peak(r,'draw');
 if(h.kind==='借入')peak(r,'principal',h.principal??h.amount);
 if(h.kind==='主动还款'){peak(r,'repay');if(!h.balance)peak(r,'paid')}
 if(h.kind==='还贷清仓')peak(r,'auction');
 if(h.kind==='到期还款')peak(r,'auto')
}
function award(a){
 const r=a.career;
 if(a.stats.trades)peak(r,'trade');
 if(a.stats.posts)peak(r,'post');
 if(a.stats.hits)peak(r,'hit');
 if(!r.best.follow&&a.posts.some(p=>p.acted>0))peak(r,'follow');
 if(a.loan)peak(r,'principal',a.loan.principal);
 if(a.cash<0){peak(r,'negative');peak(r,'overdraft',-a.cash)}
 if(a.cash<.01*(1+fee)-1e-9&&!a.loan&&!a.positions.length&&!a.coins.some(c=>c.q>0))peak(r,'broke');
 trackReal(a);
 for(const m of medals){
  if(r.earned[m.id]===undefined&&r.best[m.key]>=m.target)r.earned[m.id]=a.t
 }
}
function migrateCareer(a){
 a.version=4;a.career=newCareer();
 const r=a.career;
 for(const o of a.trades){
  // Legacy contract logs lack entry fees. Recover them only for unclipped payouts.
  if(o.type==='合约')delete o.netResult;
  if(o.type==='合约'&&o.action!=='开'&&o.paid>0){
   const basis=o.cost-o.dir*(o.pnl+o.paid);
   if(basis>0)o.netResult=o.pnl-basis*fee
  }
  if(o.type==='合约'&&o.action!=='开'&&o.paid===0&&o.pnl<0)o.netResult=o.pnl*(1+fee*o.lev);
  trackTrade(a,o)
 }
 for(const p of a.positions)trackDirection(r,p);
 for(const h of a.loanHistory)trackLoan(r,h);
 if(a.loan)peak(r,'draw');
 if(a.done.includes(3))peak(r,'profit',100);
 award(a);
 for(const id of Object.keys(r.earned))r.earned[id]=-1
}
function validCareer(a){
 const r=a.career;
 if(!r||!Number.isSafeInteger(r.shifts)||r.shifts<0||!Number.isFinite(r.relief)||r.relief<0)return false;
 const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(!record(r.best)||!record(r.earned)||!Object.entries(r.best).every(([key,n])=>medals.some(m=>m.key===key)&&Number.isFinite(n)&&n>=0))return false;
 if(!Object.entries(r.earned).every(([id,t])=>medals.some(m=>m.id===id&&r.best[m.key]>=m.target)&&Number.isSafeInteger(t)&&t>=-1&&t<=a.t))return false;
 return r.until===null||(Number.isSafeInteger(r.until)&&r.until>a.t&&r.until<=a.t+shiftDuration(a)&&canWork(a))
}
const shiftDuration=a=>a.cash<0?360:120;
const atWork=()=>s.career.until!==null;
const canWork=a=>!a.loan&&!a.positions.length&&!a.orders.length&&a.cash<=SHIFT_LIMIT&&a.coins.every(c=>!c.q);
const aidTotal=()=>s.career.relief+s.career.shifts*SHIFT_PAY;
function beginShift(){
 if(atWork())return '本班尚未结束';
 if(!canWork(s))return '请先结清借款、撤单并清仓，现金不超过 1,000 U 时可上岗';
 s.career.until=s.t+shiftDuration(s);s.loanNotice=null;
 return ''
}
function shiftTick(){
 const r=s.career;
 if(r.until===null||r.until>s.t)return;
 const relief=Math.max(0,-s.cash);
 r.until=null;r.shifts++;r.relief+=relief;s.cash=Math.max(0,s.cash)+SHIFT_PAY;
 peak(r,'shift');if(relief)peak(r,'resetDebt');
 signal('交班完成 · '+(relief?'负余额已抵清，':'')+'兼职报酬 5,000 U 已到账')
}
