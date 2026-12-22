const green='#36d7a9',red='#fb667e',grid='#222d3b',muted='#8595ac';
function ctxFor(el){
const {width:w,height:h}=el.getBoundingClientRect(),d=window.devicePixelRatio||1,W=Math.round(w*d),H=Math.round(h*d);
if(el.width!==W||el.height!==H){el.width=W;el.height=H}
let g=el.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.font='11px Segoe UI,Microsoft YaHei,sans-serif';g.textBaseline='middle';return {g,w,h}
}
function series(g,pts,col,width=1.25,base=0){
if(!pts.length)return;
g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=col;g.lineWidth=width;g.stroke();
if(base){g.lineTo(last(pts)[0],base);g.lineTo(pts[0][0],base);let grad=g.createLinearGradient(0,0,0,base);grad.addColorStop(0,col+'55');grad.addColorStop(1,col+'01');g.fillStyle=grad;g.fill()}
}
function grouped(){
const c=s.coins[active],bars=c.bars,start=now()-bars.length+1,out=[];
let prev=-1;
for(let i=0;i<bars.length;i++){
const bar=bars[i],t=Math.floor((start+i)/period)*period;
if(t!==prev){out.push([...bar,t]);prev=t}
else{const b=last(out);b[1]=Math.max(b[1],bar[1]);b[2]=Math.min(b[2],bar[2]);b[3]=bar[3];b[4]+=bar[4]}
}return out
}
let stepSize=8;
function chart(){
if(page!==0)return;
const {g,w,h}=ctxFor($('graph'));if(!w||!h)return;
const data=grouped(),count=Math.min(data.length,Math.round(visible*(w<490?.65:1)));
offset=cap(Math.round(offset),0,data.length-count);
const start=data.length-count-offset,arr=data.slice(start,start+count),r=w-(w<460?65:78),top=28,bot=h-24,bottom=bot-Math.max(55,h*.21),step=(r-13)/count;
stepSize=step;
const min=Math.min(...arr.map(b=>b[2])),max=Math.max(...arr.map(b=>b[1])),range=Math.max(max-min,max*.0001),lo=min-.08*range,hi=max+.08*range;
const x=i=>9+(i+.5)*step,y=v=>bottom-(bottom-top)*(v-lo)/(hi-lo);
const tx=(v,X,Y,c,align='left')=>{g.textAlign=align;g.fillStyle=c;g.fillText(v,X,Y)};
const seg=(a,b,c,d,col,l=1)=>{g.beginPath();g.strokeStyle=col;g.lineWidth=l;g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
const n=w<460?3:6,rows=h<300?4:5;
for(let k=0;k<=rows;k++){
let v=lo+k*(hi-lo)/rows;seg(4,y(v),r,y(v),grid);tx(price(v),w-6,y(v),muted,'right')
}
for(let k=0;k<n;k++){
 const i=Math.floor((k+.45)*count/n),b=arr[i];
 seg(x(i),top,x(i),bot,grid);tx(time(b[5]-3420),x(i),h-10,muted,'center')
}
const vmax=Math.max(...arr.map(b=>b[4])),width=Math.max(1,step*.7),points=[];
arr.forEach((b,i)=>{
 const [o,high,low,close,vol]=b,col=o<=close?green:red,X=x(i);
 if(!linePlot){seg(X,y(low),X,y(high),col,1.15);g.fillStyle=col;g.fillRect(X-width/2,Math.min(y(o),y(close)),width,Math.max(1.2,Math.abs(y(close)-y(o))))}
 else points.push([X,y(close)]);
 g.fillStyle=col+'80';let vh=vol/vmax*(bot-bottom-20);g.fillRect(X-width/2,bot-vh,width,vh)
});
if(linePlot)series(g,points,green,1.7,bottom);
let cursor=mouse?cap(Math.floor((mouse.x-9)/step),0,count-1):count-1,legend='';
if(ma){
g.save();g.beginPath();g.rect(0,top,r,bottom-top);g.clip();
for(const [len,col] of [[7,'#eeb253'],[25,'#9488ff']]){
 let pts=[],av;
 for(let i=0;i<count;i++){const idx=i+start;if(idx+1<len)continue;
 const m=sum(data.slice(idx+1-len,idx+1).map(b=>b[3]))/len;
 if(cursor===i)av=m;
 pts.push([x(i),y(m)])
 }
 series(g,pts,col);legend+='<span style="color:'+col+'">MA'+len+'　'+(av?price(av):'—')+'</span>　　 '
}g.restore()
}
$('legend').innerHTML=legend;
tx('VOL   '+compact(arr[cursor][4]),12,bottom+11,muted);
tx(compact(vmax),w-6,bottom+24,muted,'right');
const dot=last(arr),p=dot[3],col=p>=dot[0]?green:red;
if(!offset){
g.setLineDash([4,4]);seg(4,y(p),r,y(p),col+'bb');g.setLineDash([]);
g.fillStyle=col;g.beginPath();g.roundRect(r+1,y(p)-10,w-r-2,20,3);g.fill();tx(price(p),r+(w-r)/2,y(p),'#061b1c','center')
}
$('latest').hidden=!offset;
let tip=$('tooltip');tip.hidden=!mouse;
if(mouse){
const b=arr[cursor];g.setLineDash([3,4]);seg(x(cursor),top,x(cursor),bot,'#96a9bd');seg(2,mouse.y,r,mouse.y,'#96a9bd');g.setLineDash([]);
tip.style.left=mouse.x>r*.55?'10px':'auto';tip.style.right=mouse.x>r*.55?'auto':(w-r+2)+'px';
tip.innerHTML='<b>'+time(b[5]-3420)+' · '+period+' 分钟</b>'+['开','高','低','收','量'].map((a,i)=>'<div class="line"><span>'+a+'</span><span>'+(i===4?compact(b[i]):price(b[i]))+'</span></div>').join('')
}
}
let drag=null;
const canvas=$('graph');
canvas.onpointerdown=e=>{drag={x:e.clientX,offset};canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(drag)offset=drag.offset+Math.round((drag.x-e.clientX)*-1/stepSize);mouse={x:e.offsetX,y:e.offsetY};chart()};
canvas.onpointerleave=()=>{mouse=null;chart()};
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;mouse=null;chart()};
canvas.addEventListener('wheel',e=>{e.preventDefault();visible=cap(visible+Math.sign(e.deltaY)*8,25,185);chart()},{passive:false});
new ResizeObserver(chart).observe(canvas);
function curve(){
const {g,w,h}=ctxFor($('curve')),a=[...s.equity,value()],lo=Math.min(...a)-1,hi=Math.max(...a)+1;
[hi,(hi+lo)/2,lo].forEach((v,k)=>{const y=12+k*(h-24)/2;series(g,[[0,y],[w-85,y]],grid);g.fillStyle=muted;g.fillText(num(v),w-80,y)});
series(g,a.map((v,k)=>[k/(a.length-1)*(w-86),12+(hi-v)/(hi-lo)*(h-24)]),value()>=s.initial?green:red,2,h)
}
