// Lê somente pixels de controle em memória. Não exporta imagens.
const {chromium}=require('playwright-core'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs')
const {pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
  const p=await browser.newPage()
  let errors=[],tests=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  await p.goto(pathToFileURL(path.resolve('index.html')).href)
  await p.evaluate(async()=>{await ready})
  for(let [width,height] of [[1366,768],[1920,1080],[2560,1440],[3840,2160]]){
   await p.setViewportSize({width,height})
   await p.waitForFunction(()=>renderer.domElement.width===innerWidth)
   for(let mode=0;mode<3;mode++)for(let setting=0;setting<3;setting++){
    let metrics=await p.evaluate(async({mode,setting})=>{
     reset();cameraMode=mode;duskTarget=setting===1?1:0;rainTarget=setting===2?1:0
     let now=performance.now(),last=now,start=now,intervals=[],draws=[],good=0,lights=0
     let ctx=renderer.getContext()
     const sample=new Uint8Array(4)
     greet()
     return new Promise(resolve=>{
      function loop(t){
       if(t>last&&t-start>2000){
        intervals.push(t-last);draws.push(renderer.info.render.triangles)
        let coord=lia.bones.Head.getWorldPosition(vec()).project(camera)
        if(Math.abs(coord.x)<1&&Math.abs(coord.y)<1&&coord.z<=1)good++
        if(intervals.length%50===1){
         ctx.readPixels(Math.floor((coord.x*.5+.5)*ctx.drawingBufferWidth),Math.floor((coord.y*.5+.5)*ctx.drawingBufferHeight),1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,sample)
         if(sample[0]+sample[1]+sample[2]>0)lights++
        }
       }
       last=t
       if(t-start<22000&&!ctx.isContextLost()){
        let elapsed=t-start
        if(elapsed>5800&&elapsed<10500)K={d:1}
        else if(elapsed>=10500&&elapsed<12800)K={a:1,shift:1}
        else K={}
        yaw=elapsed<6000?Math.PI:Math.PI+Math.sin(elapsed*.00074)*1.21
        requestAnimationFrame(loop)
       }else{
        K={}
        intervals.sort((a,b)=>a-b)
        resolve({mode,setting,buffer:[ctx.drawingBufferWidth,ctx.drawingBufferHeight],samples:intervals.length,good,lights,p50:intervals[Math.floor(intervals.length*.5)],p95:intervals[Math.floor(intervals.length*.95)],triangles:Math.max(...draws),loss:ctx.isContextLost()})
       }
      }
      requestAnimationFrame(loop)
     })
    },{mode,setting})
    tests.push(metrics)
    fs.writeFileSync('testes/resolucao.json',JSON.stringify(tests,null,1))
    assert.deepEqual(metrics.buffer,[width,height])
    assert.equal(metrics.loss,false)
    assert.ok(metrics.lights>0)
    assert.deepEqual(errors,[])
   }
   console.log('Concluída',width,height)
  }
 }finally{await browser.close()}
})()
