// Perfis locais em metros, frente voltada para -Z.
const V=T.Vector3,roundGeo=new T.SphereGeometry(1,22,16),materials=new Map()
function mesh(parent,geo,color,x=0,y=0,z=0){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.62,side:T.DoubleSide}))
 let obj=new T.Mesh(geo,color.isMaterial?color:materials.get(color))
 obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj
}
function oval(parent,c,x,y,z,w,h,d){
 let m=mesh(parent,roundGeo,c,x,y,z);m.scale.set(w,h,d);return m
}
function rod(parent,c,r,a,b){
 let dir=new V(...b).sub(new V(...a)),m=mesh(parent,new T.CylinderGeometry(r,r,dir.length(),12),c)
 m.position.set(...a).addScaledVector(dir,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize());return m
}
function loft(parent,col,rows,carAxis=false,power=1){
 let pts=[],ix=[],N=40
 const sp=x=>Math.sign(x)*abs(x)**power
 rows.forEach(([y,w,d,z],i)=>{
 for(let j=0;j<N;j++){
 let a=2*PI*j/N,x=w*sp(cos(a)),q=d*sp(sin(a))+z
 pts.push(x,carAxis?q:y,carAxis?y:q)
 let k=i*N+j,l=i*N+(j+1)%N
 if(i)ix.push(k-N,l-N,l,k-N,l,k)
 }})
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(ix);geo.computeVertexNormals()
 return mesh(parent,geo,col)
}
let shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128
let ctx=shadowCanvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
gradient.addColorStop(0,'#000b');gradient.addColorStop(1,'#0000');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false})
function contact(parent,w,d){
 let m=mesh(parent,new T.PlaneGeometry(w,d),shade);m.rotation.x=-PI/2;m.castShadow=m.receiveShadow=false;m.position.y=.012;return m
}
function person(shirt,hair,index=-1){
 let m=group(),body=group(m),skin=[0xbd805d,0x8e5439,0xe0a37d,0x70422d][(index+1)%4],pants=index<0?0x243958:0x343137
 let head=group(body);head.position.y=.675
 oval(body,pants,0,.01,0,.174,.138,.13)
 loft(body,shirt,[[-.03,.175,.132,0],[.045,.18,.14,0],[.17,.148,.11,0],[.31,.182,.14,-.015],[.41,.202,.128,0],[.475,.186,.094,0],[.505,.08,.073,0]])
 rod(body,skin,.065,[0,.47,0],[0,.61,0])
 loft(head,skin,[[-.12,.034,.042,-.048],[-.095,.071,.084,-.023],[-.042,.09,.103,-.01],[.017,.096,.111,0],[.077,.094,.105,.005],[.117,.068,.075,.005],[.135,.001,.001,0]])
 oval(head,hair,0,.073,.018,.111,.084,.118)
 oval(head,hair,0,.013,.077,.103,.122,.069)
 oval(head,hair,-.04,.074,-.073,.078,.034,.045).rotation.z=.37
 if(index<0||index%2===0){
 oval(head,hair,0,.081,.142,.078,.077,.079)
 oval(head,hair,0,-.038,.162,.056,.151,.046).rotation.x=-.32
 }
 oval(head,skin,0,-.026,-.11,.017,.033,.023)
 oval(head,0x914636,0,-.069,-.109,.031,.006,.005)
 let parts=[]
 for(let f of [-1,1]){
 oval(head,skin,f*.094,-.017,.005,.017,.033,.018)
 oval(head,0xf6e7d8,f*.038,.002,-.103,.019,.008,.006)
 oval(head,0x271c1b,f*.038,.002,-.109,.007,.007,.003)
 oval(head,hair,f*.039,.023,-.104,.026,.005,.004).rotation.z=-f*.13
 if(index<0){
 oval(head,0xe7b451,f*.103,-.047,0,.009,.013,.009)
 rod(body,0x4b3024,.021,[f*.14,.47,-.064],[f*.12,.21,-.12])
 }
 let thigh=group(m),shin=group(m),foot=group(m),arm=group(body),fore=group(arm)
 loft(thigh,pants,[[-.46,.06,.06,0],[-.39,.067,.07,0],[-.17,.087,.097,0],[0,.089,.112,0]])
 oval(shin,pants,0,0,0,.063,.067,.065)
 loft(shin,pants,[[-.425,.046,.05,0],[-.27,.052,.059,.009],[-.14,.066,.073,.012],[0,.061,.061,0]])
 oval(foot,0xf2ebdd,0,.033,-.047,.066,.032,.139)
 oval(foot,index<0?0xb24b31:dark,0,.069,-.042,.064,.048,.132)
 oval(foot,dark,0,.093,.005,.061,.056,.07)
 arm.position.set(f*.202,.411,0)
 oval(arm,shirt,0,-.105,0,.066,.173,.075)
 fore.position.y=-.272
 oval(fore,shirt,0,-.061,0,.056,.114,.061)
 oval(fore,skin,0,-.188,0,.04,.104,.044)
 oval(fore,skin,0,-.31,0,.033,.077,.047)
 parts.push({f,thigh,shin,foot,arm,fore,shadow:contact(m,.27,.46)})
 }
 if(index<0){
 oval(body,0x6a3926,0,.252,.149,.159,.219,.093)
 oval(body,0xad602d,0,.233,.194,.14,.18,.072)
 oval(body,0x79402a,0,.18,.249,.106,.075,.028)
 }
 let phase=0,weight=0
 m.step=(distance,dt,run=false)=>{
 for(let part of parts)part.shadow.visible=true;let stride=run?2.32:1.52
 phase=(phase+distance/stride)%1
 weight+=((distance>.0001?1:0)-weight)*Math.min(1,dt*18)
 let hip=.998-weight*(.042*cos(phase*4*PI)+.052)
 body.position.y=hip;body.rotation.x=-weight*(run?.19:.055);body.rotation.y=sin(phase*2*PI)*weight*.105
 for(let {f,thigh,shin,foot,arm,fore,shadow} of parts){
 let q=(phase+(f>0?.5:0))%1,stance=run?.31:.5,u=Math.max(0,(q-stance)/(1-stance))
 let z=weight*stride*(q<=stance?q-stance/2:stance*(.5-u*u*(3-2*u)))
 let y=weight*(run?.30:.135)*sin(PI*u)**2
 let h=hip-y-.105,a=Math.atan2(z,h),k=Math.acos(Math.min(1,hypot(h,z)/.90))
 thigh.position.set(f*.086,hip,0);thigh.rotation.x=k-a
 shin.position.set(f*.086,hip-.45*cos(k-a),-.45*sin(k-a));shin.rotation.x=-k-a
 foot.position.set(f*.086,y,z);shadow.position.set(f*.086,.008,z-.04)
 arm.rotation.x=z*1.55;arm.rotation.z=f*.095;fore.rotation.x=weight*(run?1.14:.31)+.12
 }
 }
 m.pose=(seat,reach,side,opening)=>{
 let bend=sin(PI*seat)
 body.position.y=.998-.59*seat-.12*bend
 body.rotation.x=-.69*bend-.09*seat;body.rotation.y=0
 for(let {f,thigh,shin,foot,arm,fore,shadow} of parts){
 let t=seat
 thigh.position.set(f*.086,body.position.y,0);thigh.rotation.x=.14+1.43*t+.36*bend
 shin.position.set(f*.086,body.position.y-.45*cos(thigh.rotation.x),-.45*sin(thigh.rotation.x))
 shin.rotation.x=-.14+.44*t
 foot.position.set(f*.086,.12*t+.16*bend,-.56*t)
 arm.rotation.x=.95*t+(f===side?reach*1.32:0);arm.rotation.z=f*(.09+(f===side?reach*(.45+opening*.52):0))
 fore.rotation.x=.19+.48*t;shadow.visible=t<.2
 }
 }
 return m
}
function vehicle(id){
 let m=group(),paint=new T.MeshPhysicalMaterial({clearcoat:.9,clearcoatRoughness:.18,color:[0xd72716,0x8796a3,0x16638d][id],metalness:.26,roughness:.19,side:T.DoubleSide})
 let windows=new T.MeshStandardMaterial({color:0x19394d,metalness:.28,roughness:.16,side:T.DoubleSide})
 let h=[1.24,1.49,1.53][id],L=[2.24,2.39,2.06][id],w=[.95,.92,.89][id],end=id===2?1.79:1.27
 let shell=loft(m,paint,[[-L,.01,.01,.45],[-L+.015,.68,.187,.43],[-L+.18,.87,.247,.47],[-1.49,w,.34,.54],[-.93,w,.322,.54],[.1,w-.03,.31,.54],[1.24,w,.357,.555],[L-.13,w-.035,.305,.565],[L,.8,.27,.55],[L+.01,.01,.01,.55]],true,.43)
 let pane=loft(m,windows,[[-1.16,.81,.01,.835],[-.42,.738,(h-.8)/2,(h+.8)/2],[.55,.746,(h-.8)/2,(h+.8)/2],[end,.8,.053,.869]],true,.46)
 for(let part of [shell,pane]){
 part.material=part.material.clone()
 part.material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPos=position;')
 shader.fragmentShader='varying vec3 localPos;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(localPos.z>-.91 && localPos.z<.39 && localPos.y>.29 && localPos.y<1.15)discard;')
 }
 }
 m.doors=[];m.stops=[];m.front=[]
 m.lengthMeters=L*2
 const seatMaterial=new T.MeshStandardMaterial({color:[0x302525,0x383a3e,0x2c343b][id],roughness:.8})
 const rearLamp=new T.MeshPhysicalMaterial({color:0x971124,emissive:0xff1002,emissiveIntensity:.08,clearcoat:.75,roughness:.22})
 const headLamp=new T.MeshPhysicalMaterial({color:0xe4eee9,emissive:0xffedae,emissiveIntensity:.16,clearcoat:1,roughness:.09})
 const chrome=new T.MeshStandardMaterial({color:0xbcc8ce,metalness:.85,roughness:.24})
 for(let s of [-1,1]){
   rod(m,chrome,.039,[s*.59,.27,L],[s*.59,.27,L+.094])
   rod(m,dark,.028,[s*.59,.27,L+.092],[s*.59,.27,L+.097])
   oval(m,chrome,s*.5,.75,L-.018,.25,.014,.026)
   oval(m,0x2b3033,s*.54,.710,L-.024,.242,.079,.044)
   oval(m,0xf8e0c9,s*.685,.66,L+.018,.082,.012,.03)
   for(let j of [-1,1]){
    let arch=mesh(m,new T.TorusGeometry(.377,.023,8,26,Math.PI),dark,s*(w-.007),.35,j*L*.625)
    arch.rotation.y=Math.PI/2
   }
 }
 const plate=document.createElement('canvas');plate.width=384;plate.height=128
 let ink=plate.getContext('2d');ink.fillStyle='#f5f4e9';ink.fillRect(0,0,384,128);ink.fillStyle='#135384';ink.fillRect(0,0,384,28)
 ink.fillStyle='white';ink.font='bold 21px Arial';ink.textAlign='center';ink.fillText('SANTA CÂNDIDA',192,22)
 ink.fillStyle='#15232b';ink.font='bold 76px Arial';ink.fillText(['LUME 01','LUME 02','LUME 03'][id],192,105)
 let plateTexture=new T.CanvasTexture(plate);plateTexture.colorSpace=T.SRGBColorSpace
 mesh(m,new T.PlaneGeometry(.48,.154),new T.MeshStandardMaterial({map:plateTexture}),0,.553,L+.044)
 if(id===0){
  for(let f of [-1,1])rod(m,dark,.026,[.59*f,.83,L-.18],[.59*f,.957,L-.16])
  oval(m,paint,0,.959,L-.16,.884,.026,.123)
 }else if(id===2){
  for(let f of [-1,1])rod(m,chrome,.021,[f*.53,h+.068,-.55],[f*.53,h+.068,.9])
 }

 const steering=group(m);m.steering=steering;steering.position.set(-.41,.844,-.323)
 steering.rotation.x=-.27
 mesh(steering,new T.TorusGeometry(.168,.016,10,36),0x171819)
 oval(steering,dark,0,0,0,.068,.055,.04)
 for(let f of [-1,1])rod(steering,0x34373a,.019,[0,0,0],[.158*f,.034,0])
 rod(steering,dark,.02,[0,0,0],[0,-.16,0])
 rod(m,dark,.049,[-.41,.844,-.323],[-.41,.684,-.83])
 box(0,.688,-.749,1.6,.18,.27,dark,0,m)
 box(0,.27,0,1.77,.1,2,dark,0,m)
 box(0,.58,-.94,1.71,.52,.16,dark,0,m)
 box(0,.57,.44,1.71,.52,.16,dark,0,m)
 for(let f of [-1,1]){
 oval(m,seatMaterial,f*.41,.334,.1,.34,.084,.39);oval(m,seatMaterial,f*.41,.72,.34,.31,.44,.11)
 oval(m,seatMaterial,f*.41,1.035,.306,.182,.141,.086)
 let door=group(m);door.position.set(f*(w-.045),0,-.91);m.doors.push(door)
 let panel=box(0,.57,.65,.12,.57,1.30,0xffffff,0,door);panel.material=paint
 let sideglass=box(-f*.065,(h+.84)/2,.73,.038,h-.84,1.13,0xffffff,0,door)
 sideglass.rotation.z=f*.22;sideglass.material=windows.clone();sideglass.material.transparent=true;sideglass.material.opacity=.61
 rod(door,dark,.029,[-f*.14,h,1.27],[0,.84,1.27])
 box(-f*.113,.655,.755,.176,.11,.48,0x323435,0,door)
 rod(door,0x2c2e30,.027,[-f*.197,.736,.53],[-f*.197,.736,.89]);oval(door,0xc6c6bf,f*.074,.762,1.14,.028,.023,.112)
 oval(door,paint,f*.112,.945,.19,.145,.058,.083)
 }
 oval(m,paint,0,h,.11,.749,.056,id===2?.98:.75)
 for(let f of [-1,1]){
 rod(m,paint,.042,[f*.788,.84,-1.18],[f*.65,h,-.41])
 rod(m,paint,.069,[f*.8,.87,end],[f*.65,h,.57])



 oval(m,dark,f*w,.255,0,.045,.047,1.08)
 oval(m,dark,f*.642,.654,-L+.142,.21,.069,.216);m.front.push(oval(m,headLamp,f*.642,.667,-L+.125,.191,.058,.21))
 m.stops.push(oval(m,rearLamp,f*.614,.691,L,.165,.067,.03))
 for(let j of [-1,1]){
 let z=L*.625*j
 let wheel=group(m);wheel.position.set(f*w,.35,z);m.wheels??=[];m.wheels.push(wheel)
 let tire=mesh(wheel,new T.TorusGeometry(.272,.081,12,40),0x131519);tire.rotation.y=PI/2
 rod(wheel,0x28292b,.235,[-.074,0,0],[.074,0,0])
 for(let k=0;k<10;k++)rod(wheel,0xb9bdc2,.016,[f*.1,0,0],[f*.082,.223*cos(k*.628),.223*sin(k*.628)])
 rod(wheel,dark,.05,[0,0,0],[f*.119,0,0])
 }
 }
 oval(m,dark,0,.405,-L,id===0?.72:.55,id===0?.085:.143,.038)
 if(id===1)for(let i=-3;i<=3;i++)rod(m,0x717478,.008,[i*.108,.31,-L-.033],[i*.108,.49,-L-.033])
 oval(m,dark,0,.33,L,.74,.083,.04)
 box(0,.553,L+.023,.46,.145,.015,cream,0,m)
 contact(m,3.7,L*2.9);return m
}
