const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path')
const {pathToFileURL}=require('url')
const assert=require('node:assert/strict')
;(async()=>{
 let browser=await chromium.launch({channel:'chrome'})
 try{
 let results=[],errors=[]
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
 await p.goto(pathToFileURL(path.resolve('index.html')).href)
 await p.evaluate(async()=>{await ready})
 for(let mode=0;mode<3;mode++){
  if(mode)await p.keyboard.press('c')
  for(let i=0;i<4;i++){
   await p.evaluate(({mode,i})=>{
    reset();p.x=-90;p.y=-199;p.a=0;yaw=-Math.PI/2;camAngle=-Math.PI
    zoom=[.75,1,1.25,1.5][i];cameraMode=mode
   },{mode,i})
   await p.keyboard.press('f')
   async function frames(ms,label){
    let result=await p.evaluate(async({ms,label})=>{
     let start=performance.now(),prev=start,maxInterval=0,minFoot=100,maxFoot=-100,contacts=0,drift=[],last=[null,null],frames=0,shown=0,handHeight=0
     return new Promise(resolve=>{
      function post(t){
       if(t<=prev){requestAnimationFrame(post);return}
       frames++;let dt=t-prev;prev=t;maxInterval=Math.max(maxInterval,dt)
       for(let i=0;i<2;i++){
        let k=i===0?'L':'R'
        let toe=lia.bones[k+'_Toe0'].getWorldPosition(vec())
        let gap=toe.y-lia.position.y
        minFoot=Math.min(minFoot,gap);maxFoot=Math.max(maxFoot,gap)
        if(gap<.024){
         contacts++
         if(last[i])drift.push(Math.hypot(last[i].x-toe.x,last[i].z-toe.z)*1000/dt)
         last[i]=toe
        }else last[i]=null
        handHeight=Math.max(handHeight,lia.bones[k+'_Hand'].getWorldPosition(vec()).y-lia.position.y)
       }
       let coord=lia.bones.Head.getWorldPosition(vec()).project(camera)
       if(Math.abs(coord.x)<1&&Math.abs(coord.y)<1&&Math.abs(coord.z)<1)shown++
       if(t-start<ms)return requestAnimationFrame(post)
       drift.sort((a,b)=>a-b)
       resolve({label,frames,minFoot,maxFoot,handHeight,contacts,shown,maxInterval,slideMedian:drift[Math.floor(drift.length*.5)]||0,at:[p.x,p.y]})
      }
      requestAnimationFrame(post)
     })
    },{ms,label})
    results.push({mode,i,...result})
   }
   await frames(5800,'aceno')
   await p.keyboard.down('w');await frames(2800,'caminhada')
   await p.keyboard.down('Shift');await frames(2700,'corrida')
   await p.keyboard.up('Shift');await p.keyboard.up('w')
   await frames(1200,'parada')
   await p.keyboard.down('s');await frames(2600,'retorno');await p.keyboard.up('s')
   await frames(10500,'repouso')
   fs.writeFileSync('testes/movimento.json',JSON.stringify(results,null,1))
   if(errors.length)throw Error(errors.join(';'))
  }
 }
 assert.ok(results.every(r=>Number.isFinite(r.minFoot)))
 console.log('Medições',results.length,'quadros',results.reduce((a,r)=>a+r.frames,0))
 }finally{await browser.close()}
})()
