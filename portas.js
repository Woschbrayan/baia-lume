let action=null,notice='',until=0
function feedback(s){notice=s;until=performance.now()+2700}
function localPoint(x,z){
 return {x:v.x-8*(x*sin(v.a)+z*cos(v.a)),y:v.y+8*(x*cos(v.a)-z*sin(v.a))}
}
function clearAt(q,r){
 return free(q.x,q.y,r)&&fleet.every(o=>o===v||!carBlocksPoint(o,q,r))
}
function walkingClear(q){
 let x=(q.y-v.y)*cos(v.a)-(q.x-v.x)*sin(v.a),z=(q.y-v.y)*sin(v.a)+(q.x-v.x)*cos(v.a)
 return (abs(x)>11.55||abs(z)>23)&&clearAt(q,4)
}
function segment(a,b){
 let n=Math.ceil(dist(a,b))
 for(let i=0;i<=n;i++)if(!walkingClear({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false
 return true
}
function pathTo(goal){
 let nodes=[{...p},goal]
 for(let x of [-1.65,1.65,-2.5,2.5])for(let z of [-3.25,3.25,-4,4])nodes.push(localPoint(x,z))
 let cost=nodes.map(()=>Infinity),prev=[],seen=new Set();cost[0]=0
 while(true){
 let i=-1
 nodes.forEach((q,j)=>{if(!seen.has(j)&&cost[j]<(cost[i]??Infinity))i=j})
 if(i<0)return null
 if(i===1){let list=[];while(i!==undefined){list.unshift(nodes[i]);i=prev[i]}return list}
 seen.add(i)
 nodes.forEach((q,j)=>{let d=cost[i]+dist(nodes[i],q);if(!seen.has(j)&&d<cost[j]&&segment(nodes[i],q)){cost[j]=d;prev[j]=i}})
 }
}
function startDoor(){
 if(action)return
 if(drive&&abs(v.s)>=3)return feedback('Pare o carro para sair')
 if(!drive&&dist(p,v)>=45)return feedback('Chegue mais perto da porta')
 for(let side of [-1,1]){
 let goal=localPoint(side*1.45,.59),ok=clearAt(goal,6)
 for(let a=0;a<=1.24&&ok;a+=.08)for(let r=0;r<=1.31;r+=.1)if(!clearAt(localPoint(side*(.96+r*sin(a)),-.91+r*cos(a)),2)){ok=false;break}
 for(let k=0;k<=20;k++){
  let [x,z]=boardingPoint(k/20,0)
  if(!clearAt(localPoint(side*x,z),4))ok=false
 }
 for(let x=.6;x<=1.96;x+=.1)if(!clearAt(localPoint(side*x,.12+(x-.6)*.51),4))ok=false
 if(!ok)continue
 let route=drive?[goal]:pathTo(goal)
 if(!route)continue
 p.vx=p.vy=0;action={side,route,exit:drive,t:0,goal};v.s=0
 if(side===1)feedback('Motorista bloqueado • usando o passageiro')
 return
 }
 feedback('Sem espaço para abrir as portas')
}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
// Aproximação em arco, deslocamento para trás e descida no banco.
function boardingPoint(open,sit){
 let x=1.45+.53*sin(open*1.67),z=.59-.29*open-.22*open*open
 return [x+(.41-x)*sit,z+(.12-z)*sit+.11*sin(sit*PI)]
}
function advanceDoor(dt){
 let a=action
 if(a.route.length>1){
 let q=a.route[1],d=dist(p,q),k=Math.min(1,dt*15/Math.max(.001,d))
 p.a=Math.atan2(q.y-p.y,q.x-p.x);p.x+=(q.x-p.x)*k;p.y+=(q.y-p.y)*k
 if(k===1)a.route.shift()
 return
 }
 a.t+=dt
 let side=a.side,duration=side===1?4.49:3.35,time=a.exit?duration-a.t:a.t
 a.open=ease((time-.32)/.65)*(1-ease((time-2.47)/.66))
 a.sit=ease((time-1.04)/1.19);a.slide=ease((time-3.22)/1.2)
 a.reach=ease(time/.32)*(1-ease((time-1)/.34))+ease((time-2.18)/.3)*(1-ease((time-3)/.27))
 let [stance,offset]=boardingPoint(a.open,a.sit),x=side*stance-(side===1?.82*a.slide:0)
 let pull=a.reach*a.open*a.sit
 let q=localPoint(x+side*.143*pull,offset-.074*pull)
 p.x=q.x;p.y=q.y;p.a=v.a-side*(1.14-.96*a.open)*(1-a.sit)
 if(a.t>=duration){
 drive=!a.exit
 if(!drive)yaw=stage===1?PI:0
 action=null
 }
}
