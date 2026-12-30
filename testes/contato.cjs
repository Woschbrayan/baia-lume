const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs')
const {pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1024,height:640}})
 let failures=[]
 page.on('pageerror',err=>failures.push(err.message))
 await page.addInitScript(()=>{window.requestAnimationFrame=f=>window.advance=f;window.clockTime=0})
 await page.goto(pathToFileURL(path.resolve('index.html')).href)
 await page.evaluate(async()=>{await ready;advance(clockTime+=40)})
 let results=[]
 for(let i=0;i<3;i++)for(let side of [-1,1])for(let angle=0;angle<4;angle++){
 const record=await page.evaluate(({i,side,angle})=>{
  reset();action=null
  v=fleet[i];v.a=angle*Math.PI/2+.11
  let initial=localPoint(0,3.5);p.x=initial.x;p.y=initial.y;p.a=v.a
  let base=blocks.length
  if(side===1)for(let j=-2;j<=2;j+=.1){let q=localPoint(-1.34,j);blocks.push([q.x-.5,q.y-.5,1,1])}
  const car=cars[i],door=car.doors[side===1?1:0],bones=lia.bones
  let distances={outer:[],inner:[],wheel:[],seat:[]},poses=0,failed=0
  let dt=[1/60,1/30,1/24,1/20][angle]
  function position(b){return b.getWorldPosition(vec())}
  function palm(k){return position(bones[k+'_Hand']).lerp(position(bones[k+'_Finger2']),.85)}
  for(let exit of [false,true]){
   onkeydown({key:'e'});onkeyup({key:'e'})
   if(action?.side!==side)throw Error('porta errada')
   do{
    advance(clockTime+=dt*1000);poses++
    if(!free(p.x,p.y,1))failed++
    if(action?.reach>.98){
     let inside=action.sit>.5
     let goal=door.localToWorld(inside?vec(-side*.197,.736,.72):vec(side*.074,.762,1.14))
     distances[inside?'inner':'outer'].push(palm(side>0?'R':'L').distanceTo(goal))
    }
   }while(action&&poses<1800)
   if(drive===exit)throw Error('estado errado')
   if(drive)for(let j=0;j<12;j++){
    advance(clockTime+=dt*1000)
    for(let f of [-1,1])distances.wheel.push(palm(f<0?'L':'R').distanceTo(car.steering.localToWorld(vec(f*.16,.042,0))))
    distances.seat.push(car.worldToLocal(position(bones.Pelvis)).y-.418)
   }
  }
  blocks.length=base
  const metric={}
  for(let k in distances){
   let a=distances[k].sort((a,b)=>a-b)
   metric[k]=[a[0],a[Math.floor(a.length*.5)],a.at(-1)].map(v=>Math.round(v*1000))
  }
  return {i,side,angle,poses,failed,metric}
 },{i,side,angle})
 results.push(record);console.log(record.i,record.side,record.angle,JSON.stringify(record.metric))
 }
 if(failures.length)throw Error(failures.join(';'))
 fs.writeFileSync('testes/contato.json',JSON.stringify(results,null,2))
 }finally{await browser.close()}
})()
