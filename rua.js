const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.08,440),renderer=new T.WebGLRenderer({canvas:view,antialias:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
scene.background=new T.Color(0x99cfee);scene.fog=new T.FogExp2(0xcde0e5,.008)
const sun=new T.DirectionalLight(0xffe0b4,2.45)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-50,right:50,bottom:-50,top:50,far:210})
sun.shadow.normalBias=.035
scene.add(sun,sun.target,new T.HemisphereLight(0xfff5ec,0xc0ced8,1.65))
// Céu e reflexos gerados localmente
let sky=document.createElement('canvas');sky.width=1024;sky.height=512
let sc=sky.getContext('2d'),horizon=sc.createLinearGradient(0,0,0,512)
for(let [pos,col] of [[0,'#4385c0'],[.48,'#e2f0f6'],[.51,'#606764'],[1,'#403c39']])horizon.addColorStop(pos,col)
sc.fillStyle=horizon;sc.fillRect(0,0,1024,512)
let skyMap=new T.CanvasTexture(sky);skyMap.mapping=T.EquirectangularReflectionMapping;skyMap.colorSpace=T.SRGBColorSpace
scene.background=skyMap;scene.environment=skyMap;scene.environmentIntensity=.38
let cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7),cone=new T.ConeGeometry(1,1,10),mat=new T.MeshStandardMaterial({roughness:.85}),dummy=new T.Object3D(),batch,world=new T.Group(),camAngle=-PI/2
scene.add(world)
const photoMaps=['asphalt_02','concrete_pavement_02','red_brick_03'].map(name=>{
 let t=new T.TextureLoader().load('data:image/jpeg;base64,'+sharedMaps[name+'Diffuse.jpg'])
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;return t
})
const hdrData=new HDRLoader().parse(Uint8Array.from(atob(sharedMaps['light.hdr']),s=>s.charCodeAt(0)).buffer)
const lightMap=new T.DataTexture(hdrData.data,hdrData.width,hdrData.height,T.RGBAFormat,hdrData.type)
lightMap.mapping=T.EquirectangularReflectionMapping;lightMap.flipY=true;lightMap.needsUpdate=true
scene.environment=lightMap;scene.environmentIntensity=.52
const glow={amount:{value:0}}
mat.onBeforeCompile=shader=>{
shader.uniforms.dusk=glow.amount;shader.uniforms.wet=wet
shader.uniforms.asphaltMap={value:photoMaps[0]};shader.uniforms.tileMap={value:photoMaps[1]};shader.uniforms.brickMap={value:photoMaps[2]}
shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n site=(instanceMatrix*vec4(position,1.)).xyz;')
shader.fragmentShader='uniform float dusk,wet;uniform sampler2D asphaltMap,tileMap,brickMap; varying vec3 site;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
if(abs(site.y-.0825)<.001)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(asphaltMap,site.xz*.22).rgb,.65);
if(abs(site.y-.04)<.001||abs(site.y-.05)<.001)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(tileMap,site.xz*.35).rgb,.72);
if(site.y>.2&&diffuseColor.r>.52&&diffuseColor.g<.64){
vec3 wall=texture2D(brickMap,vec2(site.x+site.z,site.y)*.32).rgb;
diffuseColor.rgb=mix(diffuseColor.rgb,wall,.65);}
if(site.y>1.2&&distance(diffuseColor.rgb,vec3(.03434,.08866,.13843))<.012){
 vec3 cell=floor(site/vec3(3.6,3.,3.6));
 float choice=fract(sin(dot(cell,vec3(11.71,31.57,53.69)))*43827.);
 float fade=smoothstep(.23,.85,dusk)*step(.52,choice);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.18,.64,.26),fade);
}
if(site.y>.03&&site.y<.1)diffuseColor.rgb*=1.-.37*wet;
vec3 q=fract(floor(site*64.)*.1031);
q+=dot(q,q.yzx+33.33);
float grain=fract((q.x+q.y)*q.z);
diffuseColor.rgb*=.91+.18*grain;
if(site.y<.11)diffuseColor.rgb*=.89+.18*grain+.045*sin(site.x*.84+sin(site.z));
`)
shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 if(site.y>.03&&site.y<.1){
  float pool=.46+.18*sin(site.x*.9+sin(site.z*2.))+.27*sin(site.z*1.73+sin(site.x*.63));
  roughnessFactor=mix(roughnessFactor,.13+.24*pool,wet);
 }`)
}
function put(shape,x,y,z,w,h,d,color,a=0,parent){
let m=parent?new T.Mesh(shape,new T.MeshStandardMaterial({color})):dummy
m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(0,a,0)
if(parent){parent.add(m);m.castShadow=m.receiveShadow=true;return m}
m.updateMatrix();batch.get(shape).push([m.matrix.clone(),new T.Color(color)])
}
const box=(...a)=>put(cube,...a),orb=(...a)=>put(ball,...a)
function group(parent=scene){let m=new T.Group();parent.add(m);return m}
const dark=0x222d36,glass=0x345468,cream=0xffedcb
function board(x,y,z,str,w,a=0){
let el=document.createElement('canvas');el.width=1024;el.height=128
let ctx=el.getContext('2d');ctx.fillStyle='#125055';ctx.fillRect(0,0,1024,128);ctx.fillStyle='white';ctx.font='bold 75px Arial';ctx.textAlign='center';ctx.fillText(str,512,90,975)
let tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace
let m=new T.Mesh(new T.PlaneGeometry(w,w/8),new T.MeshBasicMaterial({map:tex}));scene.add(m);m.position.set(x,y,z);m.rotation.y=a
}
board(0,5,-18.2,'TERMINAL SANTA CÂNDIDA',16,PI)
board(-22,3.8,-46,'Av. Mal. Mascarenhas de Moraes',8)
board(-54,4,-91,'Av. Paraná',6,.7)
board(160,3.8,-282,'R. Padre João Wislinski',7)
board(165,5,-269,'PARÓQUIA SANTA CÂNDIDA',13,PI)
let lines=[]
for(let [n,l] of roads)for(let i=1;i<l.length;i++){
let [a,b]=l[i-1],[x,y]=l[i],L=hypot(x-a,y-b)/8
lines.push([(a+x)/16,(b+y)/16,L,Math.atan2(a-x,b-y),n.startsWith('AVENIDA')?14:9])
}
let cx=1e5,cz=0
function rebuild(X,Z){
cx=X;cz=Z
for(let m of world.children)m.dispose()
world.clear();batch=new Map([[cube,[]],[ball,[]],[cone,[]],[roof,[]],[trunk,[]],[foliage,[]]])
box(X,-.22,Z,700,.35,700,0x789451)
for(let [x,z,l,a,w] of lines){
if(hypot(x-X,z-Z)>205+l/2)continue
box(x,0,z,w+4,.08,l+1,0xbcb8aa,a)
box(x,.055,z,w,.055,l+.6,0x454954,a)
for(let k=-l/2+3;k<l/2;k+=6)box(x+sin(a)*k,.092,z+cos(a)*k,.13,.01,3,0xffce62,a)
for(let k=-l/2+2;k<l/2;k+=5)for(let f of [-1,1])box(x+sin(a)*k+cos(a)*f*(w/2-.3),.09,z+cos(a)*k-sin(a)*f*(w/2-.3),.1,.01,5,0xe9dfc6,a)
}
const pine=araucaria
lots.forEach(([u,v],i)=>{
let x=u/8,z=v/8;if(hypot(x-X,z-Z)>185)return
if(i%5===0){pine(x,z,11);pine(x+5,z+3,7);return}
let h=3.6+(i%3)*3+(i%17===0?12:0)
box(x,h/2,z,14,h,13.4,[0xe4ba88,0x97b6b1,0xf5dec1,0xd98965,0xacc6dc,0xf6f1de,0xdba550][i%7])
box(x,h,z,14.6,.42,14.2,0x874c39)
if(h<8)put(roof,x,h+.2,z,7.45,2.1,7.05,0xac543b);facade(x,z,h,i)
for(let y=1.85;y<h;y+=3){
for(let j of [-4.6,0,4.6]){
box(x+j,y,z,2.5,1.65,13.52,glass)
box(x,y,z+j,14.12,1.65,2.3,glass)
box(x+j,y,z,.12,1.65,13.6,cream)
}
box(x,y-1,z,14.4,.17,13.9,cream)
}
box(x,1.4,z,1.5,2.8,13.7,dark)
if(i%3)pine(x+8,z+6,7+i%6)
})
for(let [x,z] of [[-22,-46],[-54,-91],[160,-282]])box(x,2,z-.1,.15,4,.15,dark)
box(0,0,-21,65,.1,25,0xaba69d);box(165,0,-274,45,.1,14,0xc4ac91);for(let i=-15;i<=15;i++)box(i*2,.055,-22,.035,.01,23,0x898680)
for(let i=-3;i<=3;i++){
let xx=i*13
box(xx,3.6,-49,.14,7.2,.14,0x555a56);box(xx,7.2,-47.7,.13,.14,2.7,dark);box(xx,7.1,-46.4,.44,.19,.85,0xbebdb7)
if(i!==0)pine(xx,-52,7+i%3)
}
for(let i=-3;i<=3;i++){
box(i*5,2.2,-17,.32,4.4,.32,dark)
box(i*5,2,-16.8,4.9,3.8,.1,glass)
}
box(0,4.35,-5,35,.42,26,0xb9c6bf)
for(let x of [-10,7]){
box(x,1.65,-14,12,3,2.6,0xc32626)
box(x,2.15,-14,12.05,1.22,2.67,dark)
for(let i=-5;i<=5;i+=2)box(x+i,2.15,-14,.11,1.22,2.7,0x85888a)
for(let j of [-4,4])orb(x+j,.61,-14,.61,.61,1.42,dark)
}
box(165,5,-254,21,10,29,cream);box(165,2,-268.6,4,4,.3,0x63392a)
for(let x of [157,173]){
box(x,8,-266,4,16,5,0xffd399);put(cone,x,19,-266,3.2,6,3.2,0x317267)
box(x,12,-268.6,1.8,3,.2,glass);box(x,22,-266,.17,3,.17,dark);box(x,22.5,-266,1.5,.17,.17,dark)
}
for(let i=0;i<12;i++)pine(-39+i*6,-6,10+i%4)
finishLandmarks();for(let [shape,items] of batch){if(!items.length)continue
let m=new T.InstancedMesh(shape,mat,items.length)
items.forEach(([q,c],i)=>{m.setMatrixAt(i,q);m.setColorAt(i,c)})
m.castShadow=m.receiveShadow=true;world.add(m)
}
}
let lia=person(0x067974,0x301e19),cars=[0,1,2].map(vehicle),people=Array.from({length:24},(_,i)=>person([0xa84932,0x516992,0xcf9235,0x496342][i%4],i%3?0x2a1a15:0x573322,i))
let zoom=1
onwheel=e=>{if(map&&!info.open){atlas.zoom(e);return}if(!info.open&&!map)zoom=Math.max(.35,Math.min(1.6,zoom+e.deltaY*.001))}
function ground(x,z){
 if(abs(x)<32&&abs(z+21)<12.5||abs(x-165)<22&&abs(z+274)<7)return .051
 let y=-.045
 for(let [a,b,l,r,w] of lines){
 if(abs(x-a)+abs(z-b)>l+24)continue
 let d=abs((x-a)*cos(r)-(z-b)*sin(r))
 if(abs((x-a)*sin(r)+(z-b)*cos(r))<l/2+.5){
 if(d<w/2)return .084
 if(d<w/2+2)y=.042
 }}
 return y
}
let beacon=new T.Mesh(new T.TorusGeometry(2.7,.13,8,48),new T.MeshBasicMaterial({color:0xffc026}));scene.add(beacon);beacon.rotation.x=PI/2
let gem=new T.Mesh(new T.OctahedronGeometry(.65),beacon.material);scene.add(gem)
function render3(o,target,t,dt){
let x=o.x/8,z=o.y/8
if(hypot(x-cx,z-cz)>68)rebuild(x,z)
if(view.width!==innerWidth||view.height!==innerHeight){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
fleet.forEach((vehicle,i)=>{
 let car=cars[i],x=vehicle.x/8,z=vehicle.y/8
 car.doors.forEach((door,j)=>door.rotation.y=vehicle===v&&action?.side===2*j-1?action.side*(action.open||0)*1.04:0);car.position.set(x,ground(x,z),z);car.rotation.y=-vehicle.a-PI/2
 let dir=drive&&vehicle===v?((K.a||K.arrowleft||padKeys.a||0)-(K.d||K.arrowright||padKeys.d||0)):0
 car.steering.rotation.z+=(dir*.62-car.steering.rotation.z)*(1-Math.exp(-dt*9))
 car.stops[0].material.emissiveIntensity=vehicle===v&&drive&&(K[' ']||padKeys[' ']||vehicle.s>0&&(K.s||K.arrowdown))?2.35:.06
 car.front[0].material.emissiveIntensity=vehicle===v&&drive?.74:.054
 for(let wheel of car.wheels){
  wheel.rotation.order='YXZ'
  wheel.rotation.x-=vehicle.s*dt/2.8
  if(wheel.position.z<0)wheel.rotation.y=car.steering.rotation.z*.54
 }
})
let moved=hypot(p.x/8-lia.position.x,p.y/8-lia.position.z)
audioCity.update(dt,moved);lia.visible=true;lia.position.set(p.x/8,ground(p.x/8,p.y/8),p.y/8);lia.rotation.y=-p.a-PI/2
if(drive||action?.sit!==undefined){
 if(!action){let q=localPoint(-.41,.12);lia.position.set(q.x/8,ground(v.x/8,v.y/8),q.y/8);lia.rotation.y=-v.a-PI/2}
 lia.pose(action?.sit??1,action?.reach||0,action?.side||-1,action?.open||0,dt)
}else lia.step(moved>1?0:moved,dt,K.shift||padKeys.shift)
updateWalkers(t,dt,x,z)
beacon.visible=gem.visible=!!target
if(target){beacon.position.set(target.x/8,.18,target.y/8);gem.position.set(target.x/8,2.5+sin(t*.003)*.28,target.y/8);gem.rotation.y=t*.002}
sun.target.position.set(x,0,z);illuminate(dt,x,z);shower(t,dt,x,z)
if(!drive)orbitYaw=0
if(drive&&abs(v.s)>9&&performance.now()-lastDrag>1300)orbitYaw*=Math.exp(-4*dt)
let a=action?.sit!==undefined?v.a-action.side*1.25:drive?v.a+orbitYaw:yaw-PI/2
camAngle+=Math.atan2(sin(a-camAngle),cos(a-camAngle))*Math.min(1,dt*9)
let close=cameraMode===1&&!action,wide=cameraMode===2&&!action
let ideal=(drive?(close?5.95:wide?11:8):(close?2.18:wide?6.4:4.35))*zoom
let distance=Math.max(drive?3.45:.63,ideal)
camera.fov+=((close?47:wide?70:62)+(drive?abs(v.s)*.017:0)-camera.fov)*(1-Math.exp(-dt*7))
camera.updateProjectionMatrix()
let d=distance
for(let j=.48;j<d;j+=.22){
 if(blocked((x-cos(camAngle)*j)*8,(z-sin(camAngle)*j)*8,2,true)){d=Math.max(.43,j-.28);break}
}
let eyeLevel=drive?1+2.5*zoom:close?1.61:1.39+Math.min(zoom*.83,d*.22)
let eyeY=Math.max(.42,eyeLevel+pitchView*d)
let shoulder=close&&!drive?.18*zoom:0
camera.position.set(x-cos(camAngle)*d-sin(camAngle)*shoulder,eyeY,z-sin(camAngle)*d+cos(camAngle)*shoulder)
let focus=(drive?.93:close?1.49:1.04)-.32*(resting?.weight||0)
camera.lookAt(x+cos(camAngle)*zoom,focus,z+sin(camAngle)*zoom)
renderer.render(scene,camera)
}
