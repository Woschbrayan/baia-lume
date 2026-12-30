// Áudio sintetizado sob demanda, sem gravações externas.
const audioCity=(()=>{
 let ctx,enabled=false,main,out,engineTone,osc,noise,foot=0,lastSeat=false,lastSide=0,lastStage=0,lastOpen=0,rainGain
 function init(){
  ctx=new AudioContext()
  main=ctx.createGain();main.gain.value=.22
  const guard=ctx.createDynamicsCompressor()
  main.connect(guard).connect(ctx.destination)
  out=ctx.createBiquadFilter();out.type='lowpass';out.frequency.value=720
  engineTone=ctx.createGain();engineTone.gain.value=0;engineTone.connect(out).connect(main)
  osc=[1,2,3.02,4.007].map((ratio,i)=>{
   let voice=ctx.createOscillator(),vol=ctx.createGain()
   voice.type=i===2?'triangle':'sine';vol.gain.value=[.43,.25,.16,.1][i]
   voice.connect(vol).connect(engineTone);voice.start()
   return {voice,ratio}
  })
  noise=ctx.createBuffer(1,ctx.sampleRate*.6,ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
  let drizzle=ctx.createBufferSource(),cloud=ctx.createBiquadFilter()
  rainGain=ctx.createGain();rainGain.gain.value=0
  cloud.type='lowpass';cloud.frequency.value=3700;drizzle.buffer=noise;drizzle.loop=true
  drizzle.connect(cloud).connect(rainGain).connect(main);drizzle.start()
 }
 function note(hz,end,duration,gain,delay=0,rough=false){
  if(!enabled||ctx.state!=='running')return
  let start=ctx.currentTime+delay,source=rough?ctx.createBufferSource():ctx.createOscillator()
  let filter=ctx.createBiquadFilter(),env=ctx.createGain()
  source.connect(filter).connect(env).connect(main)
  if(rough)source.buffer=noise
  else{source.type='sine';source.frequency.setValueAtTime(hz,start);source.frequency.exponentialRampToValueAtTime(end,start+duration)}
  filter.type='lowpass';filter.frequency.value=rough?hz:4200
  env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(gain,start+.009)
  env.gain.exponentialRampToValueAtTime(.0001,start+duration)
  source.start(start);source.stop(start+duration+.01)
 }
 function toggle(){
  if(!ctx)init()
  enabled=!enabled
  if(enabled){ctx.resume();main.gain.setTargetAtTime(.22,ctx.currentTime,.02)}
  else main.gain.setTargetAtTime(0,ctx.currentTime,.016)
  feedback(enabled?'Som ligado':'Som desligado')
 }
 function update(dt,distance){
  if(!enabled||!ctx)return
  if(info.open||document.hidden){pause();return}
  const speed=abs(v.s)*.45,gear=speed<32?0:speed<69?1:speed<104?2:3
  const f=32+Math.max(0,speed-gear*30)*1.45
  let now=ctx.currentTime;rainGain.gain.setTargetAtTime(wet.value*(drive?.074:.125),now,.15)
  for(let {voice,ratio} of osc)voice.frequency.setTargetAtTime(f*ratio,now,.092)
  engineTone.gain.setTargetAtTime(drive&&!info.open&&!map?.2+speed*.0016:0,now,.08)
  out.frequency.setTargetAtTime(250+speed*4,now,.12)
  if(!drive&&!action&&distance<.5){
   foot+=distance
   let step=K.shift?1.06:.73
   if(foot>=step){
    foot%=step
    note(148,48,.112,.26);note(1000+Math.random()*500,0,.145,.26,.008,true)
   }
  }
  let openness=action?.open||0
  if(lastOpen<.18&&openness>=.18){note(680,0,.113,.47,0,true);note(241,124,.18,.2)}
  if(lastOpen>.08&&openness<=.08){note(120,41,.34,.62);note(1150,0,.165,.48,.025,true)}
  if(drive&&!lastSeat)note(42,118,.45,.26)
  if(stage>lastStage){note(587,587,.31,.26);note(880,880,.45,.21,.15)}
  lastStage=stage;lastOpen=openness;lastSeat=drive
 }
 function pause(){if(ctx){engineTone.gain.setTargetAtTime(0,ctx.currentTime,.03);rainGain.gain.setTargetAtTime(0,ctx.currentTime,.03)}}
 window.addEventListener('blur',pause)
 return {toggle,update,pause}
})()
