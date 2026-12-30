// Detalhes urbanos originais, gerados só nas proximidades da câmera.
const trunk=new T.CylinderGeometry(.74,1,1,8)
const foliage=new T.IcosahedronGeometry(1,1)
const roof=new T.BufferGeometry()
{
 let corners=[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-.45,1,0],[.45,1,0]]
 let faces=[0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,0,3,4]
 roof.setAttribute('position',new T.Float32BufferAttribute(faces.flatMap(i=>corners[i]),3))
 roof.computeVertexNormals()
}
function branch(a,b,r,col){
 let v=new T.Vector3(...a),w=new T.Vector3(...b)
 dummy.position.copy(v).lerp(w,.5);dummy.scale.set(r,v.distanceTo(w),r)
 dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize())
 dummy.updateMatrix();batch.get(trunk).push([dummy.matrix.clone(),new T.Color(col)])
}
function araucaria(x,z,h){
 let near=hypot(x-cx,z-cz)<105,seed=x*.38+z*1.27
 if(!near&&hypot(x-cx,z-cz)>215)return
 branch([x,0,z],[x,h,z],.195,0x61493f)
 const count=near?19:6
 for(let i=0;i<count;i++){
  let a=seed+i*2.39996,k=i/count,r=(.75+2.88*Math.sqrt(k))*(1+.11*sin(i*17+x))
  let u=x+cos(a)*r,w=z+sin(a)*r,y=h-.27-k*2.2+.28*sin(i*4)
  if(near){
   let joint=[x+.61*(u-x),y-.68,z+.61*(w-z)]
   branch([x,y-1.1,z],joint,.081,0x524439);branch(joint,[u,y,w],.056,0x514436)
  }
  put(foliage,u,y,w,near?1.24:1.93,near?.56:1.1,near?.84:1.8,[0x245038,0x486d36,0x356340,0x234836][i%4],a)
  if(near)for(let j=0;j<3;j++)put(foliage,u+.8*cos(a+j*2),y+.27*sin(i+j),w+.74*sin(a+j*2),.69,.43,.64,j===0?0x527956:0x396742,a+j)
 }
}
function facade(x,z,h,i){
 if(hypot(cx-x,cz-z)>102)return
 let pale=[0xffefd2,0xeadcc9,0xfaf0d4][i%3]
 for(let f of [1,-1]){
  let front=z+6.83*f
  box(x,.27,front,14.1,.47,.31,0x827971)
  box(x,1.32,front+.06*f,1.7,2.63,.12,0x573f37)
  box(x+.54,1.21,front+.16*f,.045,.38,.085,0xe4d7af)
  box(x,2.72,front+.39*f,2.45,.137,1.15,pale)
  for(let y=1.85;y<h;y+=3){
   for(let j of [-4.6,0,4.6]){
    if(j===0&&y<2)continue
    box(x+j,y,front,2.55,.066,.11,pale)
    box(x+j,y+.88,front,2.73,.14,.22,pale)
    box(x+j,y-.89,front,2.8,.14,.41,pale)
    box(x+f*7.11,y,z+j,.1,1.6,.068,pale)
   }
   if(i%4===0&&y>3){
    box(x,y-1.62,front+f*.7,6.5,.19,1.32,pale)
    box(x,y-.63,front+f*1.28,6.55,.067,.067,dark)
    for(let n=-3;n<3.1;n+=.5)box(x+n,y-1.1,front+f*1.28,.034,1,.034,dark)
   }
  }
 }
}
function finishLandmarks(){
 if(hypot(cx,cz)<210){
  for(let x of [-19,18]){
   for(let f of [-1,1])box(x+f*1.18,.31,-22,.12,.57,.58,0x263337)
   for(let j=0;j<5;j++){
    box(x,.517,-22+j*.11,3,.079,.098,0x996544)
    box(x,.76+j*.12,-21.49,3,.1,.068,0xb4754d)
   }
  }
  for(let i=-5;i<=5;i++){
   box(i*3,4.57,-5,.15,.2,26,0x3a5157)
   box(i*3,3.91,-17.37,2.94,.19,.13,0xffc245)
  }
  for(let i=-5;i<=5;i++)box(i*3.2,2.3,-17.5,.095,4.42,.095,0x273539)
  for(let i=-5;i<=5;i++)box(i*.82,.099,-40,.49,.009,13.1,0xe0dfcf)
  for(let x of [-32,31]){
   box(x,.46,-23,1.31,.95,1.31,0x8e8371)
   for(let j=0;j<9;j++)put(foliage,x+.51*cos(j*3),1.12+.17*sin(j*3),-23+.51*sin(j*3),.45,.49,.38,0x367346,j)
  }
 }
 if(hypot(cx-165,cz+265)<200){
  for(let x of [157,173]){
   for(let j=0;j<3;j++){
    box(x,5+j*4,-268.65,4.41,.29,.42,cream)
    if(j<2)box(x,2.9+j*4,-268.59,1.36,2.67,.15,glass)
   }
   for(let f of [-1,1])box(x+f*1.73,7.9,-268.64,.34,15.9,.3,cream)
  }
  box(165,2.1,-268.78,.075,4.2,.14,0xaa8a4a)
  for(let i=-4;i<=4;i++)box(165+i*.44,2,-268.69,.039,4,.072,0x361e15)
  box(165,8,-268.73,.22,3.1,.2,0x7c522a);box(165,8.5,-268.73,1.84,.22,.2,0x7c522a)
 }
}
let pathsNear=[],lastOriginX,lastOriginZ
function updateWalkers(t,dt,X,Z){
 if(cx!==lastOriginX||cz!==lastOriginZ){
  lastOriginX=cx;lastOriginZ=cz
  const candidates=[]
  for(let i=0;i<lines.length;i++){
   let [x,z,l,a,w]=lines[i]
   if(l<29||hypot(x-cx,z-cz)>136)continue
   let side=i%2===0?-1:1
   let u=x+cos(a)*side*(w/2+1),v=z-sin(a)*side*(w/2+1)
   let radius=Math.min(30,l/2-7)
   if([-radius,0,radius].some(f=>blocked((u+sin(a)*f)*8,(v+cos(a)*f)*8,4)))continue
   candidates.push({u,v,a,radius,index:i})
  }
  candidates.sort((a,b)=>hypot(a.u-X,a.v-Z)-hypot(b.u-X,b.v-Z))
  pathsNear=candidates.slice(0,12)
 }
 people.forEach((m,i)=>{
  let x,z,rotation,localTime=t-(m.delay||0)
  if(i<12){
   let a=localTime*.000067+i*2.41
   x=(i<7?-13:165)+sin(a)*21
   z=i<7?-30+i%2*2:-279+i%2*2
   rotation=cos(a)>0?-PI/2:PI/2
  }else{
   let path=pathsNear[i-12]
   if(!path){m.visible=false;return}
   let {u,v,a,radius,index}=path,phase=localTime*.001*(1.08+.056*(index%10))/radius+index*1.896
   x=u+sin(a)*sin(phase)*radius;z=v+cos(a)*sin(phase)*radius
   rotation=a+(cos(phase)>0?PI:0)
  }
  m.visible=hypot(x-X,z-Z)<63
  if(!m.visible)return
  if(m.signaling?.()){
   m.delay=(m.delay||0)+dt*1000
   x=m.position.x;z=m.position.z
   rotation=Math.atan2(x-lia.position.x,z-lia.position.z)
  }
  let shift=hypot(x-m.position.x,z-m.position.z)
  m.position.set(x,ground(x,z),z);m.rotation.y=rotation;m.step(shift>.23?0:shift,dt)
 })
}
