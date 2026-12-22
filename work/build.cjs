const fs=require('fs'),read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
const page=read('page.html').replace('/*style*/',()=>read('main.css')+read('extra.css')+read('credit.css')+read('badges.css')).replace('/*engine*/',()=>['engine','loans','events','achievements'].map(n=>read(n+'.js')).join('\n')).replace('/*app*/',()=>['ui','chart','social','credit-ui','badges-ui','main'].map(n=>read(n+'.js')).join('\n'));
fs.writeFileSync(__dirname+'/../outputs/Tidal.html',page)
