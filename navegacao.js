// Rede não direcionada. Sem inferência de mão de circulação.
const navigation=(()=>{
 const nodes=[],edges=[],grid=new Map(),destinations=new WeakMap()
 function node(x,y){
  let id=Math.round(x/2)+','+Math.round(y/2)
  if(!grid.has(id)){grid.set(id,nodes.length);nodes.push({x,y,links:[]})}
  return grid.get(id)
 }
 for(let [name,line] of roads){
  let previous
  for(let [x,y] of line){
   let index=node(x,y)
   if(previous!==undefined&&index!==previous){
    let a=nodes[previous],b=nodes[index],size=dist(a,b)
    edges.push({a,b,name,size,i:previous,j:index})
    a.links.push([index,size]);b.links.push([previous,size])
   }
   previous=index
  }
 }
 function closest(point){
  let best=Infinity,hit
  for(let edge of edges){
   let {a,b,size}=edge
   let dx=b.x-a.x,dy=b.y-a.y
   let t=Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/(size*size)))
   let x=a.x+t*dx,y=a.y+t*dy,d=(point.x-x)**2+(point.y-y)**2
   if(d<best){hit={edge,x,y,t};best=d}
  }
  return hit
 }
 function routesTo(target){
  if(destinations.has(target))return destinations.get(target)
  let terminal=closest(target),{i,j,size}=terminal.edge
  let costs=nodes.map(()=>Infinity),next=[],todo=new Set([i,j])
  costs[i]=size*terminal.t;costs[j]=size*(1-terminal.t)
  while(todo.size){
   let best
   for(let id of todo)if(best===undefined||costs[id]<costs[best])best=id
   todo.delete(best)
   for(let [id,w] of nodes[best].links)if(costs[best]+w<costs[id]){
    costs[id]=costs[best]+w;next[id]=best;todo.add(id)
   }
  }
  const value={costs,next,terminal};destinations.set(target,value);return value
 }
 function trace(point,target){
  let start=closest(point),route=[start],name=start.edge.name
  if(!target)return {name,route:[]}
  let {costs,next,terminal}=routesTo(target)
  let {i,j,size}=start.edge
  if(terminal.edge!==start.edge){
   let current=costs[i]+size*start.t<costs[j]+size*(1-start.t)?i:j
   if(!isFinite(costs[current]))return {name,route:[],aim:target}
   while(current!==undefined){route.push(nodes[current]);current=next[current]}
  }
  route.push(terminal,target)
  let ahead=drive?150:42
  let aim=dist(point,start)>ahead?start:route.find(q=>dist(q,point)>ahead)||target
  if(dist(point,target)<120)aim=target
  return {route,name,aim}
 }
 let cache={},last={},lastTarget
 function read(o,target){
  if(target!==lastTarget||last.x===undefined||dist(o,last)>5||drive!==last.mode){
   cache=trace(o,target);last={x:o.x,y:o.y,mode:drive};lastTarget=target
  }
  return cache
 }
 function line(points,w,col){
  if(!points.length)return
  g.beginPath();g.moveTo(points[0].x,points[0].y)
  for(let p of points)g.lineTo(p.x,p.y)
  g.lineWidth=w;g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';g.stroke()
 }
 function draw(o,target,W,H,large){
  let {name,route}=read(o,target)
  if(large){line(route,3.5/atlas.unit(),'#ffd068');return}
  if(W<810||H<550)return
  let x=W-113,y=H-189,r=84,s=drive?.118:.205
  g.save();g.translate(x,y)
  dot(0,0,r+4,'#f4f3df');dot(0,0,r+2,'#143637')
  g.beginPath();g.arc(0,0,r,0,2*PI);g.clip()
  g.scale(s,s);g.rotate(-camAngle-PI/2);g.translate(-o.x,-o.y)
  g.beginPath()
  for(let {a,b,size} of edges){
   if(abs(a.x-o.x)>r/s+size||abs(a.y-o.y)>r/s+size)continue
   g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)
  }
  g.lineWidth=7/s;g.strokeStyle='#638486';g.stroke()
  line(route,4/s,'#ffcb5b')
  if(target)dot(target.x,target.y,7/s,'#ffcc60')
  for(let car of fleet)if(car!==o)dot(car.x,car.y,3.5/s,'#f6ede0')
  g.restore()
  g.save();g.translate(x,y);g.rotate(o.a-camAngle-PI/2);label(0,6,'➤','#58f5dc',21);g.restore()
  if(name){
   let street=name.replace(/^RUA /,'R. ').replace(/^AVENIDA /,'AV. ').replace('MARECHAL','MAL.')
   g.save();g.font='bold 12px system-ui';let w=Math.min(310,g.measureText(street).width+22)
   rect(W-w-19,y+r+10,w,25,'#102629ee')
   label(W-w/2-19,y+r+27,street,'#fff5da',street.length>34?10:12);g.restore()
  }
 }
 return {read,draw,trace,closest}
})()

// Consulta e marcação de destino. O mapa usa a mesma geometria da cena.
let waypoint=null
const atlas={
 x:-3600,y:-9700,scale:1,drag:null,hover:null,
 reset(){this.scale=1;this.x=-3600;this.y=-9700;this.hover=null;this.drag=null},
 unit(){return Math.min(innerWidth,Math.max(innerHeight-148,190))/36000*this.scale},
 world(u,v){return {x:(u-innerWidth*.5)/this.unit()+this.x,y:(v-innerHeight*.5)/this.unit()+this.y}},
 zoom(event){
  let {clientX:x,clientY:y}=event,before=this.world(x,y)
  this.scale=T.MathUtils.clamp(this.scale*Math.exp(-event.deltaY*.002),1,16)
  let after=this.world(x,y);this.x+=before.x-after.x;this.y+=before.y-after.y
  if(this.scale===1)this.reset()
 },
 draw(o,target,W,H){
  let scale=this.unit()
  g.fillStyle='#132f34';g.fillRect(0,0,W,H);g.save()
  g.translate(W/2,H/2);g.scale(scale,scale);g.translate(-this.x,-this.y)
  g.fillStyle='#27514c';g.fill(bounds)
  g.lineCap=g.lineJoin='round'
  for(let main of [false,true]){
   g.strokeStyle=main?'#c6c6ae':'#63958e'
   for(let [n,,q] of ways){
    if(n.startsWith('AVENIDA')!==main)continue
    g.lineWidth=Math.max((main?2:1)/scale,main?107:54);g.stroke(q)
   }
  }
  g.strokeStyle='#89cfaf';g.lineWidth=1.3/scale;g.stroke(bounds)
  navigation.draw(o,target,W,H,true)
  for(let [j,d] of targets.entries()){
   dot(d.x,d.y,4/scale,'#f8c25f')
   let tx=d.x+(j?49:-44)/scale,ty=d.y+(j?-10:16)/scale
   rect(tx-40/scale,ty-13/scale,80/scale,18/scale,'#10282c')
   label(tx,ty,j?'Paróquia':'Terminal','#ffe2a4',12/scale)
  }
  for(let vehicle of fleet)if(vehicle!==o)dot(vehicle.x,vehicle.y,3/scale,'#ff955e')
  if(waypoint){dot(waypoint.x,waypoint.y,9/scale,'#ffcf67');dot(waypoint.x,waypoint.y,4/scale,'#14383b')}
  dot(o.x,o.y,7/scale,'#13292e');dot(o.x,o.y,5/scale,'#61fadd')
  g.restore()
  if(this.hover){
   const q=this.hover
   let text=q.name||'Via sem nome',width=Math.min(W-24,Math.max(152,text.length*7.8+22))
   const tx=T.MathUtils.clamp(q.u,width*.5+12,W-width*.5-12),ty=q.v>H-80?q.v-24:q.v+30
   rect(tx-width/2,ty-17,width,24,'#0a2125');label(tx,ty,text,'#fff7d8',12)
  }
 }
}
window.addEventListener('pointerdown',e=>{
 if(map&&!info.open)atlas.drag={x:e.clientX,y:e.clientY,ox:atlas.x,oy:atlas.y}
})
window.addEventListener('pointermove',e=>{
 if(!map||info.open)return
 if(atlas.drag&&e.buttons){
  atlas.x=atlas.drag.ox-(e.clientX-atlas.drag.x)/atlas.unit()
  atlas.y=atlas.drag.oy-(e.clientY-atlas.drag.y)/atlas.unit()
 }
 let q=atlas.world(e.clientX,e.clientY),spot=navigation.closest(q)
 atlas.hover=dist(spot,q)*atlas.unit()<18?{u:e.clientX,v:e.clientY,name:spot.edge.name}:null
})
window.addEventListener('pointerup',e=>{
 if(!map||!atlas.drag||info.open)return
 let moved=hypot(e.clientX-atlas.drag.x,e.clientY-atlas.drag.y)
 atlas.drag=null
 if(moved>5||e.button!==0)return
 if(stage!==2){feedback('Termine a entrega para escolher outro destino');return}
 let spot=navigation.closest(atlas.world(e.clientX,e.clientY))
 if(!inDistrict(spot.x,spot.y))return
 waypoint={x:spot.x,y:spot.y,name:spot.edge.name||'Destino'}
 feedback('Destino marcado • M para voltar')
})
