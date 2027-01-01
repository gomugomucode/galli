const {chromium}=require('./yatra-web/node_modules/playwright')
const fs=require('fs')
const base=process.argv[2]||'http://127.0.0.1:5182/ride/index.html'
const buildPath=new Function('rows','clamp',fs.readFileSync('guide.js','utf8').split('const nodes=')[1].split('const point=s=>')[0].replace(/^/,'const nodes=')+';return path')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(const [name,x,y] of [['Tinau Bridge',366.419,-444.675],['Jitgadhi Fort',645,-411],['Siddhababa Temple',-295,-2360]]){
const p=await browser.newPage({viewport:{width:600,height:450}})
p.on('pageerror',e=>console.log('ERROR',e.message))
await p.goto(base)
await p.uncheck('#withAudio')
await p.click('#startPlace')
await p.click('#nav')
await p.fill('#findPlace',name)
await p.selectOption('#nearby',{index:0})
await p.click('#guideTo')
await p.waitForTimeout(350)
const {rows,start}=await p.evaluate(()=>({rows:routeGeometry.lanes,start:{x:roam.u,y:roam.z}}))
const points=buildPath(rows,(n,l,h)=>Math.min(h,Math.max(n,l)))(start,{x,y}).map(({x,y})=>[x,y])
console.log(name,start,points.length,await p.innerText('#routeHint'))
const stats=await p.evaluate(async pts=>{
 const key=(k,down)=>{if(!!keys[k]!==down)window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:k}))}
 const realStep=window.step,realAdvance=window.advance
 let i=1,elapsed=0,maxStep=0,edges=0,done=false,reserves=0,off=0,lastHint=''
 // Use game physics unchanged, updating only key presses.
 window.step=dt=>{
 if(done)return
 const X=roam.u,Y=roam.z
 const dist=j=>Math.hypot(pts[j][0]-X,pts[j][1]-Y)
 while(i<pts.length-1&&dist(i)<1.05)i++
 const d=dist(i),a=Math.atan2(X-pts[i][0],pts[i][1]-Y)-roam.angle
 const err=Math.atan2(Math.sin(a),Math.cos(a))+roam.steering*.054
 const target=Math.abs(err)>.47?0:Math.min(13,Math.sqrt(10*Math.max(0,d-.45)))
 key('a',err>.008);key('d',err<-.008);key('w',v<target);key('s',v>target+.05)
 if(!fuel){key('f',true);key('f',false);if(fuel)reserves++}
 realStep(dt);elapsed+=dt
 const delta=Math.hypot(roam.u-X,roam.z-Y)
 maxStep=Math.max(maxStep,delta)
 if(delta>.12)throw Error('Unexpected displacement')
 if(roam.edge)edges++
 if(i===pts.length-1&&d<1&&v<.25||elapsed>430||edges>240)done=true
 }
 window.advance=()=>{if(!done)realAdvance(.65)}
 while(!done){
 await new Promise(requestAnimationFrame)
 const hint=document.querySelector('#routeHint').textContent
 if(hint!==lastHint&&hint.includes('Off route'))off++
 lastHint=hint
 }
 for(const k of 'wasd')key(k,false)
 window.advance=realAdvance;window.step=realStep
 cityGuide.update()
 return {i,metres:Math.round(roam.distance),elapsed:Math.round(elapsed),maxStep,edges,reserves,off,remaining:Math.hypot(roam.u-pts.at(-1)[0],roam.z-pts.at(-1)[1]),hint:document.querySelector('#routeHint').textContent}
},points)
await p.waitForTimeout(550)
const label=await p.innerText('#south')
console.log(name,label,JSON.stringify(stats))
if(stats.remaining>=1||stats.edges||stats.off||stats.reserves||label.toLowerCase()!==name.toLowerCase())process.exitCode=1
await p.screenshot({path:'yatra-web/audit/arrival-'+name+'.jpg'})
await p.close()
}
}finally{await browser.close()}
})()
