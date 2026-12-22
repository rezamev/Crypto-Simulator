function goals(){
return missions.map(([label,test,reward],i)=>'<div class="mission '+(s.done.includes(i)?'done':'')+'"><i class="medal">'+icon(s.done.includes(i)?'ok':'cup',20)+'</i><div>'+label+'<small>奖励 +'+num(reward,0)+' 粉丝</small></div><small>'+(s.done.includes(i)?'已达成':'进行中')+'</small></div>').join('')
}
function tag(dir,label){return '<span class="tag '+color(dir)+'">'+label+'</span>'}
function details(n){
let rem=Math.max(0,n.duration-s.t+n.t);
return newsScope(n)+'　·　'+(n.power>=1.75?'重大':n.power>=1?'中等':'轻微')+'影响　·　'+(rem?'剩余 '+rem+' 分钟':'影响已消退')
}
function reactions(o){
return '<div class="reactions">'+o.groups.map((g,k)=>{
const agreement=g.yes/Math.max(1,g.reads),audience=['跟风散户','趋势交易者','研究机构'][k];
const opinion=agreement>(k===0?.53:k===1?.42:.31)?
 ['关注度不错，我跟一小笔。','最近半小时的走势支持这个判断。','近期消息有利于这个方向。'][k]:
 ['我再看看其他人的反应。','短线信号还不够明确。','缺乏足够的消息支持，先观望。'][k];
return '<div><div class="line"><b>'+audience+'</b><small>'+g.acted+' 人跟单</small></div><p>'+(g.seen?opinion:'尚未读到这条消息')+'</p></div>'
}).join('')+'</div>'
}
function renderSocial(){
let items=[...(filter!==1?s.news:[]),...(filter!==2?s.posts:[])].filter(o=>filter!==3||o.scenario!==undefined).sort((a,b)=>b.t-a.t);
const html=items.map(o=>{
const post='body' in o;
let result=o.res===1?'预测命中 · 粉丝 +'+o.gain:o.res===-1?'方向相反 · 粉丝 '+o.gain:o.res===2?'横盘 · 信誉不变':'距结算 '+(o.t+60-s.t)+' 分钟';
return '<article class="feed"><div class="line"><div>'+tag(o.dir,post?o.dir>0?'看涨':'看跌':o.dir>0?'利好':'利空')+'<b>'+(post?'我的观点 · '+coins[o.i][0]:newsCategory(o))+'</b></div><small>'+stamp(o.t)+'</small></div><h3>'+escapeText(post?o.body:o.title)+'</h3>'+(post?
'<div class="bar"><div style="width:'+o.seen/o.reach*100+'%"></div></div><p>阅读 '+num(o.seen,0)+'　认同 '+num(sum(o.groups.map(g=>Math.round(g.yes*g.seen/Math.max(g.reads,1)))),0)+'　跟单 '+num(o.acted,0)+' 人　模拟'+(o.dir>0?'买入':'卖出')+' '+num(o.flow)+' U</p><p>发布价 '+price(o.p)+'　'+(o.res?'结算涨跌 '+signed(o.return)+'%':'当前涨跌 '+signed((s.coins[o.i].p/o.p-1)*100)+'%')+'</p><p class="'+(o.res===2?'':color(o.res))+'">'+result+'</p>'+reactions(o):'<p>'+details(o)+'</p>')+(o.i<0?'':'<button style="margin-top:10px" class="link" data-coin="'+o.i+'">查看 '+coins[o.i][0]+' 行情 →</button>')+'</article>'
}).join('');
$('community').innerHTML='<div class="split"><section class="card"><div class="tabs">'+['全部动态','我的观点','市场快讯','原型事件'].map((v,k)=>'<button data-filter="'+k+'" class="'+(filter===k?'on':'')+'">'+v+'</button>').join('')+'</div>'+(html||empty('还没有观点，发布一条预测试试'))+'</section><aside><section class="card pad profile"><h2>我的影响力</h2><div class="row"><div><small>关注者</small><strong>'+num(s.followers,0)+'</strong></div><div><small>信誉</small><strong>'+s.rep+' / 100</strong></div></div><div class="row"><div><small>已发布</small><strong>'+s.stats.posts+'</strong></div><div><small>命中次数</small><strong>'+s.stats.hits+'</strong></div></div><p class="info">观点在 24 分钟内传给 NPC，60 分钟后结算。散户关注市场情绪，趋势交易者看近半小时涨跌，研究机构关注近期新闻。你的信誉会影响三类群体。</p><button class="cta" data-act="post">＋ 发布观点</button></section><div class="card pad"><h2>影响市场</h2><p class="info">同币种 2 小时内重复发帖，曝光会减少。小币种盘口较薄，同样数量的跟单更容易推动价格。方向由你选择的标签决定，正文用于记录判断。</p><button class="link" data-act="goals">查看成长目标 →</button></div></aside></div>'
}
function portfolio(){
if(!$('curve'))$('portfolio').innerHTML='<div class="split"><div class="card pad"><div class="line"><h2>净资产曲线</h2><small>近 24 小时 · 每 5 分钟记录</small></div><canvas id="curve"></canvas></div><div class="card pad" id="summary"></div></div><section class="card ledger"><div class="tabs" id="portfolioTabs"></div><div class="scroll" id="portfolioLedger"></div></section>';
$('summary').innerHTML='<div class="line"><h2>账户明细</h2><button class="link" data-act="goals">成长目标 →</button></div><div class="row"><div><small>已实现盈亏</small><strong>'+money(s.stats.real)+'</strong></div><div><small>浮动盈亏</small><strong>'+money(floating())+'</strong></div></div><div class="row"><div><small>委托冻结与保证金</small><strong>'+num(locked()+marginUsed())+'</strong></div><div><small>累计手续费</small><strong>'+num(s.stats.fees)+'</strong></div></div>'+(s.career.shifts?'<small>累计兼职报酬 '+cashText(s.career.shifts*SHIFT_PAY)+' · 抵债 '+cashText(s.career.relief)+'</small>':'');curve();renderLedger()
}
function show(name,title,body){
modal=name;$('dialogTitle').textContent=title;$('dialogBody').innerHTML=body;
if(!$('popup').open)$('popup').showModal();
$('popup').scrollTop=0
}
function closeModal(){$('popup').close();modal=''}
$('popup').oncancel=()=>modal='';
$('popup').onclick=e=>{if(e.target===$('popup')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal()}};
function post(){
const left=s.posts.length?30-(s.t-s.posts[0].t):0;
show('post','发布观点','<form id="postForm"><div class="row"><select id="target" aria-label="关联币种">'+coins.map((a,i)=>'<option value="'+i+'" '+(i===active?'selected':'')+'>'+a[0]+' · '+a[1]+'</option>').join('')+'</select><select aria-label="预测方向" id="direction"><option value="1">看涨 ↑</option><option value="-1">看跌 ↓</option></select></div><textarea id="body" aria-label="观点正文" placeholder="写下你对未来 1 小时走势的判断…" maxlength="160"></textarea><div class="line"><small>仅在本机模拟传播</small><small id="counter">0 / 160</small></div><p>NPC 按币种和方向标签反应，正文可留空。60 分钟后，若价格沿预测方向变动至少 0.1%，将获得粉丝与信誉。反向则会扣减，横盘不变。</p><div class="error" id="postError"></div><button class="cta">发布到舆论广场</button></form>');
$('body').oninput=()=>$('counter').textContent=$('body').value.length+' / 160';
if(left>0)$('postError').textContent='发布冷却中，还需 '+left+' 个游戏分钟。';
$('postForm').onsubmit=e=>{
e.preventDefault();const i=+$('target').value,d=+$('direction').value;
if(!publish(i,d,$('body').value.trim()||'我看'+(d===1?'涨':'跌')+' '+coins[i][0]+' 未来一小时的走势。')){$('postError').textContent='还需等待 '+(30-s.t+s.posts[0].t)+' 个游戏分钟';return}
closeModal();filter=1;goto(1);save();signal('已发布 · NPC 将逐步阅读和跟单')
}
}
function depth(){
let rows=[];
for(const d of [true,false]){
let levels=book(active,d).slice(0,7);
if(d)levels.reverse();
rows.push(levels.map(l=>'<div class="line depth '+(d?'down':'up')+'" style="--w:'+Math.min(100,l.q*s.coins[active].p/coins[active][5]*48)+'%"><span>'+price(l.p)+'</span><span>'+qty(l.q)+'</span></div>').join(''))
}
return '<div class="line small"><span>价格 (USDT)</span><span>挂单量 ('+coins[active][0]+')</span></div>'+rows[0]+'<div class="line" style="margin:9px 0"><h2>'+price(s.coins[active].p)+'</h2><small>最新价</small></div>'+rows[1]+'<p>展示模拟做市商最近七档报价。大额市价单将依次吃掉多档，成交均价会偏离最新价。</p>'
}
function help(){
show('help','币圈模拟器 · 玩法说明','<h3>新开局 · 100,000 USDT 和 0 粉丝</h3><p>选择一种虚拟币，输入买入金额或点选比例。卖出时填写币的数量。所有资产均为模拟数据。你可以一直经营账户，也可以收集成就，挑战 7 个成长目标。</p><h3>东山再起</h3><p>结清借款、撤销挂单并清仓后，现金不超过 1,000 U 即可前往成就页参加兼职。交班时抵清负余额，另得 5,000 U。兼职收入和抵债额不计盈亏。</p><h3>读懂行情</h3><p>绿涨红跌。每秒推进 1 个游戏分钟，支持暂停和加速。滚轮缩放，拖动回看，MA 为 7 和 25 根 K 线的平均收盘价。市场情绪取决于全市场涨跌和近期买卖压力。</p><h3>交易与风险</h3><p>市价单按模拟盘口成交。限价买入冻结资金和手续费，限价卖出冻结持仓，触及对手方报价后可分批成交。每笔收取 0.1%。亏损不会自动补钱。</p><h3>杠杆合约</h3><p>切换到杠杆合约，选择做多或做空、1× 至 30× 倍数，输入逐仓保证金。每笔仓位可单独平仓。点击合约规则可查看手续费和强平条件。</p><h3>小资金也能影响市场</h3><p>在舆论广场发布观点，观察 24 分钟内的阅读和跟单。每 30 分钟可发一次，2 小时内重复发同一币种会降低曝光。新闻强弱、声望与市场深度共同影响行情。</p><h3>借贷与到期清仓</h3><p>在「借贷」中最多借入净资产的 80%，日息 0.5%，按游戏分钟计息。追加借款不延期。到期现金不足会撤单并清仓所有合约和现货，再扣本息，余额可以为负。借来的钱不算盈利。</p><h3>原型事件</h3><p>广场中的原型事件是虚构推演，不代表现实报道。后续消息可能延续或逆转先前影响。</p><h3>本机存档</h3><p>关闭或隐藏页面会停止模拟。请用同一浏览器打开原文件，避免同时打开多个副本。更换浏览器或移动文件前，先在设置中导出存档。</p><button class="cta" data-act="close">开始交易</button>')
}
