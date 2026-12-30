const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  await page.addInitScript(()=>window.requestAnimationFrame=()=>{})
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  const result=await page.evaluate(async()=>{
   await ready
   let tests=0,contacts=0
   for(let id=0;id<3;id++)for(let angle=0;angle<32;angle++)for(let speed of [-120,90,210,345]){
    reset();drive=true;v=fleet[id];v.x=-52;v.y=-310;v.a=angle*Math.PI/16
    for(let car of fleet)if(car!==v)car.x+=200
    let len=blocks.length
    // Caixa fechada em volta do veículo. A colisão deve resistir à aceleração diagonal.
    let x=v.x,y=v.y
    blocks.push([x-45,y-45,90,1],[x-45,y+44,90,1],[x-45,y-45,1,90],[x+44,y-45,1,90])
    v.s=speed
    for(let j=0;j<150;j++){
     let input=speed>0?{w:1}:{s:1}
     if(j>65)input[j%30<15?'a':'d']=1
     let before=v.s;tick(.01,input)
     if(before*v.s<0)contacts++
     if(collidesVehicle(v)||abs(v.x-x)>44||abs(v.y-y)>44)throw Error('Penetração')
    }
    blocks.length=len;tests++
   }
   return {tests,contacts}
  })
  console.log(result);assert.equal(result.tests,384)
 }finally{await browser.close()}
})()
