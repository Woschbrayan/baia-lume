// Iluminação original de fim de tarde. N alterna o horário.
let duskTarget=0,dusk=0
const skyDay=new T.Color(0xcde0e5),skyEvening=new T.Color(0xa58e89)
const ambientLamp=scene.children.find(m=>m.isHemisphereLight)
const sunDay=new T.Color(0xffe0b4),sunLate=new T.Color(0xffad68)
const twilight=document.createElement('canvas');twilight.width=1024;twilight.height=512
const sky2=twilight.getContext('2d'),colors=sky2.createLinearGradient(0,0,0,512)
for(let [pos,tone] of [[0,'#243658'],[.32,'#6b79a4'],[.451,'#efac94'],[.495,'#ffcb83'],[.54,'#786867'],[1,'#393853']])colors.addColorStop(pos,tone)
sky2.fillStyle=colors;sky2.fillRect(0,0,1024,512)
const eveningMap=new T.CanvasTexture(twilight);eveningMap.mapping=T.EquirectangularReflectionMapping;eveningMap.colorSpace=T.SRGBColorSpace
const headLight=new T.SpotLight(0xffe6b9,0,38,.52,.48,1.68)
scene.add(headLight,headLight.target)
let skyDome=new T.Mesh(new T.SphereGeometry(290,40,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{wetSky:{value:0},dayTex:{value:skyMap},eveningTex:{value:eveningMap},amount:{value:0}},
 vertexShader:`varying vec2 skyUV;
 void main(){skyUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D dayTex,eveningTex;
 uniform float amount,wetSky;
 varying vec2 skyUV;
 void main(){
 vec4 day=texture2D(dayTex,skyUV);
 vec4 evening=texture2D(eveningTex,skyUV);
 gl_FragColor=mix(mix(day,evening,amount),vec4(.255,.353,.434,1.),wetSky*.92);
 #include <colorspace_fragment>
 }`
}))
skyDome.renderOrder=-3;scene.add(skyDome)
const lightColorA=new T.Color(0xfff5ec),lightColorB=new T.Color(0xb3c2ff)
function illuminate(dt,x,z){
 dusk+=(duskTarget-dusk)*(1-Math.exp(-dt*1.8))
 skyDome.position.set(x,0,z);skyDome.material.uniforms.amount.value=dusk
 ambientLamp.intensity=1.65-.87*dusk;ambientLamp.color.copy(lightColorA).lerp(lightColorB,dusk)
 sun.intensity=2.45-.79*dusk;sun.color.copy(sunDay).lerp(sunLate,dusk)
 sun.position.set(x-42,68-49*dusk,z-27)
 scene.environmentIntensity=.52-.24*dusk
 scene.fog.color.copy(skyDay).lerp(skyEvening,dusk)
 scene.fog.density=.008+.0025*dusk
 glow.amount.value=dusk
 if(drive){
  let ahead=localPoint(0,-2.35),target=localPoint(0,-15)
  headLight.position.set(ahead.x/8,.86,ahead.y/8)
  headLight.target.position.set(target.x/8,0,target.y/8)
 }
 headLight.intensity=drive?dusk*84:0
}
let rainTarget=0
const wet={value:0},cloudColor=new T.Color(0x8ca2af)
const shower=(()=>{
 const count=2800
 const points=new Float32Array(count*6),seed=new Float32Array(count*3)
 for(let i=0;i<seed.length;i++)seed[i]=Math.random()
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage))
 const drops=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xdaeeff,transparent:true,opacity:.25,depthWrite:false}))
 drops.frustumCulled=false;scene.add(drops)
 const wrap=(v,period)=>v-period*Math.floor(v/period)
 return function(t,dt,x,z){
  wet.value+=(rainTarget-wet.value)*(1-Math.exp(-dt*1.05))
  const amount=wet.value
  drops.visible=amount>.012
  skyDome.material.uniforms.wetSky.value=amount
  if(!drops.visible)return
  scene.fog.color.lerp(cloudColor,amount*.92)
  scene.fog.density+=amount*.007
  sun.intensity*=1-.76*amount;ambientLamp.intensity*=1-.19*amount
  drops.material.opacity=.235*amount
  let seconds=t/1000
  let gust=seconds*.63+.31*Math.sin(seconds*.76)
  for(let j=0;j<count;j++){
   let i=j*6,k=j*3
   let px=x-11+wrap(seed[k]*22-x+gust,22),pz=z-11+wrap(seed[k+2]*22-z,22)
   let y=wrap(seed[k+1]*11-seconds*(6.4+2*seed[k]),11)
   let length=.086+seed[k]*.078
   points[i]=px;points[i+1]=y;points[i+2]=pz
   points[i+3]=px-.015;points[i+4]=y+length;points[i+5]=pz+.006
  }
  geometry.attributes.position.needsUpdate=true
 }
})()
