const html=require('node:fs').readFileSync('index.html','utf8')
const code=html.split('<script>')[1].split('</script>')[0]
const el={getContext:()=>({canvas:{}}),classList:{toggle(){}}}
const elements={};global.document={getElementById:id=>elements[id]??={...el},querySelectorAll:()=>[]}
global.innerWidth=390;global.innerHeight=844;global.requestAnimationFrame=()=>{}
new Function('assert',code+`
assert(lengthM>1580&&lengthM<1650)
for(let j=0;j<3;j++){
 $('cruise').onclick()
 for(let i=0;i<14000;i++){step(.01);if(stopType==='Petrol')service()}
 assert(pos===jobs[j][2]&&v===0)
 $('action').onclick()
}
assert(index===3&&cash===380)
$('action').onclick()
assert(index===0&&pos===0&&cash===0)
keys.w=true;step(.1);assert(v>0)
paused=true;const saved=pos;step(.1);assert(saved===pos)
paused=false;keys.s=true;step(.1);assert(v===0)
switchCamera();assert(cockpit)
switchCamera();assert(!cockpit)
cars=[{s:pos+4.4,l:x,speed:7}]
keys={w:true};v=20;step(.02)
assert(v===7&&warning>0)
assert(cars[0].s-pos>=4.399)
x=2;step(.02);assert(v>7)
console.log('Passed',lengthM)
`)(require('node:assert'))




const world=require('node:fs').readFileSync('world.js','utf8')
const lanes=JSON.parse(world.split('const lanes=')[1].split('\n')[0])
const verifyRoad=new Function('lanes','clamp',world.slice(world.indexOf('function onStreet'),world.indexOf('function freeRide'))+';return onStreet')
const street=verifyRoad(lanes,(n,l,h)=>Math.max(l,Math.min(n,h)))
const ensure=require('node:assert')
ensure(street(0,0)&&!street(500,500))
for(const [a,b,d,e] of lanes){
 ensure(Number.isFinite(a+b+d+e))
 ensure(street((a+d)/2,(b+e)/2))
}
// Turn off the highway onto a local road.
for(const [a,b,d,e] of [[37,170,45,207],[45,207,12,211],[12,211,-11,212]]){
 for(let t=0;t<=1;t+=.01)ensure(street(a+t*(d-a),b+t*(e-b)))
}
console.log('Checked road segments and junction',lanes.length)

const saved=new Map()
global.localStorage={setItem:(k,v)=>saved.set(k,v),getItem:k=>saved.get(k)}
for(let model=0;model<5;model++)for(let id=0;id<3;id++){
 global.location={search:'?ride='+id}
 new Function('assert',code+`
 assert(route===${id})
 assert(trace.every((p,i)=>!i||p[1]<trace[i-1][1]))
 config=[${model},3,1,0];const seen=new Set()
 for(let j=0;j<3;j++){
  $('cruise').onclick()
  for(let i=0;i<65000&&pos<jobs[j][2];i++){step(.025);if(stopType)seen.add(stopType);if(stopType==="Petrol"){assert(v===0&&fuel<100);service();assert(fuel===100)}}
  assert(pos===jobs[j][2]&&v===0)
  $('action').onclick()
  pos=index=cash=0;restore()
  assert(index===j+1&&pos===jobs[j][2])
 }
 assert(seen.size===3)
 assert(cash===(route?1050:380))
 console.log('All jobs and saves passed',stops[route+1],Math.round(lengthM))
 `)(ensure)
}

for(const hz of [1,3,5,15,30,60,120,180]){
 global.location={search:''}
 new Function('assert','hz',code+`
 config=[0,1,0,0];riding=auto=true
 for(let i=0;i<4*hz;i++)advance(1/hz)
 assert(Math.abs(pos-47.34)<.1,'distance '+pos+' at '+hz)
 for(let i=0;i<hz;i++)advance(1/hz)
 assert(stopType==='Signal'&&v===0)
 for(let i=0;i<4*hz;i++)advance(1/hz)
 assert(!stopType&&pos>55)
 const previous=pos
 advance(5)
 assert(paused&&pos===previous)
 `)(ensure,hz)
}
console.log('Frame pacing and suspension tests passed')

// Run the production free-ride step on a clear test surface.
const rideCode=world.slice(world.indexOf('function freeRide()'),world.indexOf('function toggleRide()'))
new Function('assert',code+rideCode+`
const south=()=>0,yaw=()=>0,onStreet=()=>true
function trial(speed,input,seconds,weather=0,hz=120){
 config=[0,1,weather,0]
 const bike=freeRide()
 keys=input;v=speed;lean=0;auto=false
 for(let frame=0;frame<seconds*hz;frame++)
  for(let i=0;i<120/hz;i++)bike.step(1/120)
 return {speed:v,distance:bike.distance,angle:bike.angle,bank:lean}
}
const launch=trial(0,{w:true},2)
assert(launch.speed>5&&launch.speed<9)
assert.deepStrictEqual(launch,trial(0,{w:true},2,0,30))
const normal=trial(12,{s:true},4),hard=trial(12,{hard:true,w:true},4)
const wet=trial(12,{s:true},4,1)
assert(normal.speed===0&&hard.speed===0&&wet.speed===0)
assert(hard.distance<normal.distance&&normal.distance<wet.distance)
const slow=trial(5,{a:true},1),fast=trial(13,{a:true},1)
assert(slow.angle>fast.angle&&fast.angle>0)
assert(Math.abs(fast.angle+trial(13,{d:true},1).angle)<1e-6)
assert(trial(12,{},1).speed>trial(12,{s:true},1).speed)
console.log('2s km/h',launch.speed*3.6,'stop metres (normal/hard/wet)',normal.distance,hard.distance,wet.distance,'turn radians (slow/fast)',slow.angle,fast.angle)
`)(ensure)
