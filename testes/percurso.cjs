// Validação local com Playwright. Rode na pasta principal com NODE_PATH configurado.
const {chromium}=require('playwright-core'),fs=require('fs')
const {pathToFileURL}=require('url')
const path=require('path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'}),page=await browser.newPage({viewport:{width:960,height:600}})
 try{
 let errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,220))})
 await page.addInitScript(()=>{window.requestAnimationFrame=f=>window.advance=f;window.clockTime=0})
 await page.goto(pathToFileURL(path.resolve('index.html')).href,{timeout:90000})
 await page.evaluate(async()=>{await ready;advance(1)})
 const n=await page.evaluate(()=>roads.length),start=Date.now(),limit=Number(process.env.MINUTES||90)*60000
 let completed=0
 for(let k=0;k<n&&Date.now()-start<limit;k++){
  let i=(k*193)%n
  let r=await page.evaluate(({i,k})=>{
   let [name,line]=roads[i]
   let best=0,a,b
   for(let j=1;j<line.length;j++){
    let L=hypot(line[j][0]-line[j-1][0],line[j][1]-line[j-1][1]);if(L>best){a=line[j-1];b=line[j];best=L}
   }
   if(!best)return {skip:'zero'}
   reset();action=null;let heading=Math.atan2(b[1]-a[1],b[0]-a[0])
   yaw=heading+PI/2;camAngle=heading
   p.x=a[0]*.68+b[0]*.32;p.y=a[1]*.68+b[1]*.32;p.a=heading
   if(!free(p.x,p.y,10))return {skip:'boundary',name}
   let maxJump=0,maxFoot=-Infinity,minFoot=Infinity,total=0,invalid=0,dt=[.05,.03333,.01667][k%3]
   let old=vec(p.x,0,p.y)
   let sample=(duration,controls)=>{
    K=controls
    for(let t=0;t<duration;t+=dt){
     advance(clockTime+=dt*1000)
     let q=vec(p.x,0,p.y)
     maxJump=Math.max(maxJump,q.distanceTo(old)/8);old=q
     let foot=Math.min(...['L_Toe0','R_Toe0'].map(key=>lia.bones[key].getWorldPosition(vec()).y-lia.position.y))
     minFoot=Math.min(minFoot,foot);maxFoot=Math.max(maxFoot,foot)
     if(!Number.isFinite(foot)||!free(p.x,p.y,10))invalid++
     total++
    }
   }
   sample(.27,{});sample(1.25,{w:1});sample(.74,{w:1,shift:1});sample(.46,{w:1,d:1});sample(.42,{})
   if(k%4===0){
    v=fleet[0];v.x=p.x;v.y=p.y;v.a=heading;drive=true
    K={w:1}
    for(let j=0;j<24;j++){advance(clockTime+=dt*1000);total++}
    K={' ':1};for(let j=0;j<14;j++){advance(clockTime+=dt*1000);total++}
   }
   let mem=renderer.info.memory
   return {name,total,invalid,minFoot,maxFoot,maxJump,geo:mem.geometries,tex:mem.textures,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  },{i,k})
  fs.appendFileSync('testes/percurso.jsonl',JSON.stringify({k,i,elapsed:(Date.now()-start)/1000,...r,errors})+'\n')
  if(errors.length)throw Error(errors.join(';'))
  completed++
 }
 console.log({completed,n,seconds:(Date.now()-start)/1000})
 }finally{await browser.close()}
})()
