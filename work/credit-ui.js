const durationText=mins=>Math.floor(mins/60)+' 小时 '+pad(mins%60)+' 分';
const cashText=n=>num(n)+' U';
const billDate=t=>day(t)+' '+time(t);
const paidRatio=()=>credit()>0?cap(debt()/credit()*100,0,100):debt()?100:0;
const cashGap=()=>s.loan?Math.max(0,cents(projected()-s.cash)):0;
function paintBill(){
 const el=$('bill'),l=s.loan;
 el.hidden=!l&&s.loanNotice===null;
 if(el.hidden)return;
 const hr=l?dueIn():0;
 el.className='bill '+(l?(hr<=60||cashGap()>0?'alert':''):s.loanHistory[0].kind==='还贷清仓'?'alert':'');
 if(l){
  el.innerHTML='<div><b>借贷</b>　到期应还 <strong>'+cashText(projected())+'</strong>　剩余 '+durationText(hr)+(cashGap()?'　<span class="down">现金缺口 '+cashText(cashGap())+'，到期将清仓</span>':'')+'</div><button class="link" data-act="repay">提前还款 →</button>'
 }else{
  const h=s.loanHistory[0];
  el.innerHTML='<div><b>'+h.kind+'</b>　扣款 '+cashText(h.amount)+(h.kind==='还贷清仓'?'　已平 '+h.contracts+' 笔合约，卖出 '+h.spot+' 种现货':'')+'　现金余额 '+cashText(h.cash)+'</div><div><button class="link" data-page="3">查看账单</button>　<button data-act="dismissBill" aria-label="关闭还款通知">✕</button></div>'
 }
}
function billRow(title,amount,cls=''){return '<div class="line billRow"><span>'+title+'</span><b class="'+cls+'">'+amount+'</b></div>'}
function renderCredit(){
 const l=s.loan,ratio=paidRatio(),h=s.loanHistory,gap=cashGap();
 const history=h.length?table('时间 操作 本次金额(U) 其中利息(U) 剩余本息(U) 现金余额(U) 明细',h.map(x=>[
  stamp(x.t),'<b class="'+(x.kind==='还贷清仓'?'down':x.kind==='借入'?'warning':'up')+'">'+x.kind+'</b>',num(x.amount),num(x.interest),num(x.balance),num(x.cash),
  x.kind==='还贷清仓'?'撤单 '+x.cancelled+' · 平合约 '+x.contracts+' · 卖现货 '+x.spot:x.cancelled?'撤销 '+x.cancelled+' 笔买单':'—'
 ])):empty('借款、还款和清仓记录会显示在这里');
 const html='<div class="creditCards"><div class="card pad limitCard">'+
 '<div class="line"><h2>可借额度</h2><span class="creditLabel">净资产 × 80%</span></div>'+
 '<div class="creditNumber">'+num(availableCredit())+' <small>USDT</small></div>'+
 '<div class="line small"><span>已用 '+cashText(debt())+'</span><span>总额度 '+cashText(credit())+'</span></div>'+
 '<div class="creditBar"><div style="width:'+ratio+'%"></div></div>'+
 '<p>额度跟随净资产变化。借入的现金同时计入负债，不能用借来的钱增加额度。</p>'+
 '<div class="row"><button class="cta" data-act="borrow" '+(atWork()||availableCredit()<1?'disabled':'')+'>'+(l?'追加借款':'借入资金')+'</button><button class="secondary" data-act="repay" '+(!l||free()<.01?'disabled':'')+'>提前还款</button></div></div>'+
 '<div class="card pad"><div class="line"><h2>当前账单</h2><span class="creditLabel '+(gap?'down':'')+'">'+(l?'剩余 '+durationText(dueIn()):'无借款')+'</span></div>'+
 billRow('未还本金',cashText(l?.principal||0))+billRow('未还利息',cashText(l?.interest||0))+billRow('到期时间',l?billDate(l.due):'—')+
 billRow('预计到期应还',cashText(projected()),'warning')+billRow('持有现金（含冻结）',cashText(s.cash))+
 '<div class="creditStatus '+(s.cash<0||gap?'risk':'')+'">'+(s.cash<0?'账户余额为负，无法借入或交易。前往成就页参加兼职，抵清负余额后可重新交易。':gap?'现金缺口 '+cashText(gap)+'，到期未补足将清仓全部持仓。':l?'当前现金足够还款。到期时如有需要会撤销冻结资金的买单。':'累计利息支出 '+cashText(s.interestCost))+'</div></div>'+
 '<div class="card pad termsCard"><h2>借贷规则</h2><h3>01　期限与利息</h3><p>可选 6、24 或 72 个游戏小时。日息 0.5%，按分钟计单利。追加借款沿用首次到期时间。</p><h3>02　提前还款</h3><p>可以部分或全部偿还。先付利息再还本金，未产生的利息不收取。</p><h3>03　到期清仓</h3><p>到期现金不足，系统会撤销所有挂单、平掉所有合约并卖出全部现货，再扣除本息。余额可以为负。</p></div></div>';
 if(!$('creditTop'))$('credit').innerHTML='<div id="creditTop"></div><div class="card creditHistory"><div class="head"><h2>借贷流水</h2><small>最近 50 条 · USDT</small></div><div id="creditRows"></div></div>';
 $('creditTop').innerHTML=html;
 if($('creditRows').innerHTML!==history)$('creditRows').innerHTML=history
}
let repaying=false;
const repaymentCap=()=>Math.min(debt(),Math.floor((free()+1e-9)*100)/100);
function loanFill(frac){
 $('loanAmount').value=(Math.floor((repaying?repaymentCap():availableCredit())*frac*100+1e-7)/100).toFixed(2);
 loanPreview()
}
function loanPreview(){
 const amount=+$('loanAmount').value,hours=+$('loanTerm').value;
 const valid=Number.isFinite(amount)&&amount>0&&amount===cents(amount);
 const a=valid?amount:0;
 const issue=!valid?'请输入有效金额，最多两位小数':repaying?a>repaymentCap()?'超过可还金额，请先撤单或平仓':'':a<1?'最低借款 1 USDT':a>availableCredit()?'借款超过可借额度':'';
 $('loanConfirm').disabled=!!issue;
 $('loanError').textContent=$('loanAmount').value?issue:'';
 $('loanDetails').innerHTML=repaying?
 billRow('当前欠款',cashText(debt()))+billRow('其中偿还利息',cashText(Math.min(a,s.loan.interest)))+billRow('还款后剩余本息',cashText(Math.max(0,debt()-a))):
 billRow('还款时间',billDate(s.loan?s.loan.due:s.t+hours*60))+billRow('本次预计利息',cashText(cents(projected(a,hours)-projected()-a)))+billRow('合计到期应还',cashText(projected(a,hours)),'warning')
}
function creditDialog(pay){
 if(pay&&!s.loan)return;
 repaying=pay;
 const capNow=pay?repaymentCap():availableCredit();
 show('credit',pay?'提前还款':s.loan?'追加借款':'借入资金',
 '<form id="loanForm"><div class="line small"><span>'+(pay?'可还金额':'可借额度')+'</span><b>'+cashText(capNow)+'</b></div>'+
 '<div class="loanInput"><input id="loanAmount" aria-label="金额" type="number" step=".01" min=".01" placeholder="输入金额 (USDT)" required><button type="button" data-act="loanHalf">一半</button><button type="button" data-act="loanAll">全部</button></div>'+
 '<div id="loanError" class="error"></div><label '+(pay||s.loan?'hidden':'')+'>借款期限<select id="loanTerm">'+TERMS.map(n=>'<option '+(n===24?'selected':'')+' value="'+n+'">'+n+' 个游戏小时</option>').join('')+'</select></label>'+
 '<div id="loanDetails"></div><p>'+(pay?'先付已产生的利息，剩余金额用于偿还本金。':(s.loan?'追加借款不延长还款期限。':'')+'日息 0.5%，按游戏分钟计息。到期现金不足时自动撤单、清空全部合约和现货。还款后账户余额可以为负。')+'</p>'+
 '<button id="loanConfirm" class="cta">'+(pay?'确认还款':'确认借入')+'</button></form>');
 $('loanTerm').onchange=loanPreview;$('loanAmount').oninput=loanPreview;
 if(pay)loanFill(1);else loanPreview();
 $('loanForm').onsubmit=e=>{
  e.preventDefault();
  const amount=+$('loanAmount').value;
  const err=pay?repay(amount):borrow(amount,+$('loanTerm').value);
  if(err){$('loanError').textContent=err;return}
  closeModal();paint();save();signal((pay?'已归还 ':'已借入 ')+cashText(amount))
 }
}
