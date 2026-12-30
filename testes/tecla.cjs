const {chromium}=require('playwright-core'),fs=require('fs');
(async()=>{let b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1100,height:680}});p.on('pageerror',console.error)
await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.next=f;window.time=0})
await p.goto(require('node:url').pathToFileURL(process.cwd()+'/index.html').href)
await p.evaluate(async()=>{await ready})
await p.evaluate(()=>{
let t=0,sim=n=>{for(let i=0;i<n;i++)tick(.01)},key=()=>onkeydown({key:'e'}),up=()=>onkeyup({key:'e'})
for(let i=0;i<3;i++){
 reset();p.x=fleet[i].x;p.y=-285;sim(1)
 key();sim(810);key();sim(400)
 if(!drive||v!==fleet[i]||action)throw Error('held')
 up();K.w=1;sim(22);delete K.w;key();up();if(action)throw Error('moving')
 K[' ']=1;sim(40);delete K[' ']
 let size=blocks.length
 blocks.push([v.x-24,v.y+10,48,3],[v.x-24,v.y-13,48,3]);key();up()
 if(action||!drive)throw Error('blocked exit')
 blocks.length=size
 key();up();sim(400)
 if(drive||action||!walkingClear(p))throw Error('exit')
}
})
console.log('3 carros OK');await b.close()})()
