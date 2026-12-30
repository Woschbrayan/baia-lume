const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 let browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1200,height:760}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
 await page.addInitScript(()=>{window.requestAnimationFrame=f=>window.advance=f;window.sim=0})
 await page.goto(pathToFileURL(path.resolve('index.html')).href)
 await page.evaluate(async()=>{await ready;advance(sim+=50)})
 const routes=await page.evaluate(()=>roads.filter(([name,line])=>navigation.trace({x:line[0][0],y:line[0][1]},targets[1]).route.length).length)
 console.log('Trechos com caminho ao destino',routes)
 const results=await page.evaluate(()=>{
 let passed=0
 function press(){onkeydown({key:'e'})}
 function release(){onkeyup({key:'e'})}
 function untilDone(){
  let steps=0
  while(action&&steps++<1600){
   tick(.01)
   if(!free(p.x,p.y,2))throw Error('Atravessou parede')
  }
  if(action)throw Error('Temporização')
 }
 for(let index=0;index<3;index++){
 for(let angle=0;angle<16;angle++){
 for(let mask=0;mask<4;mask++){
 reset();v=fleet[index];v.a=angle*Math.PI/8
 let start=localPoint(0,3.48);p.x=start.x;p.y=start.y
 let len=blocks.length
 for(let side of [-1,1]){
  if(!(mask&(side<0?1:2)))continue
  for(let s=-1.9;s<=1.9;s+=.12){
   let wall=localPoint(side*1.27,s)
   blocks.push([wall.x-.55,wall.y-.55,1.1,1.1])
  }
 }
 press();press()
 if(mask===3){
  if(action||drive)throw Error('Portas bloqueadas')
 }else{
  if(action?.side!==(mask===1?1:-1))throw Error('Lado da porta '+[index,angle,mask])
  untilDone();press()
  if(!drive||action)throw Error('E repetido')
  release();v.s=62;press();release();if(action)throw Error('Saída em movimento')
  v.s=0;press();untilDone();if(drive||!walkingClear(p))throw Error('Saída insegura')
 }
 release();blocks.length=len;passed++
 }}}
 reset();action=null;until=0;yaw=0;camAngle=-Math.PI/2
 return passed
 })
 console.log('Combinações de carro, orientação e parede',results)
 async function run(keys,n){
  for(let k of keys)await page.keyboard.down(k)
  await page.evaluate(n=>{for(let i=0;i<n;i++)advance(sim+=50)},n)
  for(let k of keys)await page.keyboard.up(k)
 }
 await run([],5);await run(['d'],154);assert.equal(await page.evaluate(()=>stage),1)
 await run(['Shift','a'],67);await run(['Shift','w'],64);await run(['e'],140)
 assert.ok(await page.evaluate(()=>drive))
 await run(['w'],46);await run(['Space'],9);await run(['d','w'],17)
 await run(['w'],146);await run(['Space'],9);await run(['w','d'],9);await run(['w'],16);await run(['Space'],13)
 await run(['e'],100);await run(['Shift','a'],43);await run(['Shift','w'],91);await run([],30)
 assert.equal(await page.evaluate(()=>stage),2)
 await run(['m'],3);await run(['m'],3)
 assert.deepEqual(errors,[])
 console.log('Missão, mapa e controles OK')
 }finally{await browser.close()}
})()
