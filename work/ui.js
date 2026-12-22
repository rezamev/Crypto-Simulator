const $=id=>document.getElementById(id),each=(sel,fn)=>document.querySelectorAll(sel).forEach(fn);
const icons={
help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.4c-1 .8-2 1-2 2.6m0 3h.01',
settings:'M10 2h4l.7 2.7 2 .9 2.5-1.2 2.2 3.7-2 2 .2 2.1 2.4 1.6-1.5 4-3-.5-1.7 1.4-.4 3.1H9l-.6-3.1-1.8-1.4-3 .5-1.5-4 2.4-1.6.2-2.1-2-2 2.2-3.7 2.5 1.2 2-.9zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
sort:'M7 20V4l-4 4m4-4 4 4m6-4v16l-4-4m4 4 4-4',
pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8z',
clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
plot:'M3 4v16h18M6 15l5-6 4 3 6-8',
candle:'M6 3v5m0 8v5M3 8h6v8H3zM17 2v3m0 8v6m-3-14h6v8h-6z',
full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
cup:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2c0 4 1 6 4 6m12-6h4q0 6-4 6M12 15v6m-5 0h10',
next:'M9 6l6 6-6 6',ok:'M4 13l5 5L20 6',
empty:'M4 7h16l2 6v6H2v-6zM2 13h6l1.5 2h5l1.5-2h6M6 4h12',
wallet:'M20 7V4L4 6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h17V8H3m18 5h-5v4h5',
pen:'M15 5l4 4M3 21l5-1L21 7l-4-4L4 16z',user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 21v-2a7 5 0 0 1 14 0v2'};
const icon=(name,n=18)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(name==='pause'?3:1.7)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
const symbols=['<g transform="rotate(14 16 16)"><path d="M10 8h8c7 0 7 8 0 8h-5m4 0c8 0 8 8 0 8h-7m3-16v16M15 6v2m3-2v2m-3 16v2m3-2v2" fill="none" stroke="white" stroke-width="2.45"/></g>','<path d="M16 4 9 16l7 4 7-4zm0 18-7-4 7 10 7-10z"/><path fill="#36427c" opacity=".6" d="M16 4v16l7-4zm0 18v6l7-10z"/>','<path fill="#59f1c3" d="M10 8h15l-3 4H7z"/><path fill="#78c8fc" d="M7 14h15l3 4H10z"/><path fill="#b280ff" d="M10 20h15l-3 4H7z"/>','<path fill="#0e3035" d="m16 5 11 20h-5l-6-12-4 8h5l2 4H5z"/>','<path d="m7 9 5 5q4 4 8 0l5-5m0 14-5-5q-4-4-8 0l-5 5" stroke="white" stroke-width="2.6" fill="none"/>','<path d="M11 8h5a8 8 0 0 1 0 16h-5zM7 16h11" fill="none" stroke="white" stroke-width="2.6"/>','<path d="M16 4l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>','<path d="M19 6a10 10 0 1 0 7 13A9 9 0 0 1 19 6"/>'];
function token(i,n=30){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 32 32" fill="white"><circle cx="16" cy="16" r="16" fill="'+(i===2?'#090b15':i===4?'#374456':coins[i][3])+'"/>'+symbols[i]+'</svg>'}
const num=(v,d=2)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),dec=p=>p>=1000?2:p>=10?2:p>=1?3:p>=.1?5:6,price=p=>num(p,dec(p)),compact=v=>v>=1e9?num(v/1e9)+'B':v>=1e6?num(v/1e6)+'M':v>=1000?num(v/1000,1)+'K':num(v),qty=v=>num(v,v>=100?2:v>=1?4:7),color=n=>n>0?'up':n<0?'down':'',signed=(v,d=2)=>(v>0?'+':'')+num(v,d),pad=n=>String(n).padStart(2,'0'),time=t=>pad(Math.floor((t+3420)/60)%24)+':'+pad((t+3420)%60),day=t=>'第 '+(Math.floor((t+3420)/1440)-1)+' 天',stamp=t=>day(s.t)===day(t)?time(t):day(t)+' '+time(t),escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let contract=false,lev=1;
let active=0,page=0,speed=1,previous=1,buy=true,limit=false,period=5,ma=true,linePlot=false,ledger=0,sort=0,filter=0,modal='',visible=72,offset=0,mouse=null,reportTimer,selectedPct=0;
function signal(msg){clearTimeout(reportTimer);$('toast').innerText=msg;$('toast').className='show';reportTimer=setTimeout(()=>$('toast').className='',3000)}
function setSpeed(n){if(n)previous=n;speed=n;each('[data-speed]',b=>{b.classList.toggle('on',+b.dataset.speed===n);if(+b.dataset.speed===0)b.innerHTML=icon(speed?'pause':'play',15)})}
function overview(){
$('clock').innerHTML=icon('clock',15)+'<small>'+day(s.t)+'</small>'+time(s.t);
let pnl=s.stats.real+floating(),count=Object.keys(s.career.earned).length;
$('assets').innerHTML=[['账户净资产 (USDT)',num(value()),value()<0?'down':''],[s.cash<0?'现金余额 (USDT)':'可用资金 (USDT)',num(s.cash<0?s.cash:free()),s.cash<0?'down':''],['累计盈亏 (USDT)',signed(pnl),color(pnl)],['粉丝数量',num(s.followers,0),'']].map(([label,v,c],i)=>'<div><small>'+(i===0?icon('wallet',14):i===3?icon('user',14):'')+label+'</small><strong class="'+c+'">'+v+'</strong></div>').join('')+'<button class="goal" data-page="4"><i>'+icon('cup',22)+'</i><div><small>成就　'+count+' / '+medals.length+'</small><b>'+(atWork()?'兼职进行中':canWork(s)?'兼职赚取本金':'查看成就图鉴')+'</b></div>'+icon('next',16)+'</button>'
}
function renderPairs(){
let list=coins.map((a,i)=>i);if(sort)list.sort((a,b)=>sort*(change(s.coins[b])-change(s.coins[a])));
$('sortLabel').textContent='24h 涨跌'+(sort===1?'↓':sort?'↑':'');
$('pairs').innerHTML=list.map(i=>{let a=coins[i],c=s.coins[i],v=change(c);return '<button class="coinrow '+(i===active?'sel':'')+'" data-coin="'+i+'"><div class="pair">'+token(i)+'<div><b>'+a[0]+'</b><small>'+a[1]+'</small></div></div><span class="price">'+price(c.p)+'</span><span class="pct '+color(v)+'">'+signed(v)+'%</span></button>'}).join('');
const m=mood(),word=m<25?'极度恐惧':m<45?'恐惧':m<56?'中性':m<76?'贪婪':'极度贪婪';
$('sentiment').innerHTML='<div class="line"><b>市场情绪</b><b style="color:'+(m<45?'var(--red)':m<56?'var(--gold)':'var(--green)')+'">'+m+' · '+word+'</b></div><div class="meter" style="--m:'+m+'%"></div><div class="line small"><span>恐惧</span><span>贪婪</span></div>'
}
function renderQuote(){
const a=coins[active],c=s.coins[active],v=change(c),bars=c.bars.slice(-1440);
$('pairInfo').innerHTML='<div class="pair">'+token(active,38)+'<div><h1>'+a[0]+'<span> / USDT</span></h1><small>'+a[1]+'</small></div></div><div class="quote '+color(v)+'">'+price(c.p)+'<span>'+signed(v)+'%　24h</span></div><div class="stats">'+[['24h 最高',price(Math.max(...bars.map(b=>b[1])))],['24h 最低',price(Math.min(...bars.map(b=>b[2])))],['24h 成交额',compact(sum(bars.map(b=>b[4])))]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'
}
function fraction(percent){
 selectedPct=percent;
 const m=contract?free()/(1+lev*fee):free(buy?-1:active)/(buy?1+fee:1);
 const scale=contract||buy?100:1e8;
 $('amount').value=percent===100&&!contract&&!buy?m:Math.floor(m*percent/100*scale)/scale;
 estimate()
}
function syncLeverage(){
 $('levRange').value=lev;$('levSelect').value=lev;
 $('levRange').style.setProperty('--fill',(lev-1)/29*100+'%');
 each('[data-lev]',b=>b.classList.toggle('on',+b.dataset.lev===lev))
}
function changeLeverage(n){
 lev=n;syncLeverage();
 if(selectedPct)fraction(selectedPct);else estimate()
}
function setTrade(clear=true){
each('[data-mode]',b=>b.classList.toggle('on',+b.dataset.mode===+contract));
$('marketInfo').dataset.act=contract?'rules':'book';
$('marketInfo').innerHTML=(contract?'合约规则':'盘口深度')+' <span>›</span>';
document.querySelector('.types').hidden=contract;
$('leverage').hidden=!contract;
document.querySelector('.ticket').classList.toggle('contract',contract);
each('[data-buy]',b=>b.textContent=contract?(+b.dataset.buy?'做多':'做空'):(+b.dataset.buy?'买入':'卖出'));
syncLeverage();
each('[data-buy]',b=>b.classList.toggle('active',+b.dataset.buy===+buy));
each('[data-limit]',b=>b.classList.toggle('on',+b.dataset.limit===+limit));
$('limitRow').hidden=!limit;
if(clear){$('amount').value='';selectedPct=0;$('limit').value=price(s.coins[active].p).replaceAll(',','')}
$('freeTitle').innerText=buy?'可用资金':'可卖数量';$('amountLabel').innerText=buy?'金额':'数量';$('unit').innerText=buy?'USDT':coins[active][0];
if(contract){
 $('freeTitle').innerText='可用资金';$('unit').innerText='USDT';$('amountLabel').innerText='保证金'
}
$('amount').setAttribute('aria-label',$('amountLabel').innerText);
$('submit').classList.toggle('sell',!buy);$('submit').innerText=(contract?(buy?'做多 ':'做空 '):(buy?'买入 ':'卖出 '))+coins[active][0]+(contract?' · '+lev+'×':'');estimate()
}
function estimate(){
const code=coins[active][0],amt=Math.max(0,+$('amount').value),p=+$('limit').value;
$('free').innerText=buy?num(free())+' USDT':qty(free(active))+' '+code;
each('[data-pct]',b=>b.classList.toggle('on',+b.dataset.pct===selectedPct));
if(contract){
 const dir=buy?1:-1,entry=s.coins[active].p,amount=amt*lev;
 $('free').innerText=num(free())+' USDT';
 $('submit').textContent=(buy?'做多 ':'做空 ')+code+' · '+lev+'×';
 const liq=liquidation({entry,dir,lev});
 const items=[['开仓价值',num(amount)+' U'],['开仓手续费 (0.1%)',num(amount*fee,4)+' U'],['预估强平价',price(liq)+' U']];
 $('estimate').innerHTML=items.map(([k,v],i)=>'<div class="line small"><span>'+k+'</span><b class="'+(i===2?'warning':'')+'">'+v+'</b></div>').join('');
 return
}
const f=limit?{q:buy?amt/p:amt,total:buy?amt:amt*p}:quote(active,buy,amt,buy);
$('estimate').innerHTML='<div class="line small"><span>'+(buy?'预计买入':'预计到账')+'</span><b>'+(!amt||limit&&p<=0?'—':buy?qty(f.q)+' '+code:num(f.total*(1-fee))+' USDT')+'</b></div><div class="line small"><span>手续费 (0.1%)</span><b>'+num(f.total*fee,4)+' USDT</b></div>'
}
function table(head,rows){return '<table><thead><tr>'+head.split(' ').map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(items=>'<tr class="tableRow">'+items.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
const money=v=>'<span class="'+color(v)+'">'+signed(v)+'</span>',side=o=>'<span class="'+(o.buy?'up':'down')+'">'+(o.buy?'买入':'卖出')+'</span>',tradeLink=i=>'<button class="pair" data-coin="'+i+'">'+token(i,21)+'<b>'+coins[i][0]+'</b></button>',empty=t=>'<div class="empty">'+icon('empty',34)+t+'</div>';
function exitDialog(id){
 const p=s.positions.find(x=>x.id===id);if(!p)return signal('该仓位已结算');
 const mark=s.coins[p.i].p,q=sizeOf(p),fees=q*mark*fee,net=unrealized(p)-fees;
 const items=[['开仓价',price(p.entry)],['最新价',price(mark)],['当前数量',qty(q)+' '+coins[p.i][0]],['占用保证金',num(p.margin)+' U'],['预估强平价',price(liquidation(p))],['全部平仓手续费',num(fees,4)+' U'],['全部平仓结算盈亏',money(net)+' U'],['全部平仓返还',num(p.margin+net)+' U']];
 show('exit',coins[p.i][0]+' · '+p.lev+'× '+direction(p.dir)+'仓',items.map(([k,v])=>'<div class="line settleLine"><small>'+k+'</small><b>'+v+'</b></div>').join('')+'<p>选择要平掉的仓位比例。开仓费已扣，以上盈亏只计平仓费。确认期间行情暂停。</p><div class="row">'+[25,50,100].map(k=>'<button class="'+(k===100?'cta':'secondary')+'" data-id="'+id+'" data-part="'+k/100+'">'+(k===100?'全部平仓':'平 '+k+'%')+'</button>').join('')+'</div>')
}
function contractLedger(){
 if(!s.positions.length)return empty('暂无合约仓位，选择杠杆后可做多或做空');
 return table('合约 保证金(U) 开仓价 强平价 浮盈亏(U) 操作',s.positions.map(p=>{
  const pnl=unrealized(p),roi=pnl/p.margin*100;
  return ['<button class="position" data-coin="'+p.i+'">'+coins[p.i][0]+' <b class="'+color(p.dir)+'">'+direction(p.dir)+' '+p.lev+'×</b></button>',num(p.margin),price(p.entry),'<span class="warning">'+price(liquidation(p))+'</span>',money(pnl)+'<br><small class="'+color(pnl)+'">'+signed(roi)+'%</small>','<button class="exit" data-exit="'+p.id+'">平仓</button>']
 }))
}
function tradeCells(o){
 const isContract=o.type==='合约';
 const name=o.type==='还贷'?'<span class="down">还贷卖出</span>':isContract?'<span class="'+color(o.dir)+'">'+(o.action==='强平'?'强平':o.action)+direction(o.dir)+' '+o.lev+'×</span>':side(o);
 return [stamp(o.t),coins[o.i][0],name,price(o.p),qty(o.q),num(isContract?o.paid:o.cost*fee,4),!isContract&&o.buy?'—':money(o.pnl)+(isContract&&Number.isFinite(o.netResult)?'<br><small>含开仓费 '+signed(o.netResult)+'</small>':'')]
}
function renderLedger(){
const holdings=s.coins.map((c,i)=>i).filter(i=>s.coins[i].q>0),labels=['现货 ('+holdings.length+')','委托 ('+s.orders.length+')','成交记录','合约 ('+s.positions.length+')'];
const tabs=[0,3,1,2].map(k=>'<button class="'+(ledger===k?'on':'')+'" data-ledger="'+k+'">'+labels[k]+'</button>').join('');
const html=ledger===3?contractLedger():ledger===0?holdings.length?table('币种 数量 持仓均价 市值(U) 浮动盈亏 操作',holdings.map(i=>{const c=s.coins[i];return [tradeLink(i),qty(c.q),price(c.cost/c.q),num(c.q*c.p),money(c.q*c.p-c.cost),'<button class="down" data-sell="'+i+'">卖出</button>']})):empty('暂无持仓，买入后在这里查看收益'):ledger===1?s.orders.length?table('币种 方向 限价 剩余数量 冻结资产 操作',s.orders.map(o=>[tradeLink(o.i),side(o),price(o.p),qty(o.q),o.buy?num(o.q*o.p*(1+fee))+' U':qty(o.q)+' '+coins[o.i][0],'<button class="link" data-cancel="'+o.id+'">撤单</button>'])):empty('暂无委托，限价单会在这里等待成交'):s.trades.length?table('交易时间 币种 方向 成交均价 数量 手续费(U) 盈亏(U)',s.trades.map(tradeCells)):empty('还没有成交记录');
$(page===2?'portfolioTabs':'ledgerTabs').innerHTML=tabs;
$(page===2?'portfolioLedger':'ledger').innerHTML=html
}
function wire(){
let el=$('stream'),top=el.firstChild?.scrollTop||0;
el.innerHTML='<div>'+s.news.slice(0,10).map((n,k)=>'<button class="newsitem" data-news="'+k+'"><small>'+stamp(n.t)+'<b class="'+color(n.dir)+'">'+(n.dir>0?'▲ 利好':'▼ 利空')+'</b>'+newsCategory(n)+'</small><p>'+escapeText(n.title)+'</p></button>').join('')+'</div>';el.firstChild.scrollTop=top
}
