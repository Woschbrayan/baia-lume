// Perfil da aplicação em tempo real, sem modificar o relógio do navegador.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path')
const {pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'}),page=await browser.newPage({viewport:{width:1280,height:720}})
 try{
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))})
 await page.goto(pathToFileURL(path.resolve('index.html')).href,{timeout:90000})
 await page.evaluate(async()=>{await ready})
 const start=Date.now(),n=await page.evaluate(()=>roads.length)
 for(let k=0;k<n&&Date.now()<Number(process.env.STOP_TIME);k++){
  const r=await page.evaluate(async k=>{
   let i=k*193%roads.length
   let [name,line]=roads[i],a,b,longest=0
   for(let j=1;j<line.length;j++){
    let L=hypot(line[j][0]-line[j-1][0],line[j][1]-line[j-1][1])
    if(L>longest){a=line[j-1];b=line[j];longest=L}
   }
   if(!a)return {i,name,skip:'sem segmento'}
   reset();action=null
   let heading=Math.atan2(b[1]-a[1],b[0]-a[0])
   yaw=heading+Math.PI/2;camAngle=heading;p.a=heading
   p.x=.7*a[0]+.3*b[0];p.y=.7*a[1]+.3*b[1]
   if(!free(p.x,p.y,10))return {i,name,skip:'limite'}
   let frames=[],lastT=performance.now(),minFoot=2,maxFoot=-2,minY=2,loss=false,collisions=0
   function animate(keys,ms){
    K=keys
    let start=performance.now()
    return new Promise(resolve=>{
     function post(t){
      if(t>lastT)frames.push(t-lastT)
      lastT=t
      let feet=['L_Toe0','R_Toe0'].map(key=>lia.bones[key].getWorldPosition(vec()).y-lia.position.y)
      minFoot=Math.min(minFoot,...feet);maxFoot=Math.max(maxFoot,Math.min(...feet))
      minY=Math.min(minY,lia.position.y)
      if(renderer.getContext().isContextLost())loss=true
      if(!drive&&!free(p.x,p.y,10))collisions++
      if(t-start>=ms||loss)resolve()
      else requestAnimationFrame(post)
     }
     requestAnimationFrame(post)
    })
   }
   await animate({},370);await animate({w:1},1540);await animate({w:1,shift:1},1250)
   await animate({w:1,a:1},540);await animate({d:1},420);await animate({},780)
   if(k%3===0&&free(p.x,p.y,24)){
    drive=true;v=fleet[0];v.x=p.x;v.y=p.y;v.a=heading
    await animate({w:1},1300);await animate({' ':1},720)
   }else{
    yaw+=Math.PI;await animate({w:1},950);await animate({},640)
   }
   frames.sort((x,y)=>x-y)
   return {i,name,frames:frames.length,p50:frames[Math.floor(frames.length*.5)],p95:frames[Math.floor(frames.length*.95)],max:frames.at(-1),minFoot,maxFoot,minY,loss,collisions,mem:{...renderer.info.memory},triangles:renderer.info.render.triangles}
  },k)
  fs.appendFileSync('testes/estabilidade.jsonl',JSON.stringify({k,...r,elapsed:Math.round((Date.now()-start)/1000),errors})+'\n')
  if(errors.length||r.loss||r.minFoot===null)throw Error(JSON.stringify({errors,r}))
 }
 }finally{await browser.close()}
})()
