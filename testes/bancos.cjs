const {chromium}=require('playwright-core'),path=require('path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage();let errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{window.requestAnimationFrame=f=>window.advance=f;window.clockTime=0})
 await page.goto(pathToFileURL(path.resolve('index.html')).href)
 await page.evaluate(async()=>{await ready})
 const count=await page.evaluate(()=>{
 let cases=0
 function keys(key){onkeydown({key});onkeyup({key})}
 function run(n){for(let i=0;i<n;i++)advance(clockTime+=50)}
 for(let bench of benchLocations)for(let dx of [-.7,0,.7])for(let angle of [-1,0,1]){
 reset();p.x=(bench+dx)*8;p.y=-23.6*8;p.a=angle
 run(1);keys('b');run(53)
 if(resting?.weight!==1)throw Error('Banco inacessível')
 let toes=['L_Toe0','R_Toe0'].map(k=>lia.bones[k].getWorldPosition(vec()).y-lia.position.y)
 if(toes.some(y=>y<-.025||y>.05))throw Error('Apoio fora do chão')
 keys('e');if(drive||action)throw Error('Entrada indevida')
 if(angle!==0)keys('b');else onkeydown({key:'w'})
 run(36);onkeyup({key:'w'})
 if(resting||!free(p.x,p.y,4))throw Error('Saída impedida')
 cases++
 }
 return cases
 })
 assert.deepEqual(errors,[]);console.log(count,'casos de sentar, levantar e interromper aprovados')
 }finally{await browser.close()}
})()
