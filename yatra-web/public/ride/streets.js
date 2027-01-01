// OSM coordinates are metres west and south. Render only the local neighbourhood.
function butwalStreets({T,city,group,mesh,part,pipe,texture,batchStatic,facades,iron,cement,fronts,shops,data}){
 const cache=new Map(),tiles=data.tiles
 const wall=facades.map(m=>m.clone())
 const roofs=new T.MeshLambertMaterial({color:0x948675,side:T.DoubleSide})
 const shade=new T.MeshBasicMaterial({color:0x503723,transparent:true,opacity:.21,depthWrite:false})
 const tank=new T.CylinderGeometry(.57,.54,1.24,10)
 const boards=['ट्राफिक चोक','मिलनचोक','महेन्द्र चोक','कालिका मन्दिर','दुर्गा मन्दिर']
 function build(k,rows){
  const g=group(city)
  const positions=[],uv=[],tops=[]
  for(const [id,levels,ring] of rows){
   const floors=levels||2+(id%3),h=3.2*floors
   const pts=ring.map(([x,z])=>new T.Vector2(x,z))
   for(const tri of T.ShapeUtils.triangulateShape(pts,[]))for(const j of tri)tops.push(pts[j].x,h,-pts[j].y)
   const sign=T.ShapeUtils.isClockWise(pts)?-1:1
   for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],dx=u-x,dz=v-z,L=Math.hypot(dx,dz)
    if(L<.2)continue
    const slot=id%wall.length
    ;(positions[slot]??=[]).push(x,0,-z,u,0,-v,u,h,-v,x,0,-z,u,h,-v,x,h,-z)
    const bays=Math.max(1,Math.round(L/3.4))
    ;(uv[slot]??=[]).push(0,0,bays,0,bays,floors,0,0,bays,floors,0,floors)
    if(L<4||L>55)continue
    const face=group(g)
    face.position.set((x+u)/2,0,-(z+v)/2)
    face.rotation.y=Math.atan2(dz,dx)+(sign<0?Math.PI:0)
    const count=Math.ceil(L/6)
    for(let j=0;j<count;j++){
     const a=(j-(count-1)/2)*L/count
     mesh(face,fronts[(id+i+j)%12],fronts.mat,a,1.54,.06).scale.set(L/count-.1,3,1)
    }
    part(face,cement,0,3.18,.36,L,.17,.78)
    part(face,iron,0,4.05,.71,L,.065,.06)
    for(let j=0;j<=count*2;j++)part(face,iron,(j/(count*2)-.5)*L,3.64,.71,.045,.86,.045)
    part(face,cement,0,h,.04,L,.26,.17)
    part(face,shade,0,.008,.55,L,.01,1.1)
   }
   const x=pts.reduce((s,p)=>s+p.x,0)/pts.length,z=pts.reduce((s,p)=>s+p.y,0)/pts.length
   if(id%3)mesh(g,tank,iron,x,h+.62,-z)
  }
  // Batch reusable shopfronts separately from the walls and roofs.
  batchStatic(g)
  function surface(coords,material,tex){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(coords,3))
   if(tex)geom.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
   geom.computeVertexNormals()
   mesh(g,geom,material,0,0,0)
  }
  positions.forEach((p,i)=>surface(p,wall[i],uv[i]))
  surface(tops,roofs)
  return g
 }
 const lines=group(city)
 const leaf=new T.IcosahedronGeometry(1,1)
 function roadside(x,z,rotation,index){
  const g=group(lines)
  g.position.set(x,0,z);g.rotation.y=rotation
  if(index%4){
   part(g,0x654737,0,1.87,0,.21,3.74,.21)
   for(let i=-1;i<=1;i++){
    pipe(g,0x664732,.075,[0,2,0],[i*.95,3.4,0])
    part(g,[0x51743a,0x658543,0x405e32][i+1],i*.95,3.75+(i===0?.88:0),i*.22,1.34,1.55,1.27,leaf)
   }
   part(g,shade,0,.1,0,1.75,.015,1.58,leaf)
   return
  }
  part(g,0x714336,0,.7,0,2.3,.73,1.06)
  for(const side of [-1,1]){
   part(g,iron,side,1.35,0,.06,2.3,.06)
   part(g,iron,side*.85,.29,0,.27,.3,.12,leaf)
  }
  for(let n=-4;n<=4;n++)part(g,n%2?0xf4dbad:0xad3824,n*.3,2.32,0,.305,.14,1.78).rotation.x=.14
  for(let n=0;n<24;n++)part(g,[0xf19621,0x9ca543,0xbc3920][n%3],(n%8-3.5)*.26,1.12,Math.floor(n/8)*.24-.24,.15,.13,.15,leaf)
 }
 for(const [a,b,c,d,r] of data.roads){
  const L=Math.hypot(c-a,d-b)
  if(r<3.5||L<12)continue
  const rot=Math.atan2(d-b,c-a)
  const strip=(s,o,w,len,color,y=.079)=>{
   const t=s/L
   part(lines,color,a+(c-a)*t-(d-b)*o/L,y,-b-(d-b)*t-(c-a)*o/L,len,.009,w).rotation.y=rot
  }
  for(const side of [-1,1]){
   strip(L/2,side*(r-.23),.11,L-7,0xe0c98a)
   strip(L/2,side*(r+1),1.96,L-9,0xab9e8b,.018)
   for(let s=5;s<L-5;s+=2)strip(s,side*(r+.11),.21,1.97,s%4===1?0xddd6c6:0x454440,.106)
  }
  for(let s=7;s<L-5;s+=7)strip(s,0,.135,3.25,0xe4e1ce)
  if(L>35)for(let i=-4;i<=4;i++)strip(6,i*.77,.39,2.3,0xe9e5d5,.087)
  for(let s=15;s<L-9;s+=21){
   const side=(Math.floor(s/21)%2?1:-1),o=side*(r+1.59)
   roadside(a+((c-a)*s-(d-b)*o)/L,-b-((d-b)*s+(c-a)*o)/L,rot+Math.PI/2,Math.floor(s/21))
  }
  for(let s=10;s<L-8;s+=26){
   const x=a+((c-a)*s-(d-b)*(r+.85))/L,z=-b-((d-b)*s+(c-a)*(r+.85))/L
   if(-z>0&&-z<1588)continue
   part(lines,cement,x,4,z,.22,8,.22)
   part(lines,iron,x,7.6,z,2,.14,.12)
   if(s+26<L-8)for(const offset of [-.8,0,.8]){
    for(let j=0;j<4;j++){
     const point=t=>[x+offset+(c-a)*26*t/L,7.7-2.4*t*(1-t),z-(d-b)*26*t/L]
     pipe(lines,iron,.022,point(j/4),point((j+1)/4))
    }
   }
  }
 }
 data.places.forEach(([name,x,z],i)=>{
  // Distinguish mapped points from illustrative structures.
  const g=group(lines)
  g.position.set(x+(i<3?5.4:0),0,-z)
  if(i>=3){
   part(g,0xc7a783,0,.3,0,5,.6,5)
   part(g,0xa0442a,0,2,0,3.4,3.1,3.4)
   for(const side of [-1,1])for(const j of [-1,1])part(g,0x653628,side*1.96,2,j*1.96,.17,3,.17)
   for(let j=0;j<2;j++){
    const roof=new T.CylinderGeometry(.76,3.85-j*1.2,1.48,4)
    mesh(g,roof,0x613a31,0,4.01+j*1.12,0).rotation.y=Math.PI/4
   }
   mesh(g,new T.ConeGeometry(.28,1.15,10),0xdba544,0,6.3,0)
  }
  const board=texture(512,160,p=>{
   p.fillStyle='#e6e2cd';p.fillRect(0,0,512,160)
   p.fillStyle='#105a4d';p.fillRect(5,5,502,150)
   p.textAlign='center';p.fillStyle='#fff';p.font='bold 60px sans-serif';p.fillText(boards[i],256,75,470)
   p.font='bold 36px sans-serif';p.fillText(name.toUpperCase(),256,130,470)
  })
  const mat=new T.MeshBasicMaterial({map:board})
  for(const side of [-1,1]){
   part(g,iron,side*1.3,1.7,2.45,.09,3.4,.09)
   mesh(g,new T.PlaneGeometry(3.6,1.12),mat,0,3.3,2.45+side*.06).rotation.y=side<0?Math.PI:0
  }
 })
 batchStatic(lines)
 let last=''
 return (u,z,lite,free)=>{
  lines.visible=free
  const a=Math.floor(u/100),b=Math.floor(z/100),key=[a,b,lite].join()
  if(key!==last){
   last=key
   for(const [k,g] of cache){
    const [x,y]=k.split(',').map(Number)
    if(Math.max(Math.abs(x-a),Math.abs(y-b))<=2)continue
    g.traverse(o=>o.geometry?.dispose());city.remove(g);cache.delete(k)
   }
  }
  for(let r=0;r<=(lite?1:2);r++)for(let x=a-r;x<=a+r;x++)for(let y=b-r;y<=b+r;y++){
   const k=x+','+y
   if(tiles[k]&&!cache.has(k)){cache.set(k,build(k,tiles[k]));return}
  }
 }
}
