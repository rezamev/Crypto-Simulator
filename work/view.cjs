const pw=require('playwright'),url=require('url').pathToFileURL(require('path').resolve('outputs/Tidal.html')).href;
(async()=>{let b=await pw.chromium.launch({channel:'chrome',headless:true});try{
let p=await b.newPage();p.on('pageerror',e=>console.log('ERROR',e));p.on('console',c=>console.log(c.text()));
await p.goto(url);await p.waitForTimeout(250);await p.evaluate(()=>setSpeed(0));
for(let [width,height] of [[1440,900],[1280,768],[390,844]]){await p.setViewportSize({width,height});await p.waitForTimeout(150);await p.screenshot({path:'work/'+width+'.png',fullPage:true});console.log(await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,document.querySelector('.canvas').clientHeight]))}
}finally{await b.close()}})()
