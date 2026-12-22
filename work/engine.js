const coins=[
['BTC','比特币',68420,'#ff9f25',1,350000],
['ETH','以太坊',3524,'#7a91ff',1.18,180000],
['SOL','索拉纳',168.32,'#9368ff',1.55,60000],
['AURA','极光',12.64,'#42d9c1',1.85,3500],
['XRP','瑞波币',0.5421,'#9da9bf',1.34,48000],
['DOGE','狗狗币',0.1537,'#dab45c',1.95,18000],
['NOVA','新星',4.761,'#ff6987',2.1,2400],
['MOON','月影',0.006381,'#a59aff',2.4,1450]
];
const START=100000, maintenance=.005, fee=.001,cap=(n,a,b)=>Math.max(a,Math.min(n,b)),sum=arr=>arr.reduce((a,b)=>a+b,0);
let s;
function rand(){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
const noise=()=> (rand()+rand()+rand()+rand()-2)*1.73,pick=a=>a[Math.floor(rand()*a.length)],now=()=>s.t+3420;
const last=a=>a[a.length-1],value=()=>wallet()-debt(),floating=()=>sum(s.coins.map(c=>c.q*c.p-c.cost))+contractPnl();
function locked(i=-1){return sum(s.orders.filter(o=>i<0?o.buy:!o.buy&&o.i===i).map(o=>o.q*(o.buy?o.p*(1+fee):1)))}
const free=(i=-1)=>Math.max(0,(i<0?s.cash:s.coins[i].q)-locked(i));
// Linear contracts settle against the last price. Margin is isolated from the spot wallet.
const marginUsed=()=>sum(s.positions.map(p=>p.margin));
const sizeOf=p=>p.margin*p.lev/p.entry;
const unrealized=p=>p.dir*(s.coins[p.i].p-p.entry)*sizeOf(p);
const contractPnl=()=>sum(s.positions.map(unrealized));
const liquidation=p=>p.entry*(1-p.dir*(1/p.lev-maintenance));
const direction=dir=>dir===1?'多':'空';
function logContract(p,action,amount,paid,pnl){
 const mark=s.coins[p.i].p;
 s.stats.fees+=paid;s.stats.trades++;s.stats.real+=pnl;
 s.trades.unshift({i:p.i,t:s.t,q:amount,p:mark,cost:amount*mark,buy:(action==='开')===(p.dir===1),
  type:'合约',action,dir:p.dir,lev:p.lev,paid,pnl});
 s.trades.length=Math.min(s.trades.length,200);
 if(action!=='开')s.trades[0].netResult=pnl-amount*p.entry*fee;
 trackTrade(s,s.trades[0]);
}
function openPosition(i,dir,lev,margin){
 if(atWork())return '兼职期间无法开仓，请先交班';
 if(s.cash<0)return '余额为负，可在成就页参加兼职';
 if(!Number.isInteger(i)||!s.coins[i]||![1,-1].includes(dir))return '请选择方向和币种';
 if(!Number.isInteger(lev)||lev<1||lev>30)return '请选择 1× 至 30× 的整数杠杆';
 if(!Number.isFinite(margin)||margin<1)return '最低保证金为 1 USDT';
 const paid=margin*lev*fee;
 if(margin+paid>free()+1e-9)return '可用资金不足，需预留开仓手续费';
 if(s.positions.length>=50)return '最多同时持有 50 笔合约';
 const p={i,dir,lev,margin,entry:s.coins[i].p,t:s.t,id:s.nextID++};
 s.cash=Math.max(0,s.cash-margin-paid);s.positions.unshift(p);
 logContract(p,'开',sizeOf(p),paid,-paid);evaluate();return ''
}
function settle(p,part,forced=false){
 const idx=s.positions.indexOf(p);
 if(idx===-1||![.25,.5,1].includes(part))return;
 const margin=p.margin*part,amount=sizeOf(p)*part,mark=s.coins[p.i].p;
 const gross=Math.max(0,margin+unrealized(p)*part);
 const paid=Math.min(gross,amount*mark*fee),net=gross-paid;
 s.cash+=net;
 if(part<1)peak(s.career,'partial');
 if(part===1)s.positions.splice(idx,1);else p.margin-=margin;
 logContract(p,forced==='还贷'?'还贷':forced?'强平':'平',amount,paid,net-margin);
 return net-margin
}
function checkMargin(i){
 for(const p of [...s.positions]){
  if(i!==undefined&&p.i!==i)continue;
  if((s.coins[p.i].p-liquidation(p))*p.dir<=0){
   const realized=settle(p,1,true);
   signal(coins[p.i][0]+' '+p.lev+'× '+direction(p.dir)+'仓已强平，结算 '+realized.toFixed(2)+' U')
  }
 }
}
function change(c){return (c.p/c.bars[Math.max(0,c.bars.length-1441)][3]-1)*100}
function createGame(seed=Date.now()){
s={version:4,career:newCareer(),loan:null,loanHistory:[],interestCost:0,loanNotice:null,recentScenarios:[],nextScenario:160,initial:START,seed:46,t:-3419,cash:START,followers:0,positions:[],rep:60,orders:[],trades:[],news:[],posts:[],events:[],next:25,nextID:1,done:[],equity:[START],stats:{fees:0,real:0,trades:0,hits:0,posts:0},cycle:0,market:0,coins:coins.map(a=>({p:a[2],q:0,cost:0,bars:[],trend:0,shock:0,heat:0}))};
while(s.t<0) advance(true);
s.seed=(seed^s.seed)>>>0;
news(2,'多家基金将 SOL 纳入新一期观察名单',1,0.7,-24,'机构动态');
news(6,'NOVA 团队推迟新版本测试，社区质疑进度',-1,1,-12,'项目公告');
news(0,'星港基金披露 BTC 增持计划，首笔资金已到位',1,1.2,-3,'机构动态');
scenarioNews(pick([0,1,2]));
s.next=15+Math.floor(rand()*10)
}
// Each synthetic book level has a finite base quantity. A fill sweeps levels in price order.
function book(i,buy){
const c=s.coins[i],slope=coins[i][4]*.00028,scale=coins[i][5]/c.p;
return Array.from({length:64},(_,k)=>({p:c.p*(1+(buy?1:-1)*slope*(k+0.6)),q:scale*(1+k*.13)*(.88+.29*Math.sin(3.2*k+i+now()*.2+(buy?2:0)))}))
}
function quote(i,buy,qty,byCash=false,limit=0){
let left=qty,total=0,q=0,p=s.coins[i].p;
for(const l of book(i,buy)){
 if(limit&&(buy?l.p>limit:l.p<limit))break;
 const take=Math.min(l.q,byCash?left/l.p:left);
 if(take<=0)break;
 p=l.p;q+=take;total+=p*take;left-=byCash?p*take:take;
 if(left<1e-10)break
}
return {p,q,total,avg:q?total/q:0,complete:left<=Math.max(1e-8,qty*1e-10)}
}
function record(i,price,vol){
const c=s.coins[i],bar=last(c.bars);
c.p=bar[3]=price;bar[1]=Math.max(bar[1],price);bar[2]=Math.min(bar[2],price);bar[4]+=vol;checkMargin(i);
}
function fill(i,buy,f,type){
const c=s.coins[i],paid=f.total*fee;
let pnl=0;
if(buy){s.cash-=f.total+paid;c.cost+=f.total+paid;c.q+=f.q}
else{const base=c.cost*(f.q/c.q);pnl=f.total-paid-base;s.stats.real+=pnl;s.cash+=f.total-paid;c.cost-=base;c.q-=f.q;if(c.q*c.p<1e-8){c.q=0;c.cost=0}}
s.cash=Math.max(0,s.cash);s.stats.fees+=paid;s.stats.trades++;
s.trades.unshift({i,buy,q:f.q,p:f.avg,cost:f.total,t:s.t,type,pnl});s.trades.length=Math.min(200,s.trades.length);
trackTrade(s,s.trades[0]);
record(i,f.p,f.total);
c.shock+=cap((buy?1:-1)*f.total/coins[i][5],-6,6)*.00008;
}
function match(){
for(let o of [...s.orders].sort((a,b)=>a.i-b.i||Number(a.buy)-Number(b.buy)||(a.buy?b.p-a.p:a.p-b.p)||a.id-b.id)){
const c=s.coins[o.i];
if(o.buy?c.p>o.p*1.001:c.p<o.p*.999) continue;
let f=quote(o.i,o.buy,o.buy?o.q:Math.min(c.q,o.q),false,o.p);
if(!o.buy&&c.q<=0){s.orders.splice(s.orders.indexOf(o),1);continue}
if(f.q>0){
o.q-=f.q;if(f.complete||o.q*o.p<1e-8)s.orders.splice(s.orders.indexOf(o),1);
fill(o.i,o.buy,f,'限价');signal(coins[o.i][0]+' 限价'+(o.buy?'买入':'卖出')+'已成交')
}
}}
function order(i,buy,amt,limit){
if(atWork())return '兼职期间无法交易，请先交班';
if(s.cash<0)return '余额为负，可在成就页参加兼职';
if(!(amt>0&&Number.isFinite(amt))||!(limit>=0&&Number.isFinite(limit)))return '请输入有效的价格和数量';
if(!buy&&free(i)<=0)return '可卖数量不足';
if(amt>(free(buy?-1:i)/(buy?1+fee:1))+1e-8)return buy?'可用资金不足，需预留手续费':'可卖数量不足';
if(!buy)amt=Math.min(amt,free(i));
if(amt*(buy?1:limit||s.coins[i].p)<.01&&(buy||limit||amt!==s.coins[i].q))return '单笔金额需达到 0.01 USDT';
if(limit){
 if(limit<s.coins[i].p*.02||limit>s.coins[i].p*20)return '限价应在现价的 2% 至 20 倍之间';
 if(s.orders.length>=30)return '最多同时挂 30 笔委托';
 s.orders.push({id:s.nextID++,i,buy,q:buy?amt/limit:amt,p:limit,t:s.t});match()
}else{
 const f=quote(i,buy,amt,buy);
 if(!f.complete)return '盘口深度不足，请分笔下单';
 fill(i,buy,f,'市价');match()
}
evaluate();return ''
}
const stories=[
['项目进展','@ 主网升级提前完成，平均交易成本下降','@ 主网升级延期，开发组将重排测试计划'],
['资金动向','一批大额钱包从交易所提走 @，流通量收紧','多个沉睡地址向交易所转入大额 @'],
['机构动态','星港基金在季度报告中首次披露 @ 持仓','星港基金调低 @ 配置比例，资金流向现金'],
['社区投票','@ 社区通过新提案，将回购部分流通代币','@ 社区投票陷入僵局，生态激励计划暂停'],
['项目公告','@ 基金会延长核心团队锁仓期','@ 新一轮解锁临近，早期投资者准备退出'],
['交易平台','海湾交易所为 @ 新增两组交易对','海湾交易所暂时关闭 @ 充值通道'],
['技术观察','@ 测试网络吞吐量创下新纪录','@ 网络拥堵加剧，平均确认时间翻倍'],
['市场传闻','消息人士称两家支付机构或将接入 @','市场流传 @ 与主要合作方即将解约'],
['行业研究','研究报告上调 @ 活跃用户增长预期','研究团队下调 @ 收入预测，增长低于预期'],
['项目进展','@ 核心开发团队引入新战略投资者','@ 核心开发者宣布离职，交接细节待定'],
['资金动向','@ 做市商追加流动性，交易深度回升','@ 主要做市商缩减净敞口，盘口变薄'],
['生态动态','@ 开发者大会公布新一轮生态扶持计划','最大应用宣布迁出 @ 生态'],
['舆情追踪','@ 进入热门话题榜前三，社区关注度陡增','@ 公开问答临时取消，引发社区不满'],
['安全审计','独立审计团队确认 @ 已修复此前报告的缺陷','@ 安全审计出现争议，官方正在核查'],
['宏观快讯','全球流动性预期回暖，风险资产获资金回流','避险需求上升，多家基金同时降低风险敞口'],
['全市场','主要平台联合下调结算费率，交易热度回升','大型托管机构延迟清算，市场情绪转向谨慎'],
['监管动态','数字资产试点扩围，机构准入范围扩大','新披露规则即将生效，机构暂缓交易'],
['行业动态','稳定币储备审计结果公布，市场担忧缓解','结算网络短时中断，多家平台进入维护模式'],
['机构动态','北岸信托将数字资产纳入月度配置','两家大型资产管理机构宣布暂停新增投资'],
['宏观快讯','政策会议释放宽松信号，资金重新流入市场','通胀数据超出预期，市场风险偏好下降'],
['监管动态','跨境结算试点新增六个地区','新一轮合规审查启动，部分平台限制新开户'],
['行业研究','行业就业调查回暖，开发者数量恢复增长','季度融资总额下滑，多家初创企业削减开支'],
['全市场','主流托管平台推出储备金实时披露系统','多家交易平台上调大额交易服务费']
];
stories.splice(14,0,
['支付进展','旅行平台开放 @ 结算，小额支付场景增加','连锁商户因结算延迟暂停接受 @'],
['生态动态','@ 生态首个跨境结算试点正式启动','@ 的首批跨境结算试点未能如期续签'],
['机构动态','远帆资本设立专门追踪 @ 的封闭基金','远帆资本在年报中披露逐步退出 @ 的计划'],
['流动性','新做市团队入驻 @ 市场，承诺提供全天候报价','@ 交易深度跌至月内低点，大额订单成本攀升'],
['研究简报','@ 的活跃开发者数量连续三周上涨','第三方监测显示 @ 新增地址增速明显放缓'],
['产品更新','新一代硬件钱包上线，首批支持 @','新版钱包紧急回滚，@ 用户报告余额显示异常'],
['资金动向','@ 长期持仓比例升至季度高位','早期投资者将部分 @ 转入场外交易平台'],
['行业合作','@ 公布与游戏发行平台的联合积分方案','游戏发行商放弃原定的 @ 结算方案'],
['社区动态','独立开发团队宣布为 @ 提供长期维护','@ 的社区资助计划因预算不足暂时搁置']
);
function news(i,title,dir,power,t,kind,story=-1){
const n={i,title,dir,power,t,kind,story,duration:Math.round(24+power*27)};
s.news.unshift(n);s.news.length=Math.min(s.news.length,70);s.events.push(n)
}
function newEvent(){
const world=rand()<.18,eligible=stories.map((a,k)=>k).filter(k=>(!stories[k][1].includes('@'))===world&&!s.news.slice(0,world?7:17).some(n=>n.story===k));
const idx=pick(eligible),a=stories[idx],i=world?-1:Math.floor(rand()*8),d=rand()<.5?-1:1,power=pick([.55,.7,1,1,1.35,1.8,2.6]);
news(i,a[d>0?1:2].replace('@',coins[i]?.[0]),d,power,s.t,a[0],idx);
if(idx===7) s.news[0].update=s.t+28;
s.next=s.t+Math.floor(26+rand()*37)
}
function publish(i,dir,body){
const lastPost=s.posts[0];
if(lastPost&&s.t-lastPost.t<30)return false;
let reach=Math.round(s.followers*(.8+rand()*.6)+180);
if(s.posts.some(p=>s.t-p.t<120&&p.i===i))reach=Math.floor(reach*.52);
const c=s.coins[i],momentum=cap((c.p/c.bars.at(-31)[3]-1)*35*dir,-1,1);
const support=cap(sum(s.events.map(n=>exposure(n,i)*n.dir*n.power*dir*Math.max(0,1-(s.t-n.t)/n.duration))),-1,1);
const trust=s.rep/100;
const audiences=[
 [.5,.32+trust*.39+dir*(mood()-50)*.003,.27,65,3],
 [.32,.18+trust*.35+momentum*.31,.24,140,1.5],
 [.18,.03+trust*.4+support*.29,.12,320,.85]
];
const groups=audiences.map(([weight,chance,rate,size,pace],k)=>{
 const reads=k===2?reach-Math.round(reach*.5)-Math.round(reach*.32):Math.round(reach*weight);
 const yes=Math.round(reads*cap(chance*(.85+rand()*.3),.01,.95));
 return {reads,yes,total:Math.round(yes*rate*(.72+rand()*.56)),size,pace,seen:0,acted:0}
});
let agree=sum(groups.map(g=>g.yes)),buyers=sum(groups.map(g=>g.total));
s.posts.unshift({t:s.t,i,dir,body,reach,agree,buyers,groups,seen:0,acted:0,p:c.p,flow:0,res:0});
s.posts.length=Math.min(60,s.posts.length);s.stats.posts++;evaluate();return true
}
function postsTick(press){
for(const p of s.posts){
if(p.res)continue;
const dt=s.t-p.t;
if(dt<=24){
 let money=0;p.seen=0;p.acted=0;
 for(const g of p.groups){
  const f=1-Math.pow(1-dt/24,g.pace),acted=Math.round(g.total*f);
  money+=(acted-g.acted)*g.size*(.8+rand()*.4);
  g.acted=acted;g.seen=Math.round(g.reads*f);p.seen+=g.seen;p.acted+=g.acted
 }
 p.flow+=money;
 press[p.i]+=p.dir*money/coins[p.i][5]*.003;
}
if(dt>=60){
 const r=(s.coins[p.i].p/p.p-1)*100; p.return=r;
 p.res=r*p.dir>=.1?1:r*p.dir<=-.1?-1:2;
 p.gain=p.res===1?Math.ceil(p.reach*.14):p.res===-1?-Math.ceil(s.followers*.045):0;
 s.followers=cap(s.followers+p.gain,0,1000000);s.rep=cap(s.rep+(p.res===1?4:p.res===-1?-3:0),0,100);
 if(p.res===1)s.stats.hits++;
 signal(coins[p.i][0]+' 观点结算 · '+(p.res===1?'方向正确，粉丝 +'+p.gain:p.res===2?'横盘，声望不变':'方向相反，信誉 -3'))
}
}}
const missions=[
['完成首笔交易',()=>s.stats.trades>0,100],
['在广场发布一条观点',()=>s.stats.posts>0,150],
['成功预测一次走势',()=>s.stats.hits>0,250],
['累计已实现盈利达到 100 U',()=>s.stats.real>=100,400],
['账户净资产增长 20%',()=>value()-aidTotal()>=s.initial*1.2,800],
['关注者达到 3,000 人',()=>s.followers>=3000,1000],
['账户净资产翻倍',()=>value()-aidTotal()>=s.initial*2,2000]];
function evaluate(){award(s);missions.forEach(([label,test,bonus],k)=>{if(!s.done.includes(k)&&test()){s.done.push(k);s.followers+=bonus;signal('达成目标 · '+label+'，粉丝 +'+bonus)}})}
function advance(pre=false){
s.t++;
const press=coins.map(()=>0),headline=coins.map(()=>0);
if(!pre){
 scenarioTick();
 if(s.t>=s.next)newEvent();
 for(const e of [...s.events])if(e.update===s.t){
 const confirmed=rand()<.52;
 news(e.i,coins[e.i][0]+' 团队'+(confirmed?'确认此前传闻，详细公告将于近日发布':'否认此前传闻，发布正式澄清'),e.dir*(confirmed?1:-1),1.5,s.t,'后续报道');
 if(!confirmed)e.duration=s.t-e.t
 }
 s.events=s.events.filter(e=>s.t-e.t<e.duration);
 for(const e of s.events)headline.forEach((_,i)=>{headline[i]+=e.dir*e.power*(1-(s.t-e.t)/e.duration)*exposure(e,i)});
 postsTick(press)
}
s.cycle=s.cycle*.984+noise()*.000037;
s.market=cap(s.cycle+noise()*.00092,-.005,.005);
s.coins.forEach((c,i)=>{
 const [,,base,,vol,depth]=coins[i],p=c.p;
 c.trend=cap(c.trend*.94+noise()*.000115,-.00075,.00075);
 // Liquidity providers replenish quotes as correlated follower flow increases.
 const sentiment=headline[i]*.00092+press[i]/(1+Math.abs(press[i])/.0009);
 const move=cap((s.market*.68+noise()*.00119+c.trend+sentiment*.84)*vol+c.shock-Math.log(p/base)*.00032,-.035,.035);
 c.shock*=.68;c.heat=c.heat*.84+sentiment*5600+move*340;
 const end=cap(p*Math.exp(move),base*.03,base*30),w=p*vol*.0008;
 const amount=depth*(rand()*.95+.16+Math.abs(move)*230)+Math.abs(press[i])*depth/.003;
 c.bars.push([p,Math.max(end,p)+rand()*w,Math.min(p,end)-rand()*w,end,amount]);
 c.p=end;if(c.bars.length>3420)c.bars.shift()
});
if(!pre){shiftTick();loanTick();checkMargin();match();evaluate();if(s.t%5===0){s.equity.push(value());if(s.equity.length>288)s.equity.shift()}}
}
function mood(){return Math.round(cap(50+sum(s.coins.map(c=>change(c)*1.15+c.heat*.65))/8,1,99))}
