// Rocketbox: clipes em centímetros. +Z do esqueleto aponta para a frente.
const inverseQ=q=>q.clone().invert()
const smoothFactor=(speed,dt)=>1-Math.exp(-speed*dt)
const vec=(...a)=>new T.Vector3(...a)
const q4=()=>new T.Quaternion()
function fromB64(text){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text)
 let s=atob(text),bytes=new Uint8Array(s.length)
 for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
 return bytes
}
function makeFabric(maps,kind){
 let isSkin=kind==='head',isHair=kind==='opacity'
 let m=new T.MeshPhysicalMaterial({map:maps[isHair?'hair':kind+'_color'],roughness:isHair?.71:isSkin?.59:.8,metalness:0,normalMap:maps[kind+'_normal']||null,specularIntensityMap:maps[kind+'_specular']||null,specularIntensity:isSkin?.43:.24})
 if(isHair){m.alphaTest=.43;m.side=T.DoubleSide;m.alphaToCoverage=true}
 m.normalScale.set(.55,-.55)
 return m
}
function bindActor(unit,model,clips,player){
 unit.clear()
 const avatar=group(unit);avatar.rotation.y=PI;avatar.scale.setScalar(.01);avatar.add(model)
 let bones={}
 model.traverse(b=>{if(b.isBone)bones[b.name.replace('Bip01_','')]=b})
 const root=bones.Bip01,mixer=new T.AnimationMixer(model),actions={}
 for(let clip of clips)actions[clip.name.split('_')[1]]=mixer.clipAction(clip).play()
 if(player){
  let rest=T.AnimationClip.parse(benchMotion)
  rest.tracks=rest.tracks.filter(track=>model.getObjectByName(track.name.split('.')[0]))
  actions.chair=mixer.clipAction(rest).play().setEffectiveWeight(0)
 }
 const feet=['L','R'].map((key,i)=>({key,foot:bones[key+'_Foot'],toe:bones[key+'_Toe0'],shade:contact(unit,.26,.48),anchor:null}))
 const position=b=>b.getWorldPosition(vec())
 const local=b=>unit.worldToLocal(position(b))
 function aim(joint,end,target){
  let origin=position(joint),u=position(end).sub(origin).normalize(),v=target.clone().sub(origin).normalize()
  let diff=q4().setFromUnitVectors(u,v)
  let parent=joint.parent.getWorldQuaternion(q4())
  joint.quaternion.premultiply(inverseQ(parent).multiply(diff).multiply(parent)).normalize()
 }
 function bendJoint(start,mid,end,target,hint,weight=1){
  if(weight<.001)return
  let a=position(start),b=position(mid),c=position(end)
  let goal=c.clone().lerp(target,weight)
  let l=a.distanceTo(b),r=b.distanceTo(c),dir=goal.clone().sub(a)
  let d=T.MathUtils.clamp(dir.length(),abs(l-r)+.0002,l+r-.0002)
  dir.normalize()
  let along=(l*l-r*r+d*d)/(2*d),height=Math.sqrt(Math.max(0,l*l-along*along))
  let ortho=hint.clone().sub(a);ortho.addScaledVector(dir,-ortho.dot(dir)).normalize()
  let elbow=a.clone().addScaledVector(dir,along).addScaledVector(ortho,height)
  aim(start,mid,elbow);aim(mid,end,goal)
 }
 let stride=clips.find(c=>c.name.includes("walk")).name.startsWith("m_")?1.21404:1.45652;let phase=(people.indexOf(unit)+1)*.173%1,weight=0,fast=0,idleTime=(people.indexOf(unit)+1)*.819,lean=0
 let prevYaw=0
 const saved=new Map()
 const lids=[]
 const eyes=[]
 const digits=[]
 for(let side of ['L','R']){
  let eye=bones[side+'Eye']
  if(eye)eyes.push(eye)
  for(let suffix of ['Top','Bottom']){
   let lid=bones[side+'EyeBlink'+suffix]
   if(lid)lids.push({lid,x:lid.position.x,amount:suffix==='Top'?-1.04:.34})
  }
  for(let finger of [1,2,3,4])for(let segment of ['','1','2']){
   let b=bones[side+'_Finger'+finger+segment]
   if(b)digits.push({b,side,turn:segment==='1'?.65:segment==='2'?.38:.34})
  }
 }
 const temperament=(people.indexOf(unit)+1)*.763
 const blinkInterval=3.47+.69*sin(temperament)
 
 const gestures=gesturesFor(unit,bones,clips[0].name[0])
 const affected=[...gestures.mask,...eyes,...digits.map(item=>item.b),bones.Spine1,bones.Spine,bones.Head,bones.Spine2,...['L','R'].flatMap(k=>['Thigh','Calf','Foot','UpperArm','Forearm','Hand'].map(b=>bones[k+'_'+b]))]
 for(let bone of affected)saved.set(bone,bone.quaternion.clone())
 function preserveRotation(bone,worldQ){
  bone.quaternion.copy(bone.parent.getWorldQuaternion(q4()).invert()).multiply(worldQ)
 }
 function update(d,dt,running,seat=0,reach=0,side=-1,opening=0,carPose=false){
  let speed=dt>0?d/dt:0
  let moving=speed>.04&&!carPose
  let desired=unit.rotation.y
  if(!unit.hasHeading){prevYaw=desired;unit.hasHeading=true}
  let delta=Math.atan2(sin(desired-prevYaw),cos(desired-prevYaw))
  let angular=delta*smoothFactor(carPose?15:18,dt)
  prevYaw+=angular;unit.rotation.y=prevYaw
  lean+=((moving?T.MathUtils.clamp(delta,-1,1):0)-lean)*smoothFactor(9,dt)
  weight+=((moving?1:0)-weight)*smoothFactor(carPose?20:12,dt)
  fast+=((running?1:0)-fast)*smoothFactor(10,dt)
  idleTime+=dt
  phase=(phase+(moving?d/(stride+(2.12-stride)*fast):dt*weight*.84))%1
  let chair=player&&resting?resting.weight:0
  if(player){actions.chair.time=idleTime%actions.chair.getClip().duration;actions.chair.setEffectiveWeight(chair)}
  let w=weight*(1-seat)
  for(let [name,amount] of [['idle',1-w],['walk',w*(1-fast)],['run',w*fast]]){
   let a=actions[name],duration=a.getClip().duration
   a.time=name==='idle'?idleTime%duration:duration*phase
   a.setEffectiveWeight(amount*(1-chair))
  }
  for(let bone of affected)bone.quaternion.copy(saved.get(bone))
  mixer.update(0)
  for(let bone of affected)saved.get(bone).copy(bone.quaternion)
  gestures.step(dt,w,carPose||chair>.001)
  let blinkTime=(idleTime+temperament+.35)%blinkInterval
  let blink=ease(blinkTime/.082)*(1-ease((blinkTime-.086)/.109))
  for(let {lid,x,amount} of lids)lid.position.x=x+blink*amount
  for(let eye of eyes){
   eye.rotateX(.035*sin(idleTime*2.2+temperament)-lean*.09)
   eye.rotateZ(.026*sin(idleTime*1.29))
  }
  if(carPose||fast>.15)for(let {b,side:f,turn} of digits){
   let grip=Math.max(seat,side===(f==='L'?-1:1)?reach:0,.32*fast*w)
   b.rotateZ(grip*turn)
  }
  avatar.position.set(0,-.008,0)
  let fold=sin(PI*seat)
  avatar.position.y-=.51*seat+.12*fold+.052*reach*(1-seat)+.045*chair
  avatar.rotation.x=.07*fast*weight+.26*fold-.078*seat
  avatar.rotation.z=.068*lean+side*.115*reach*opening*seat
  bones.Head.rotateX(.064*lean)
  bones.Head.rotateY(.053*sin(idleTime*1.92)*(1-weight))
  bones.Spine2.rotateY(.105*lean+.11*side*reach)
  bones.Spine2.rotateX(.15*reach*(1-seat))
  unit.updateMatrixWorld(true)
  if(chair>0)bones.Spine2.rotateZ(.38*sin(PI*chair))
  if(carPose&&fold>.001){
   let sternum=position(bones.Neck)
   let duck=unit.localToWorld(vec(0,sternum.y-unit.position.y-.13,-.44))
   aim(bones.Spine1,bones.Neck,sternum.lerp(duck,fold*.67))
  }
  let grip
  if(player&&carPose&&reach>.001){
   let door=cars[fleet.indexOf(v)].doors[side>0?1:0]
   grip=door.localToWorld(seat>.5?vec(-side*.197,.736,.72):vec(side*.074,.762,1.14))
   let shoulder=bones[side>0?'R_UpperArm':'L_UpperArm']
   let need=grip.distanceTo(position(shoulder))-.575
   let spine=bones.Spine1
   let end=position(bones.Neck),dir=grip.clone().sub(position(shoulder)).normalize()
   let target=end.clone().addScaledVector(dir,Math.min(seat>.5?.33:.355,Math.max(0,need)*1.24)*reach)
   aim(spine,bones.Neck,target)
   if(seat<.5){
    // Leva o peso do corpo na direção da maçaneta, preservando as solas.
    let axis=grip.clone().sub(position(shoulder))
    let length=axis.length()
    let transfer=Math.max(0,Math.min(.155,length-.545))*reach
    let localShift=axis.normalize().multiplyScalar(transfer).applyQuaternion(unit.quaternion.clone().invert())
    avatar.position.add(localShift)
    unit.updateMatrixWorld(true)
   }
  }
  for(let leg of feet){
   let {key,foot,toe,shade}=leg
   let footQ=foot.getWorldQuaternion(q4()),footLocal=local(foot),toeLocal=local(toe)
   let sideSign=key==='L'?-1:1
   let low=Math.min(footLocal.y-.092,toeLocal.y-.012)
   let groundTarget=position(foot)
   if(player&&!carPose&&moving&&low<.029&&abs(delta)<.16){
    // Quando o calcanhar sai do chão, o apoio passa para a ponta do pé.
    let pivot=toeLocal.y<.039?'toe':'heel'
    let contactPoint=pivot==='toe'?position(toe):groundTarget.clone()
    if(!leg.anchor||leg.anchor.kind!==pivot)leg.anchor={kind:pivot,point:contactPoint.clone()}
    let correction=leg.anchor.point.clone().sub(contactPoint)
    correction.y=0
    if(correction.length()<.17){
     groundTarget.addScaledVector(correction,.988)
    }else leg.anchor=null
   }else leg.anchor=null
   groundTarget.y=Math.max(groundTarget.y,position(foot).y-Math.min(0,low))
   let onboard=0
   if(player&&carPose){
    let first=sideSign!==side
    let step=ease((opening-(first?.32:.04))/.66)
    let place=localPoint(side*(1.45+.54*step)+sideSign*.106,.6-.51*step+(first?-.12:.12))
    let footHeight=.105+.07*sin(PI*step)
    let planted=vec(place.x/8,unit.position.y+footHeight,place.y/8)
    let inSeat=seat>.5
    onboard=ease((seat-(first?.05:.41))/(first?.65:.57))
    if(inSeat||seat>.001||opening>.001||reach>.001){
     let wheelSide=side===1?.41-.82*(action?.slide??1):-.41
     let dest=localPoint(wheelSide+sideSign*.115,-.51)
     let pos=vec(dest.x/8,unit.position.y+.36,dest.y/8)
     planted.lerp(pos,onboard)
     planted.y+=.19*sin(onboard*PI)
     groundTarget.lerp(planted,Math.max(ease(seat*7),ease(opening*7),reach))
    }
   }
   if(chair>.001){
    let goal=unit.localToWorld(vec(sideSign*.117,.109,-.07-.46*chair))
    groundTarget.lerp(goal,ease(chair*3))
   }
   if(player&&(carPose||low<0||leg.anchor||chair>.001)){
    let pole=unit.localToWorld(vec(sideSign*.145,.56,-1.05))
    bendJoint(bones[key+'_Thigh'],bones[key+'_Calf'],foot,groundTarget,pole)
    preserveRotation(foot,footQ)
    if(onboard>.1){
     let point=position(foot),toes=position(toe)
     let pedal=unit.localToWorld(vec(sideSign*.105,.308,-.86))
     aim(foot,toe,toes.lerp(pedal,onboard))
    }
   }
   shade.position.set(footLocal.x,.009,(footLocal.z+toeLocal.z)/2)
   shade.visible=seat<.2
   if(player&&carPose){
    let arm=bones[key+'_UpperArm'],elbow=bones[key+'_Forearm'],hand=bones[key+'_Hand']
    let car=cars[fleet.indexOf(v)]
    let target=car.steering.localToWorld(vec(sideSign*.16,.042,.072))
    if(side>0&&action)target=unit.localToWorld(vec(sideSign*.18,.66,-.28)).lerp(target,action.slide||0)
    let portion=seat
    if(side===sideSign&&reach>.001){
     let handle=grip.clone().addScaledVector(position(arm).sub(grip).normalize(),.08)
     target.lerp(handle,reach);portion=Math.max(portion,reach)
    }
    bendJoint(arm,elbow,hand,target,unit.localToWorld(vec(sideSign*.52,.38,-.18)),portion)
    if(portion>.1){
     let knuckle=bones[key+'_Finger2'],palm=position(knuckle)
     let goal=sideSign===side&&grip?grip:car.steering.localToWorld(vec(sideSign*.16,.042,-.014))
     if(side>0&&action?.slide<.8&&!(sideSign===side&&grip))goal=palm
     aim(hand,knuckle,palm.lerp(goal,portion*.8))
    }
   }
  }
 }
 unit.step=(d,dt,r)=>{unit.dt=dt;update(player&&resting?.weight?0:d,dt,r)}
 unit.pose=(s,r,f,o,dt)=>update(0,dt||1/60,false,s,r,f,o,true)
 unit.avatar=avatar
 unit.bones=bones
}
async function loadAdult(data,slot){
 const player=slot===0
 const maps={},loader=new T.TextureLoader()
 const assets=Object.entries(data).filter(([k])=>k!=='model')
 await Promise.all(assets.map(async([k,b])=>{
  let image=await loader.loadAsync('data:image/'+(k==='hair'?'png':'jpeg')+';base64,'+b)
  if(k.endsWith('color')||k==='hair')image.colorSpace=T.SRGBColorSpace
  image.anisotropy=4
  maps[k]=image
 }))
 let gltf=await new Loader().parseAsync(fromB64(data.model).buffer,'')
 gltf.scene.traverse(b=>{
  if(!b.isMesh)return
  b.material=makeFabric(maps,b.material.name.split('_').at(-1))
  b.castShadow=b.receiveShadow=true;b.frustumCulled=false
 })
 if(player)bindActor(lia,gltf.scene,gltf.animations,true)
 people.forEach((unit,i)=>{
  if(i%4!==slot)return
  let pedestrian=cloneRig(gltf.scene)
  pedestrian.traverse(o=>{
   if(o.isMesh&&o.material.map===maps.body_color){
    o.material=o.material.clone()
    o.material.color.setHex([0xafbcbb,0x859cbd,0xe0b08c,0x83b995,0xb2a2a0,0xb1b1a2][(i>>1)%6])
   }
  })
  bindActor(unit,pedestrian,gltf.animations,false)
 })
}
let ready=Promise.all([loadAdult(bodyAssets,0),loadAdult(manAssets,1),loadAdult(f005Assets,2),loadAdult(m006Assets,3)]).catch(err=>{console.error(err);feedback('Não foi possível carregar a personagem')}).finally(()=>{loading.remove();requestAnimationFrame(frame)})
