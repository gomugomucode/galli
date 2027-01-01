// OSM coordinates are metres west and south. Render only the local neighbourhood.
function butwalStreets({T,city,group,mesh,part,pipe,texture,batchStatic,facades,iron,cement,fronts,shops,data}){
 const cache=new Map(),tiles=data.tiles
 const wall=facades
 const bazaar=new T.TextureLoader().load('bazaar.webp')
 bazaar.colorSpace=T.SRGBColorSpace;bazaar.anisotropy=8
 const retail=new T.MeshLambertMaterial({map:bazaar,emissiveMap:bazaar,emissive:0xffffff,emissiveIntensity:.27})
 // Rectify tilted sides with independent UV coordinates for each corner.
 function bay(left,right,top,end,bottom,base){
  const geo=new T.PlaneGeometry(1,1),uv=geo.attributes.uv
  ;[[left,top],[right,end],[left,bottom],[right,base]].forEach(([x,y],i)=>uv.setXY(i,x/2048,1-(320+y)/1536))
  return geo
 }
 const shopsPhoto=[bay(612,749,284,265,378,365),bay(1294,1385,205,193,276,260),bay(1560,1645,179,169,243,234),bay(112,312,310,291,446,416),bay(788,880,263,252,355,347),bay(936,1043,245,229,332,320),bay(1085,1157,223,211,312,298),bay(1215,1285,202,195,284,280)]
 const flatsPhoto=[bay(1098,1181,25,32,123,115),bay(1266,1330,40,24,121,116),bay(1530,1610,-76,-67,76,67),bay(755,922,157,147,253,236),bay(938,1084,136,130,231,214),bay(1103,1213,124,123,211,203),bay(1255,1334,121,112,199,196)]
 const roofs=new T.MeshLambertMaterial({color:0x948675,side:T.DoubleSide})
 const shade=new T.MeshBasicMaterial({color:0x503723,transparent:true,opacity:.21,depthWrite:false})
 const tank=new T.CylinderGeometry(.57,.54,1.24,10)
 const fascia=new T.PlaneGeometry(1,1)
 const signUV=fascia.attributes.uv
 signUV.setY(2,.7);signUV.setY(3,.7)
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
     const variant=id+i+j,span=L/count
     if(variant%6){
      // Projecting fascia and a recessed shop window under each canopy.
      part(face,iron,a,2.87,.24,span-.04,.58,.29)
      mesh(face,fascia,shops[variant%5],a,2.87,.395).scale.set(span-.12,.54,1)
      part(face,iron,a+span*.32,1.18,.16,.05,2.28,.1)
      mesh(face,shopsPhoto[(id*3+i+j)%shopsPhoto.length],retail,a,1.55,.09).scale.set(span-.08,3.08,1)
      part(face,[0x37554d,0x993b2d,0x294c62,0xb99558][variant%4],a,2.32,.62,span,.09,1.24).rotation.x=.15
      part(face,cement,a-span/2,1.55,.12,.16,3.1,.25)
      part(face,0x726960,a,.12,.35,span,.21,.7)
     }else mesh(face,fronts[variant%12],fronts.mat,a,1.54,.06).scale.set(span-.1,3,1)
     for(let level=1;level<floors;level++){
      mesh(face,flatsPhoto[(id+i+Math.floor(j/2))%flatsPhoto.length],retail,a,level*3.2+1.6,.065).scale.set(span,3.2,1)
      if(variant%3===1){
       part(face,cement,a,level*3.2+2.96,.36,span,.13,.72)
       part(face,iron,a,level*3.2+1.11,.34,span,.07,.08)
       for(const d of [-1,1])part(face,cement,a+d*(span/2-.08),level*3.2+1.6,.16,.16,3.2,.32)
      }
      if(level>1)part(face,cement,a,level*3.2,.19,span,.14,.42)
     }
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
  g.traverse(o=>{if(o.isMesh){o.castShadow=o.material!==shade;o.receiveShadow=true}})
  return g
 }
 const lines=group(city)
 const leaf=new T.IcosahedronGeometry(1,2)
 function roadside(x,z,rotation,index){
  const g=group(lines)
  g.position.set(x,0,z);g.rotation.y=rotation
  if(index%4){
   part(g,0x654737,0,1.87,0,.21,3.74,.21)
   for(let i=-1;i<=1;i++){
    pipe(g,0x664732,.075,[0,2,0],[i*.95,3.4,0])
    for(let n=0;n<8;n++){
     const angle=n*2.4+x,scale=.55+.24*Math.cos(n+x)
     part(g,[0x547039,0x788d43,0x405e32,0x628144][n%4],i*.87+Math.sin(angle)*.65,3.48+(i===0?.84:0)+n*.16,Math.cos(angle)*.71,scale+.24,scale+.32,scale+.28,leaf)
    }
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
 for(const segment of data.roads){
  const [a,b,c,d,r]=segment[1]>segment[3]?[segment[2],segment[3],segment[0],segment[1],segment[4]]:segment
  const L=Math.hypot(c-a,d-b)
  if(r<3.5||L<12)continue
  const rot=Math.atan2(d-b,c-a)
  const strip=(s,o,w,len,color,y=.079)=>{
   const t=s/L
   part(lines,color,a+(c-a)*t-(d-b)*o/L,y,-b-(d-b)*t-(c-a)*o/L,len,.009,w).rotation.y=rot
  }
  for(const side of [-1,1]){
   strip(L/2,side*(r-.23),.11,L-7,0xb3a57a)
   strip(L/2,side*(r+1),1.96,L-9,0x998b79,.044)
   for(let s=5;s<L-5;s+=2)strip(s,side*(r+.11),.21,1.97,s%4===1?0xddd6c6:0x454440,.106)
  }
  // Only place the median on the divided Traffic Chowk approach.
  if(a>=-35&&a<0&&b>=-235&&b<0&&c>a&&d>b&&a>-35+(b+234)*.19-3){
   strip(L/2,6.75,3.4,L-10,0x8c7961,.085)
   for(let s=6;s<L-6;s+=2.5){
    const x=a+((c-a)*s-(d-b)*6.75)/L,z=-b-((d-b)*s-(c-a)*6.75)/L
    part(lines,iron,x,.57,z,.045,1,.045)
    if(s+2.5<L-6)strip(s+1.25,6.75,.045,2.5,iron,.86)
    if((s-6)%30===0){
     part(lines,0x707572,x,4.6,z,.14,9,.14)
     part(lines,0x5b6263,x,8.6,z,4,.12,.13)
     part(lines,0x253946,x,9.1,z,1.5,.07,1.06).rotation.x=.24
     for(const side of [-1,1])part(lines,0xefe4c4,x+side*2,8.57,z,.68,.14,.32)
    }
   }
  }
  for(let s=7;s<L-5;s+=7)strip(s,0,.135,3.25,0xada997)
  if(L>35)for(let i=-4;i<=4;i++)strip(6,i*.77,.39,2.3,0xe9e5d5,.087)
  for(let s=15;s<L-9;s+=21){
   const side=(Math.floor(s/21)%2?1:-1),o=side*(r+1.59)
   if(side===1&&b<0&&a>=-35&&a<0&&r===4)continue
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
 lines.traverse(o=>{if(o.isMesh){o.castShadow=o.material!==shade;o.receiveShadow=true}})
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
