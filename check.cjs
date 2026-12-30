const html=require('node:fs').readFileSync('index.html','utf8')
const code=html.split('<script>')[1].split('</script>')[0]
const el={getContext:()=>({canvas:{}}),classList:{toggle(){}}}
const elements={};global.document={getElementById:id=>elements[id]??={...el},querySelectorAll:()=>[]}
global.innerWidth=390;global.innerHeight=844;global.requestAnimationFrame=()=>{}
new Function('assert',code+`
assert(lengthM>1580&&lengthM<1650)
for(let j=0;j<3;j++){
 $('cruise').onclick()
 for(let i=0;i<6000;i++)step(.01)
 assert(pos===jobs[j][2]&&v===0)
 $('action').onclick()
}
assert(index===3&&cash===380)
$('action').onclick()
assert(index===0&&pos===0&&cash===0)
keys.w=true;step(.1);assert(v>0)
paused=true;const saved=pos;step(.1);assert(saved===pos)
paused=false;keys.s=true;step(.1);assert(v===0)
$('view').onclick();assert(cockpit)
$('view').onclick();assert(!cockpit)
cars=[{s:pos+4.4,l:x,speed:7}]
keys={w:true};v=20;step(.02)
assert(v===7&&warning>0)
assert(cars[0].s-pos>=4.399)
x=2;step(.02);assert(v>7)
console.log('Passed',lengthM)
`)(require('node:assert'))



