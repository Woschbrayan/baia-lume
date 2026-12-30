// Teste pelo teorema dos eixos separadores. Coordenadas em unidades do bairro.
function carShape(car){
 let i=fleet.indexOf(car)
 return {x:car.x,y:car.y,c:cos(car.a),s:sin(car.a),u:[18.7,19.9,17.3][i],w:8.6}
}
function separates(axisX,axisY,a,b){
 let projection=object=>abs(axisX*object.c+axisY*object.s)*object.u+abs(axisY*object.c-axisX*object.s)*object.w
 return abs(axisX*(a.x-b.x)+axisY*(a.y-b.y))>projection(a)+projection(b)
}
function intersectsBoxes(a,b){
 return !separates(a.c,a.s,a,b)&&!separates(-a.s,a.c,a,b)&&!separates(b.c,b.s,a,b)&&!separates(-b.s,b.c,a,b)
}
function collidesVehicle(car){
 const a=carShape(car)
 if(!inDistrict(car.x,car.y))return true
 function obstacle([x,y,w,h]){
  if(car.x<x-23||car.y<y-23||car.x>x+w+23||car.y>y+h+23)return false
  return intersectsBoxes(a,{x:x+w*.5,y:y+h*.5,c:1,s:0,u:w*.5,w:h*.5})
 }
 for(let i=Math.floor((car.x-23)/400);i<=Math.floor((car.x+23)/400);i++)
 for(let j=Math.floor((car.y-23)/400);j<=Math.floor((car.y+23)/400);j++)
 if(blockGrid.get(i*10000+j)?.some(obstacle))return true
 for(let j=permanentCount;j<blocks.length;j++)if(obstacle(blocks[j]))return true
 return fleet.some(other=>other!==car&&dist(other,car)<46&&intersectsBoxes(a,carShape(other)))
}
function carBlocksPoint(car,q,r){
 if(dist(car,q)>24+r)return false
 let box=carShape(car),x=q.x-car.x,y=q.y-car.y
 return abs(x*box.c+y*box.s)<box.u+r&&abs(y*box.c-x*box.s)<box.w+r
}
