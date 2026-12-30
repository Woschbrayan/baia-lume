// Mistura só do tronco e braços, mantendo o ciclo das pernas.
function gesturesFor(unit,bones,sex){
 const choices=['look','touch','look','waiting']
 let current=null,quiet=0,count=0,reply=0
 let mask=new Set()
 let layers={}
 for(let name of ['wave','look','touch','waiting']){
  let clip=actions3D[sex+name]
  let paths=clip.tracks.filter(([id])=>bones[id]).map(([id,times,values])=>{
   let track=new T.QuaternionKeyframeTrack(id+'.quaternion',times.map(t=>t/1000),values.map(x=>x/32766))
   mask.add(bones[id])
   return {bone:bones[id],curve:track.createInterpolant()}
  })
  layers[name]={paths,duration:clip.duration}
 }
 unit.wave=(delay=0)=>{current={name:'wave',t:-delay};quiet=0;reply=delay}
 unit.signaling=()=>current?.name==='wave'
 const q=new T.Quaternion()
 function step(dt,w,carPose){
  if(carPose){current=null;quiet=0;return}
  if(w>.12)quiet=0
  else quiet+=dt
  if(!current&&quiet>4.3+(people.indexOf(unit)+1)%4){
   current={name:choices[count++%choices.length],t:0};quiet=0
  }
  if(!current)return
  current.t+=dt
  let {name,t}=current,{duration,paths}=layers[name]
  if(t>duration||(name!=='wave'&&w>.84)){current=null;quiet=0;return}
  if(t<=0)return
  let blend=ease(t/.39)*ease((duration-t)/.48)*(name==='wave'?1-.4*w:1-w)
  for(let {bone,curve} of paths){
   q.fromArray(curve.evaluate(t)).normalize()
   bone.quaternion.slerp(q,blend)
  }
 }
 return {mask,step}
}
function greet(){
 if(drive||action||map||!lia.wave||lia.signaling())return
 lia.wave()
 let nearest=people.filter(m=>m.visible&&m.wave).sort((a,b)=>a.position.distanceTo(lia.position)-b.position.distanceTo(lia.position))[0]
 if(nearest&&nearest.position.distanceTo(lia.position)<12)nearest.wave(.75)
}
