// In-game routes only. Road access and turns are simplified.
function createGuide(rows,choices,visit){
 const nodes=new Map()
 function vertex(x,y){
  const k=Math.round(x)+','+Math.round(y)
  if(!nodes.has(k))nodes.set(k,{x,y,links:new Map()})
  return nodes.get(k)
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const edges=rows.map(([a,b,c,d])=>{
  const p=vertex(a,b),q=vertex(c,d),length=distance(p,q)
  p.links.set(q,length);q.links.set(p,length)
  return [p,q]
 })
 function nearest(p){
  let best=Infinity,result
  for(const [a,b] of edges){
   const dx=b.x-a.x,dy=b.y-a.y
   const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
   const snap={x:a.x+t*dx,y:a.y+t*dy},d=distance(p,snap)
   if(d<best){result={a,b,snap};best=d}
  }
  return result
 }
 function path(p,q){
  const start=nearest(p),end=nearest(q)
  if(start.a===end.a&&start.b===end.b)return [p,q]
  const cost=new Map(),prev=new Map(),open=new Set([start.a,start.b])
  for(const n of open)cost.set(n,distance(n,p))
  let found,total=Infinity
  while(open.size){
   let u
   for(const n of open)if(!u||cost.get(n)<cost.get(u))u=n
   open.delete(u)
   if(cost.get(u)>total)break
   if(u===end.a||u===end.b){
    const sum=cost.get(u)+distance(u,q)
    if(sum<total){found=u;total=sum}
   }
   for(const [n,l] of u.links){
    const d=cost.get(u)+l
    if(d<(cost.get(n)??Infinity)){cost.set(n,d);prev.set(n,u);open.add(n)}
   }
  }
  if(!found)return []
  const route=[q]
  while(found){route.push(found);found=prev.get(found)}
  return [p,...route.reverse()]
 }
 const point=s=>({x:s.point.u,y:s.point.z})
 const here=()=>roam?{x:roam.u,y:roam.z}:{x:west(pos),y:globalThis.guideSouth(pos)}
 let target,line=[],last,locationSample
 const list=$('nearby'),search=$('findPlace')
 function refresh(){
  const p=here(),filter=search.value.trim().toLowerCase()
  list.replaceChildren()
  const ordered=choices.map((s,i)=>({s,i,d:distance(p,point(s))})).sort((a,b)=>a.d-b.d)
  for(const {s,i,d} of ordered){
   const label=[s.name,s.np].filter(Boolean).join(' · ')
   if(!label.toLowerCase().includes(filter))continue
   const option=new Option(label+' · '+Math.round(d)+' m',String(i))
   list.add(option)
  }
  $('guideTo').disabled=$('jumpTo').disabled=!list.length
  $('guideStatus').textContent=list.length?'Straight-line distances · nearest first':'No matching places'
 }
 search.oninput=refresh
 $('jumpTo').onclick=()=>{clear();visit(+list.value)}
 $('guideTo').onclick=()=>{
  const s=choices[+list.value],p=here()
  if(!path(p,point(s)).length){$('guideStatus').textContent='Road connection missing. Choose Start here.';return}
  if(!roam)$('explore').click()
  target=s;last=null;mapPaused=false;atlasDialog.close();update()
 }
 function clear(){target=null;line=[];$('directions').hidden=true}
 $('endGuide').onclick=clear
 function update(){
  if(roam&&!festival){
   const pos=here()
   if(!locationSample||distance(pos,locationSample)>4){
    locationSample=pos
    const closest=choices.reduce((a,b)=>distance(point(a),pos)<distance(point(b),pos)?a:b)
    $('south').textContent=distance(point(closest),pos)<65?closest.name:'Butwal'
   }
  }else locationSample=null
  if(!target)return
  if(!roam||festival){clear();return}
  const p=here()
  if(last&&distance(last,p)<(distance(p,point(target))>14?2:.3))return
  last=p
  line=path(p,point(target))
  const d=line.reduce((sum,n,i)=>i?sum+distance(n,line[i-1]):0,0)
  if(distance(p,point(target))<12){
   $('south').textContent=target.name
   $('directions').hidden=false
   $('routeHint').textContent=target.name+' · Arrived'
   return
  }
  $('directions').hidden=false
  $('routeHint').textContent=target.name+' · '+(!line.length?'Off route':d<12?'Arrived':Math.round(d)+' m')
 }
 function draw(ctx,X,Y){
  if(!line.length)return
  ctx.save();ctx.strokeStyle='#e5ff53';ctx.lineWidth=5;ctx.lineJoin='round';ctx.beginPath()
  for(const p of line)ctx.lineTo(X(p.x),Y(p.y))
  ctx.stroke();ctx.restore()
 }
 // Animate local traffic along the mapped junction-to-junction path.
 const spine=path(point(choices[0]),point(choices[1]))
 const marks=[0]
 for(let i=1;i<spine.length;i++)marks.push(marks[i-1]+distance(spine[i-1],spine[i]))
 function along(s,offset){
  const length=marks.at(-1)
  if(!length)return
  s=((s%length)+length)%length
  const i=marks.findIndex(v=>v>s)
  if(i<1)return
  const a=spine[i-1],b=spine[i],l=marks[i]-marks[i-1],dx=(b.x-a.x)/l,dy=(b.y-a.y)/l
  return {u:a.x+dx*(s-marks[i-1])+offset*dy,z:a.y+dy*(s-marks[i-1])-offset*dx,angle:Math.atan2(-dx,dy)}
 }
 return {refresh,update,draw,clear,along}
}
