const engine=new B.Engine(screen3,true,{preserveDrawingBuffer:true}),scene=new B.Scene(engine),V=B.Vector3,C=B.Color3
scene.useRightHandedSystem=true
scene.clearColor=new B.Color4(.52,.67,.8,1)
scene.imageProcessingConfiguration.toneMappingEnabled=true
scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES
scene.imageProcessingConfiguration.exposure=1.12
let urls={}
function url(key){
 return urls[key]??=URL.createObjectURL(new Blob([Uint8Array.from(atob(files[key]),c=>c.charCodeAt(0))],{type:key.endsWith('.jpg')?'image/jpeg':'application/octet-stream'}))
}
function texture(key,n=1,y=false){
 let t=new B.Texture(url(key),scene,false,y);t.uScale=t.vScale=n;t.anisotropicFilteringLevel=8;return t
}
let sky=new B.HDRCubeTexture(url('light.hdr'),scene,256,false,true,false,false)
scene.environmentTexture=sky;scene.environmentIntensity=.69
let dome=scene.createDefaultSkybox(sky,true,500,.56)
let sun=new B.DirectionalLight('Sol',new V(.55,-.85,-.44),scene)
sun.position=new V(-10,17,9);sun.diffuse=new C(1,.84,.69);sun.intensity=2.1
let shadows=new B.ShadowGenerator(2048,sun);shadows.usePercentageCloserFiltering=true;shadows.bias=.0001;shadows.normalBias=.001
let cam=new B.FreeCamera('Câmera',new V(0,1.65,.55),scene)
cam.minZ=.009;cam.maxZ=410;cam.inputs.clear()
function mat(color,r=.8){
 let m=new B.PBRMaterial(color,scene);m.albedoColor=C.FromHexString(color);m.roughness=r;m.metallic=0;return m
}
function pbr(name,n){
 let m=mat('#ffffff')
 m.albedoTexture=texture(name+'Diffuse.jpg',n,true)
 m.bumpTexture=texture(name+'nor_gl.jpg',n,true);m.bumpTexture.level=.46
 m.metallicTexture=texture(name+'Rough.jpg',n,true);m.metallicTexture.gammaSpace=false;m.useRoughnessFromMetallicTextureAlpha=false;m.useRoughnessFromMetallicTextureGreen=true
 return m
}
function box(x,y,z,w,h,d,m,cast=true){
 let b=B.MeshBuilder.CreateBox('Volume',{width:w,height:h,depth:d},scene);b.position.set(x,y,z);b.material=m;b.receiveShadows=true
 if(cast)shadows.addShadowCaster(b)
 return b
}
let asphalt=pbr('asphalt_02',4),pave=pbr('concrete_pavement_02',1),brick=pbr('red_brick_03',3),trim=mat('#e5d1b7'),metal=mat('#364645',.36),glass=mat('#213742',.13),yellow=mat('#eac354'),green=mat('#407443')
glass.metallic=.8
for(let i=-5;i<=5;i++){
 let z=i*12
 box(-7,-.19,z,11,.16,12,asphalt,false)
 box(-7,-.104,z,.105,.01,6,yellow,false)
 for(let j=0;j<4;j++)for(let x of [0,-14])box(x,-.08,z-4.5+j*3,3,.16,2.995,pave,false)
 for(let s of [-1,1]){
 let x=s===1?1.5:-15.5,h=5+(i+6)%3*3
 box(x+s*5,h/2,z,10,h,11.95,brick)
 for(let j=0;j<3;j++){
 let zz=z+4*j-4
 for(let k=2;k<h;k+=3){
 box(x-s*.06,k,zz,.15,2.3,2.82,trim)
 box(x-s*.16,k,zz,.12,2,2.6,glass)
 box(x-s*.24,k,zz,.1,2.1,.065,metal)
 box(x-s*.3,k-1.1,zz,.55,.14,3,trim)
 }
 }
 box(x-s*.25,h,z,.72,.36,12,trim)
 }
 let x=-13.3
 box(x,3,z,.14,6,.14,metal);box(x+1.1,6,z,2.35,.12,.12,metal);box(x+2.1,5.92,z,.85,.18,.38,trim)
}
let sign=new B.DynamicTexture('Placa',{width:1024,height:192},scene)
sign.drawText('R. Padre João Wislinski',null,123,'bold 78px Arial','white','#164b43',true)
let sm=mat('#ffffff');sm.albedoTexture=sign;sm.backFaceCulling=false
let placa=B.MeshBuilder.CreatePlane('Placa',{width:3.4,height:.64,sideOrientation:B.Mesh.DOUBLESIDE},scene)
placa.material=sm;placa.position.set(-1,2.9,-6);placa.rotation.y=0
box(-1,1.4,-6.04,.07,2.8,.07,metal)
let portrait=true,angle=.32,pitch=.03,distance=.59,x=0,z=1,yaw=-.32,keys={},head,loaded=false
function switchView(){portrait=!portrait;dome.material.microSurface=portrait?.37:.91;for(let m of street)m.setEnabled(!portrait);head.setEnabled(portrait);help()}
let street=scene.meshes.filter(m=>m!==dome)
function help(){hud.innerHTML=(portrait?'Estudo de pele • Lee Perry-Smith / Infinite-Realities · CC BY 3.0　 L para caminhar':'Santa Cândida • rua ilustrativa　 WASD mover　 L retrato')+(parent!==window?'　 Arraste para girar':'　 Arraste para girar　 <a href="../index.html">Voltar ao jogo</a>')}
onkeydown=e=>{keys[e.key.toLowerCase()]=1;if(e.key.toLowerCase()==='l'&&!e.repeat&&loaded)switchView()}
onkeyup=e=>delete keys[e.key.toLowerCase()]
onblur=()=>keys={}
onmousemove=e=>{if(!e.buttons)return;if(portrait){angle=Math.max(-1.32,Math.min(1.32,angle+e.movementX*.006));pitch=Math.max(-.42,Math.min(.42,pitch+e.movementY*.004))}else yaw+=e.movementX*.004}
onwheel=e=>distance=Math.max(.28,Math.min(1.4,distance+e.deltaY*.0006))
onresize=()=>engine.resize()
async function start(){
 let result=await B.SceneLoader.ImportMeshAsync('', '',url('LeePerrySmith.glb'),scene,null,'.glb')
 head=result.meshes[0];head.scaling.scaleInPlace(.046);head.position.y=1.59
 let skin=mat('#ffffff',.49)
 skin.albedoTexture=texture('Map-COL.jpg',1,true)
 skin.bumpTexture=texture('Infinite-Level_02_Tangent_SmoothUV.jpg',1,true);skin.bumpTexture.level=.64;skin.invertNormalMapY=true
 skin.indexOfRefraction=1.39
 skin.subSurface.isTranslucencyEnabled=true;skin.subSurface.translucencyIntensity=.17;skin.subSurface.tintColor=new C(1,.38,.23)
 for(let m of result.meshes.slice(1)){m.material=skin;m.receiveShadows=true}
 portrait=false;switchView()
 engine.runRenderLoop(()=>{
 let dt=Math.min(.06,engine.getDeltaTime()/1000)
 if(portrait){
 cam.fov=.45;cam.position.set(distance*Math.sin(angle),1.625+distance*pitch,distance*Math.cos(angle));cam.setTarget(new V(0,1.625,.018))
 }else{
 let f=(keys.w||0)-(keys.s||0),s=(keys.d||0)-(keys.a||0)
 x=Math.min(1,Math.max(-15,x+dt*2*(s*Math.cos(yaw)+f*Math.sin(yaw))));z=Math.max(-52,Math.min(52,z+dt*2*(s*Math.sin(yaw)-f*Math.cos(yaw))))
 cam.fov=1.01;cam.position.set(x,1.67+(x< -1.5&&x> -12.5?-.11:0),z);cam.setTarget(new V(x+Math.sin(yaw),cam.position.y-.07,z-Math.cos(yaw)))
 }
 scene.render()
 })
 scene.executeWhenReady(()=>{loaded=true;help()})
}
start().catch(console.error)
