const KEY='crypto.sim.v3',V2='tidal.sim.v2',LEGACY='tidal.sim.v1';
function pack(){
return JSON.stringify({...s,coins:s.coins.map(c=>({...c,bars:c.bars.map(b=>b.map((v,i)=>i===4?Math.round(v):+v.toPrecision(10)))}))})
}
function valid(a){
if(!a||![1,2,3,4].includes(a.version)||a.coins?.length!==8||!Number.isSafeInteger(a.t)||a.t<0)return false;
if(a.version===1){a.initial=10000;a.positions=[];a.version=2}
if(a.version===2)Object.assign(a,{version:3,loan:null,loanNotice:null,loanHistory:[],interestCost:0,recentScenarios:[],nextScenario:a.t+8});
if(!validCredit(a)||!Number.isSafeInteger(a.nextScenario)||!Array.isArray(a.recentScenarios)||a.recentScenarios.length>20||!a.recentScenarios.every(i=>Number.isInteger(i)&&scenarios[i]))return false;
const nums=(o,keys)=>keys.split(' ').every(k=>Number.isFinite(o[k]));
if(!nums(a,'seed cash followers rep t cycle market next nextID')||!nums(a.stats,'fees real trades hits posts'))return false;
if(!a.coins.every(c=>nums(c,'p q cost heat shock trend')&&c.p>0&&c.q>=0&&c.cost>=0&&c.bars.length===Math.min(3419+a.t,3420)&&c.bars.every(b=>Array.isArray(b)&&b.length===5&&b.every(Number.isFinite))))return false;
if(!a.done.every(i=>Number.isInteger(i)&&missions[i])||!a.equity.every(Number.isFinite))return false;
const symbol=o=>Number.isInteger(o.i)&&o.i>=0&&o.i<8;
if(![10000,START].includes(a.initial)||!Array.isArray(a.positions)||a.positions.length>50)return false;
if(!a.positions.every(p=>symbol(p)&&nums(p,'id dir entry margin lev t')&&Number.isSafeInteger(p.id)&&p.id>0&&p.id<a.nextID&&[1,-1].includes(p.dir)&&Number.isInteger(p.lev)&&p.lev>=1&&p.lev<=30&&p.entry>0&&p.margin>0&&Number.isFinite(sizeOf(p)*a.coins[p.i].p)))return false;
if(new Set(a.positions.map(p=>p.id)).size!==a.positions.length)return false;
if(!a.trades.every(o=>o.netResult===undefined||Number.isFinite(o.netResult)))return false;
if(!a.trades.every(o=>o.type!=='合约'||(['开','平','强平','还贷'].includes(o.action)&&[1,-1].includes(o.dir)&&Number.isInteger(o.lev)&&o.lev>=1&&o.lev<=30&&Number.isFinite(o.paid))))return false;
if(!a.orders.every(o=>symbol(o)&&nums(o,'q p t id')&&o.q>0&&o.p>0&&typeof o.buy==='boolean')||!a.trades.every(o=>symbol(o)&&nums(o,'q p t cost pnl')))return false;
if(!a.posts.every(o=>symbol(o)&&nums(o,'t dir reach agree buyers seen acted p flow res')&&(!o.res||nums(o,'gain return'))&&typeof o.body==='string'))return false;
if(!a.posts.every(o=>Array.isArray(o.groups)&&o.groups.length===3&&o.groups.every(g=>nums(g,'reads yes total size pace seen acted')&&g.pace>0)))return false;
if(![...a.news,...a.events].every(validNews))return false;
if(a.cash<0&&(a.positions.length||a.orders.length||a.coins.some(c=>c.q>0)||a.loan))return false;
if(a.version===3)migrateCareer(a);
if(!validCareer(a))return false;
a.events=a.events.map(e=>a.news.find(n=>n.t===e.t&&n.title===e.title)||e);
return true
}
let saveFailed=false,dirty=false,stale=false;
function save(){
if(stale)return;
try{localStorage.setItem(KEY,pack());$('saveState').textContent='✓ 已存至本机　'+time(s.t);dirty=false;saveFailed=false}
catch{$('saveState').textContent='无法自动存档，请在设置中导出';saveFailed=true}
}
function load(){
try{const json=localStorage.getItem(KEY)??localStorage.getItem(V2)??localStorage.getItem(LEGACY);if(json){let a=JSON.parse(json);if(!valid(a))throw Error();s=a;return}}
catch{saveFailed=true;$('saveState').textContent='无法读取本机存档，请导出备份'}
createGame()
}
function settings(){show('settings','存档与设置','<h3>本机单机版　v1.3.0</h3><p>游戏每 15 秒、交易后与关闭时自动保存。存档仅保存在此浏览器，移动文件或清除浏览数据前请导出备份。</p><div class="row"><button class="secondary" data-act="export">导出存档</button><button class="secondary" data-act="import">导入存档</button></div><p id="feedback"></p><h3>重新开局</h3><p>新开局为 100,000 USDT、0 粉丝。此操作会清空成就、兼职进度、持仓、订单和社交记录。</p><button class="secondary down" data-act="reset">重新开局</button>')}
function restart(data){s=data;if(!s)createGame();resetBadges();active=0;sort=offset=filter=ledger=0;buy=true;limit=false;contract=false;lev=1;closeModal();setSpeed(1);setTrade();goto(0);save()}
let pending;
$('loadFile').onchange=async e=>{
const file=e.target.files[0];if(!file)return;e.target.value='';
try{
 if(file.size>7000000)throw Error();
 const a=JSON.parse(await file.text());if(!valid(a))throw Error();
 pending=a;show('import','确认导入','<p>导入 '+day(a.t)+' '+time(a.t)+' 的存档将替换当前进度。</p><div class="row"><button class="secondary" data-act="close">取消</button><button class="cta" data-act="confirmImport">确认导入</button></div>')
}catch{if($('feedback'))$('feedback').textContent='存档无效或版本不符，当前游戏未更改。'}
};
function paint(){
overview();paintBill();paintCareer();
if(page===3)renderCredit();
if(page===0){renderPairs();renderQuote();chart();estimate();renderLedger();wire()}
if(page===1)renderSocial();
if(page===2)portfolio();
if(modal==='depth')$('dialogBody').innerHTML=depth();
if(modal==='post'&&$('postError')){const n=s.posts.length?30-s.t+s.posts[0].t:0;$('postError').textContent=n>0?'发布冷却中，还需 '+n+' 个游戏分钟。':''}
}
function goto(n){
page=n;each('nav button',el=>el.classList.toggle('on',+el.dataset.page===n));
['terminal','community','portfolio','credit','badges'].forEach((id,k)=>$(id).hidden=n!==k);paint();window.scrollTo(0,0)
}
function choose(i,selling=false){
active=i;offset=0;buy=!selling;if(selling)contract=false;setTrade();closeModal();
if(page)goto(0);else paint();
if(selling||innerWidth<735)document.querySelector(selling?'.ticket':'.chart').scrollIntoView({block:'nearest'})
}
const actions={
help,settings,post,close:closeModal,...badgeActions,
borrow:()=>creditDialog(false),repay:()=>creditDialog(true),
dismissBill:()=>{s.loanNotice=null;paintBill();save()},
loanAll:()=>{loanFill(1)},loanHalf:()=>{loanFill(.5)},
rules:()=>show('rules','逐仓合约规则','<h3>市价开仓，按最新价结算</h3><p>做多在上涨时盈利，做空在下跌时盈利。合约不需要先买入现货。仓位价值等于保证金乘以杠杆。每笔交易独立结算，调整倍数只影响下次开仓。</p><h3>手续费与强平</h3><p>开仓和平仓各收成交额的 0.1%。保证金加浮动盈亏降至开仓价值的 0.5% 时触发强平。系统按每分钟收盘价和现货实际成交价检查，跳空时最多损失该笔保证金及已付开仓费。</p><p>未计资金费率和合约滑点。所有数值仅用于游戏模拟。</p><button class="cta" data-act="close">知道了</button>'),
sort:()=>{sort=sort===0?1:sort===1?-1:0;renderPairs()},
goals:()=>show('goals','成长目标 · '+s.done.length+' / '+missions.length,goals()),
book:()=>show('depth',coins[active][0]+' / USDT · 盘口深度',depth()),
ma:b=>{ma=!ma;b.classList.toggle('on',ma);chart()},
plot:b=>{linePlot=!linePlot;b.innerHTML=icon(linePlot?'candle':'plot');b.title=linePlot?'切换为 K 线':'切换为折线图';chart()},
full:()=>{document.querySelector('.chart').classList.toggle('big');chart()},
latest:()=>{offset=0;chart()},
export:()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([pack()],{type:'application/json'}));a.href=u;a.download='币圈模拟器-'+s.t+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)},
import:()=>$('loadFile').click(),confirmImport:()=>{restart(pending);pending=null},
reset:()=>show('reset','重新开局？','<p>当前进度将被覆盖。需要保留时，请先导出存档。</p><div class="row"><button data-act="close" class="secondary">取消</button><button class="cta sell" data-act="confirmReset">确认重置</button></div>'),
confirmReset:()=>restart(null)
};
document.addEventListener('click',e=>{
const b=e.target.closest('button');if(!b||b.disabled)return;
const d=b.dataset;
if(d.act)actions[d.act](b);
else if('page' in d){filter=0;goto(+d.page)}
else if('speed' in d)setSpeed(+d.speed||(!speed?previous:0));
else if('coin' in d)choose(+d.coin);
else if('sell' in d)choose(+d.sell,true);
else if('mode' in d){contract=!!+d.mode;buy=true;limit=false;ledger=contract?3:0;setTrade();renderLedger()}
else if('lev' in d)changeLeverage(+d.lev);
else if('exit' in d)exitDialog(+d.exit);
else if('part' in d){
 const pos=s.positions.find(p=>p.id===+d.id);closeModal();
 if(!pos)return signal('该仓位已结算');
 const gain=settle(pos,+d.part);evaluate();paint();save();signal('已平仓 · 本次结算 '+signed(gain)+' U')
}
else if('buy' in d){buy=!!+d.buy;setTrade()}
else if('limit' in d){limit=!!+d.limit;setTrade()}
else if('pct' in d)fraction(+d.pct);
else if('ledger' in d){ledger=+d.ledger;renderLedger()}
else if('period' in d){period=+d.period;offset=0;each('[data-period]',el=>el.classList.toggle('on',el===b));chart()}
else if('cancel' in d){s.orders=s.orders.filter(o=>o.id!==+d.cancel);paint();save();signal('已撤单，冻结资产已释放')}
else if('filter' in d){filter=+d.filter;renderSocial()}
else if('news' in d){const n=s.news[+d.news];show('news',newsCategory(n),'<p>'+tag(n.dir,n.dir===1?'利好':'利空')+stamp(n.t)+'</p><h2>'+escapeText(n.title)+'</h2><p>'+details(n)+'</p><p>消息会改变 NPC 的买卖倾向，影响随时间衰减。行情也受其他交易与事件影响。</p>'+(n.i<0?'<button class="secondary" data-act="close">返回市场</button>':'<button class="cta" data-coin="'+n.i+'">查看 '+coins[n.i][0]+' 行情</button>'))}
});
$('amount').oninput=()=>{selectedPct=0;estimate()};$('limit').oninput=estimate;
$('trade').onsubmit=e=>{
e.preventDefault();
if(contract){
 const msg=openPosition(active,buy?1:-1,lev,+$('amount').value);
 if(msg)return signal(msg);
 ledger=3;setTrade();paint();save();signal(coins[active][0]+' · '+lev+'× '+(buy?'多':'空')+'仓已开');return
}
if(limit&&!(+$('limit').value>0))return signal('请输入有效限价');
const before=s.stats.trades,old=s.done.length,error=order(active,buy,+$('amount').value,limit?+$('limit').value:0);
if(error)return signal(error);
const filled=s.stats.trades>before;
ledger=limit&&!filled?1:0;setTrade();paint();save();
signal((filled?(buy?'买入':'卖出')+coins[active][0]+' 成交 · 均价 '+price(s.trades[0].p):'限价委托已提交')+(s.done.length>old?' · 达成成长目标':''))
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal)document.querySelector('.chart').classList.remove('big')});
each('.icon[data-act]',b=>{if(icons[b.dataset.act]){b.innerHTML=icon(b.dataset.act);b.setAttribute('aria-label',b.title)}});
$('levRange').oninput=e=>changeLeverage(+e.target.value);
$('levSelect').innerHTML=Array.from({length:30},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'×</option>').join('');
$('levSelect').onchange=e=>changeLeverage(+e.target.value);
load();setSpeed(1);setTrade();paint();
if(!saveFailed)save();
let millis=0,pressing=false;
document.addEventListener('pointerdown',e=>{pressing=!!e.target.closest('button')});
window.addEventListener('pointerup',()=>pressing=false);
window.addEventListener('blur',()=>pressing=false);
window.addEventListener('pointercancel',()=>pressing=false);
setInterval(()=>{
if(document.hidden||!speed||pressing||stale||['credit','reset','settings','import','help','goals','exit','rules'].includes(modal))return;
millis+=250*speed;if(millis<1000)return;
const beforeLoan=s.loan,working=atWork();
while(millis>=1000){advance();millis-=1000}
dirty=true;paint();if((beforeLoan&&!s.loan)||(working&&!atWork()))save()
},250);
setInterval(()=>{if(dirty)save()},15000);
window.addEventListener('pagehide',()=>{if(dirty)save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});
window.addEventListener('storage',e=>{if(e.key===KEY){stale=true;setSpeed(0);$('saveState').textContent='其他页面已更新进度，请刷新本页';show('stale','检测到其他页面','<p>为避免相互覆盖，本页已停止自动保存。请只保留一个窗口，刷新后继续。</p>')}});
window.addEventListener('resize',()=>{if(page===2)curve()});
