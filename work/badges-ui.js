let badgeGroup=0,badgeFilter=0,seenMedals=null,badgeTimer,recentGroup=0,careerView='';
const groupNames=['第一次','交易盈亏','破产与负债'];
const descriptions=[
 '按首次实际成交、发言或结算记录。挂单尚未成交时不计交易。',
 '累计记录已实现净盈亏的历史最高值与最低值，包含已扣费用和利息。单笔按每次卖出或平仓结算，扣除对应的买入或开仓费。',
 '借款本金与清算后欠款分开记录。抵债和兼职报酬不计入交易盈亏。'
];
function resetBadges(){
 badgeGroup=badgeFilter=0;seenMedals=null;careerView='';$('unlocked').hidden=true
}
function badgeIcon(m){
 const key=m.key;
 if(['post','hit','follow'].includes(key))return key==='post'?'pen':'user';
 if(['limit','shift','auto'].includes(key))return 'clock';
 if(['profit','win','bigWin','returnWin'].includes(key))return 'cup';
 if(['bigLoss','deficit','loss','liquidated'].includes(key))return 'candle';
 if(['long','short','lever','maxLev','return'].includes(key))return 'plot';
 if(['paid','resetDebt','repay','exit'].includes(key))return 'ok';
 return m.group===2||key==='draw'?'wallet':'candle'
}
function badgeTile(m){
 const r=s.career,t=r.earned[m.id],won=t!==undefined,n=Math.min(m.target,r.best[m.key]||0);
 const progress=m.unit?num(n,n%1?2:0)+' / '+num(m.target,0)+' U':'待达成';
 return '<article class="badgeTile card '+(won?'won':'')+'"><div class="badgeFace">'+icon(badgeIcon(m),23)+'</div>'+
 '<div><h3>'+m.title+'</h3><p>'+m.detail+'</p><small>'+(won?icon('ok',14)+(t===-1?' 旧存档补发':' 已达成 · '+billDate(t)):progress)+'</small></div>'+
 (m.unit?'<div class="badgeMeter"><i style="width:'+100*n/m.target+'%"></i></div>':'')+'</article>'
}
function shiftPanel(){
 const r=s.career,busy=atWork(),ready=canWork(s),hours=shiftDuration(s)/60;
 const title=busy?'交易所值班中':ready?(s.cash<0?'抵债班 · 交易所清算员':'短工班 · 行情记录员'):'东山再起 · 交易所兼职';
 const rules=busy?'交班时间 '+billDate(r.until)+'，值班期间市场照常运行，暂不可交易或借款。':
 ready?hours+' 个游戏小时后'+(s.cash<0?'抵清欠款 '+cashText(-s.cash)+'，另':'')+'领取 5,000 U。保留交易记录和粉丝。':
 '还清借款、撤单并清仓后，现金不超过 1,000 U 即可上岗。普通班 2 个游戏小时，报酬 5,000 U。负余额时上 6 小时抵债班，工资照发。';
 const action=busy?'<button data-act="skipShift">快进至交班</button>':ready?'<button data-act="startShift">开始兼职</button>':
 r.shifts?'<button data-page="0">返回交易 →</button>':'';
 return '<div class="card shiftCard '+(ready?'ready':'')+'"><div class="line"><h2>'+title+'</h2>'+
 '<small>'+(busy?'剩余 '+durationText(r.until-s.t):'已完成 '+r.shifts+' 班')+'</small></div><p>'+rules+'</p>'+
 '<div class="line"><small>'+(busy?'快进会同步推进游戏时间':r.shifts?'报酬 '+cashText(r.shifts*SHIFT_PAY)+' · 已抵债 '+cashText(r.relief):'按游戏时间结算 · 不计入盈亏')+'</small>'+action+'</div></div>'
}
function renderBadges(){
 const r=s.career,earned=Object.keys(r.earned),count=earned.length;
 const key=JSON.stringify([r,badgeGroup,badgeFilter,canWork(s),atWork()?s.t:null,s.cash<0?s.cash:0,s.done.length]);
 if(key===careerView)return;
 careerView=key;
 const tabs=groupNames.map((label,i)=>{
  const list=medals.filter(m=>m.group===i);
  return '<button data-act="badgeGroup" data-k="'+i+'" aria-pressed="'+(badgeGroup===i)+'">'+label+' <span>'+list.filter(m=>earned.includes(m.id)).length+'/'+list.length+'</span></button>'
 }).join('');
 const filterButtons=['全部','已达成','未达成'].map((v,i)=>'<button data-act="badgeFilter" data-k="'+i+'" aria-pressed="'+(badgeFilter===i)+'">'+v+'</button>').join('');
 const list=medals.filter(m=>m.group===badgeGroup&&(!badgeFilter||(badgeFilter===1)===earned.includes(m.id)));
 const records=badgeGroup===1?'<div class="badgeRecords card">'+
  [['累计净盈利峰值','profit'],['累计净亏损峰值','deficit'],['最大单笔盈利','bigWin'],['最大单笔亏损','bigLoss']].map(([title,k],i)=>
   '<div><small>'+title+'</small><b class="'+(i%2?'down':'up')+'">'+(r.best[k]?cashText(r.best[k]):'—')+'</b></div>'
  ).join('')+'</div>':'';
 const recent=medals.find(m=>m.id===last(earned));
 $('badges').innerHTML='<div class="badgeHero"><div class="card badgeSummary">'+
 '<div class="badgeRing" style="--arc:'+360*count/medals.length+'deg"><div>'+icon('cup',28)+'<b>'+Math.floor(count/medals.length*100)+'%</b></div></div>'+
 '<div><h2>成就图鉴　<span>'+count+' / '+medals.length+'</span></h2><p>'+(recent?'最近达成 · '+recent.title:'完成首笔交易，解锁你的第一枚勋章')+'</p><button class="link" data-act="goals">成长目标 '+s.done.length+' / '+missions.length+' · 查看粉丝奖励 →</button></div></div>'+
 shiftPanel()+'</div><div class="badgeTools"><div class="badgeTabs">'+tabs+'</div><div class="badgeFilters">'+filterButtons+'</div></div>'+
 '<div class="badgeNote">'+descriptions[badgeGroup]+'</div>'+records+'<div class="badgeGrid">'+(list.map(badgeTile).join('')||'<div class="noBadges">'+(badgeFilter===1?'本类还没有已达成的成就':'这一类已全部达成')+'</div>')+'</div>'
}
function paintCareer(){
 const r=s.career,ids=Object.keys(r.earned),box=$('unlocked');
 if(seenMedals!==null&&ids.length>seenMedals){
  const m=medals.find(x=>x.id===last(ids));
  recentGroup=m.group;
  box.innerHTML=icon('cup',19)+' 解锁成就 · '+m.title+(ids.length-seenMedals>1?' 等 '+(ids.length-seenMedals)+' 项':'');
  clearTimeout(badgeTimer);box.hidden=false;badgeTimer=setTimeout(()=>box.hidden=true,3600)
 }
 seenMedals=ids.length;
 const banner=$('workNotice');
 banner.hidden=page===4||(!atWork()&&!canWork(s));
 if(!banner.hidden)banner.innerHTML='<div>'+(atWork()?'交易所值班中 · 剩余 '+durationText(r.until-s.t):s.cash<0?'现金为负 · 参加兼职可抵清欠款，另得 5,000 U':'资金不足 · 完成兼职可获得 5,000 U')+'</div><button class="link" data-page="4">'+(atWork()?'查看进度':'前往兼职')+' →</button>';
 if(page===4)renderBadges()
}
const badgeActions={
 badgeGroup:b=>{badgeGroup=+b.dataset.k;badgeFilter=0;renderBadges()},
 badgeFilter:b=>{badgeFilter=+b.dataset.k;renderBadges()},
 recentMedal:()=>{$('unlocked').hidden=true;badgeGroup=recentGroup;badgeFilter=1;goto(4)},
 startShift:()=>{const err=beginShift();if(err)return signal(err);paint();save()},
 skipShift:()=>{
  if(!atWork()||stale)return;
  const remaining=s.career.until-s.t;
  for(let k=0;k<remaining;k++)advance();
  paint();save()
 }
};
