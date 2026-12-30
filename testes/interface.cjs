const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path')
const {pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  let errors=[]
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
  await p.goto(pathToFileURL(path.resolve('index.html')).href)
  await p.evaluate(async()=>{await ready})
  let save=async n=>{if(process.env.QADIR)await p.screenshot({path:path.resolve(process.env.QADIR,n+'.png')})}
  await p.keyboard.press('n');await p.waitForFunction(()=>dusk>.96)
  await save('tarde');await p.keyboard.press('j');await p.waitForFunction(()=>wet.value>.91);await save('garoa')
  await p.keyboard.press('c');await p.keyboard.press('h')
  await p.mouse.move(50,200);await p.mouse.down();await p.mouse.move(572,200,{steps:15});await p.mouse.up()
  await p.waitForFunction(()=>Math.abs(camAngle-Math.PI/2)<.06)
  await save('retrato')
  await p.keyboard.press('h');await p.keyboard.press('v');await p.keyboard.press('v')
  await p.evaluate(()=>{stage=2})
  await p.keyboard.press('m');await p.mouse.move(690,398)
  await save('mapa')
  await p.mouse.wheel(0,-500);await p.waitForFunction(()=>atlas.scale>1)
  await p.mouse.click(530,310)
  assert.ok(await p.evaluate(()=>!!waypoint))
  await p.keyboard.press('m');await save('rota')
  await p.keyboard.press('Backspace');assert.ok(await p.evaluate(()=>!waypoint))
  await p.keyboard.press('r');await p.keyboard.press('n')
  console.log(await p.evaluate(()=>[map,dusk,duskTarget,stage]));await p.waitForFunction(()=>dusk<.1,null,{timeout:5500})
  for(let [width,height] of [[1440,900],[900,640],[640,430]]){
   await p.setViewportSize({width,height})
   await p.waitForFunction(()=>c.width===innerWidth)
   await save('tela'+width)
  }
  assert.deepEqual(errors,[])
  console.log('Horário, câmera, som, marcação, retorno ao jogo e redimensionamento OK')
 }finally{await browser.close()}
})()
