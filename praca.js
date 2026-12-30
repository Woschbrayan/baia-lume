// Bancos em frente ao terminal. A aproximação deve caber entre o banco e o corredor.
const benchLocations=[-19,18]
let resting=null
function nearBench(){
 if(drive||action||map)return false
 return p.y/8>-24.7&&p.y/8<-22.4&&benchLocations.some(x=>abs(p.x/8-x)<1.32)
}
function useBench(){
 if(resting){resting.leaving=true;return}
 if(!nearBench())return
 const x=p.x,start=-22.79*8
 if(fleet.some(car=>carBlocksPoint(car,{x,y:start},6)))return feedback('Há um carro junto ao banco')
 resting={x,start,amount:0,leaving:false,weight:0}
 p.vx=p.vy=0
}
function adjustSeat(dt,input){
 let a=resting
 if(input.a||input.w||input.s||input.d||input.arrowup||input.arrowdown||input.arrowleft||input.arrowright)a.leaving=true
 if(a.amount===0&&abs(p.y-a.start)>.2&&!a.leaving){
  p.a=p.y<a.start?PI/2:-PI/2
  p.y+=Math.sign(a.start-p.y)*Math.min(dt*10,abs(p.y-a.start))
  return
 }
 if(a.amount===0&&a.leaving){resting=null;return}
 p.a=-PI/2
 a.amount=T.MathUtils.clamp(a.amount+dt*(a.leaving?-.83:.71),0,1)
 a.weight=ease((a.amount-.23)/.77)
 p.y=a.start+8*.93*a.weight
 if(a.amount===0&&a.leaving)resting=null
}
