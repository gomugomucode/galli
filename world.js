(async function(){
 const mode=$('mode'),canvas=$('gl')
 try{
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')
 let lite=typeof useLite==='function'&&useLite()
 const renderer=new T.WebGLRenderer({canvas,antialias:!lite})

 const footprints=await (await fetch(route?'route'+route+'.json':'butwal.json')).json()
 const city=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.04,250)
 city.background=new T.Color(0x9dd7fb)
 city.fog=new T.FogExp2(0xeadfc9,.0105)
 const skyLight=new T.HemisphereLight(0xfffaff,0xb0a398,1.8);city.add(skyLight)
 const sun=new T.DirectionalLight(0xffe0ba,2.3)
 sun.position.set(50,70,30);city.add(sun)
 const V=T.Vector3,metal=0xc7d4e0,black=0x141b24,red=0xd32d16,amber=0xffae24
 const mats=new Map()
 function paint(color){
  if(typeof color==='object')return color
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:color===red ? .24:.62,metalness:color===metal ? .43:.1}))
  return mats.get(color)
 }
 function mesh(parent,g,color,a,b,d){
  const o=new T.Mesh(g,paint(color));o.position.set(a,b,d);parent.add(o);return o
 }
 function group(parent){const g=new T.Group();parent.add(g);return g}
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14)
 function part(parent,color,a,b,d,sx,sy,sz,geo=cube){
  const o=mesh(parent,geo,color,a,b,d);o.scale.set(sx,sy,sz);return o
 }
 function pipe(parent,color,r,p,q){
  const u=new V(...p),end=new V(...q),dir=end.sub(u)
  const o=mesh(parent,new T.CylinderGeometry(r,r,dir.length(),12),color,...u.addScaledVector(dir,.5).toArray())
  o.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize());return o
 }
 // Metres, west positive X. The bike travels toward negative Z.
 const south=s=>{let i=1;while(i<road.length-1&&road[i][0]<s)i++
 const t=(s-road[i-1][0])/(road[i][0]-road[i-1][0])
 return (trace[0][1]-trace[i-1][1]+t*(trace[i-1][1]-trace[i][1]))*.11082}
 const yaw=s=>-Math.atan2(west(s+6)-west(s-6),south(s+6)-south(s-6))
 const at=(s,l=0,y=0)=>new V(west(s)+l,y,-south(s))
 part(city,0xb7a78f,midWest,-.18,-lengthM/2,4000,.24,lengthM+6500)
 // Repeating asphalt and edge paint, including a broken lane divider.
 function texture(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h
  draw(el.getContext('2d'))
  const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 }
 const asphalt=texture(512,512,p=>{
  p.fillStyle='#454950';p.fillRect(0,0,512,512)
  for(let i=0;i<32000;i++){p.fillStyle=i%2?'#fff1':'#0002';p.fillRect(Math.random()*512,Math.random()*512,2,2)}
  p.fillStyle='#eee5cd';p.fillRect(9,0,6,512);p.fillRect(253,0,7,208);p.fillStyle='#efba52';p.fillRect(495,0,7,512)
 })
 function ribbon(left,right,height,material,start=-20,end=lengthM+100){
  const points=[],uv=[],ids=[]
  for(let s=start;s<=end;s+=2){
   let n=points.length/3
   points.push(...at(s,left,height).toArray(),...at(s,right,height).toArray())
   uv.push(0,s/8,1,s/8)
   if(n)ids.push(n-2,n-1,n,n,n-1,n+1)
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals()
  mesh(city,g,material,0,0,0)
 }
 // Rob Tuytel, Asphalt 02, CC0 https://polyhaven.com/a/asphalt_02
 const pilot=route===0
 const pavement=new T.MeshStandardMaterial({roughness:.92,side:T.DoubleSide})
 const walk=new T.MeshStandardMaterial({color:0xb7afa2})
 if(pilot){
  // Separate road paint from the 3m aggregate repeat.
  let seed=998
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const wear=texture(1024,2048,p=>{
   const grad=p.createLinearGradient(0,0,1024,0)
   for(const [x,c] of [[0,'#b49e7ace'],[.08,'#98806722'],[.25,'#15161633'],[.5,'#796d5912'],[.75,'#15161633'],[.92,'#98806722'],[1,'#b49e7ace']])grad.addColorStop(x,c)
   p.fillStyle=grad;p.fillRect(0,0,1024,2048)
   for(const x of [160,365,659,864]){
    p.fillStyle='#14131811'
    for(let j=0;j<6;j++)p.fillRect(x-35+rnd()*40,0,30,2048)
   }
   for(let k=0;k<18;k++){
    let x=rnd()*1024,y=rnd()*2048
    p.beginPath();p.moveTo(x,y)
    for(let j=0;j<24;j++)p.lineTo(x+=rnd()*16-8,y+=rnd()*9)
    p.lineWidth=rnd()*2+.6;p.strokeStyle='#211e1b88';p.stroke()
   }
   p.fillStyle='#e9e3ccce';p.fillRect(21,0,14,2048)
   for(let i=0;i<2048;i+=1024)p.fillRect(504,i,16,380)
   p.fillStyle='#dca64aba';p.fillRect(989,0,14,2048)
   p.globalCompositeOperation='destination-out'
   for(let i=0;i<18000;i++)p.fillRect([20,500,985][i%3]+rnd()*24,rnd()*2048,rnd()*3,rnd()*5)
  })
  wear.repeat.y=.5
  const stripe=new T.MeshStandardMaterial({map:wear,transparent:true,depthWrite:false,roughness:.85})
  const old=new T.MeshLambertMaterial({map:asphalt})
  ribbon(-4,4,0,old,524)
  ribbon(-4,4,0,pavement,-20,524)
  ribbon(-4,4,.003,stripe,-20,524)
  walk.map=texture(256,256,p=>{
   p.fillStyle='#817c71';p.fillRect(0,0,256,256)
   for(let j=0;j<8;j++)for(let i=0;i<4;i++){
    p.fillStyle='hsl(38,10%,'+(74+rnd()*12)+'%)';p.fillRect(i*64,j*32,63,31)
   }
   for(let i=0;i<9500;i++){p.fillStyle='#39291a18';p.fillRect(rnd()*256,rnd()*256,2,2)}
  })
  walk.map.repeat.set(2,3)
  pavement.map=texture(512,512,p=>{
   p.fillStyle='#52504e';p.fillRect(0,0,512,512)
   for(let i=0;i<85000;i++){p.fillStyle=i%2?'#fff2':'#0004';p.fillRect(rnd()*512,rnd()*512,1.5,1.5)}
  })
  for(const [kind,slot] of [['diff','map'],['nor_gl','normalMap']]){
   const url='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_02/asphalt_02_'+kind+'_1k.jpg'
   new T.TextureLoader().load(url,t=>{
    t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(8/3,8/3);t.anisotropy=8
    if(slot==='map')t.colorSpace=T.SRGBColorSpace
    pavement[slot]=t;pavement.needsUpdate=true
   },undefined,()=>console.warn('Asphalt fallback',kind))
  }
  pavement.normalScale.set(.16,.16)
 }else ribbon(-4,4,0,new T.MeshLambertMaterial({map:asphalt}))
 for(const [a,b] of [[-7,-4],[4,7]]){
  if(pilot)ribbon(a,b,.055,walk,-20,524)
  ribbon(a,b,.055,0xd5c4ac,pilot?524:-20)
 }
 // One repeating window bay for each level of the mapped polygons.
 const windows=texture(128,128,p=>{
  p.fillStyle='#fff7ed';p.fillRect(0,0,128,128)
  p.fillStyle='#a69889';p.fillRect(0,0,128,9)
  p.fillStyle='#253a49';p.fillRect(19,28,90,70)
  p.fillStyle='#658293';p.fillRect(23,32,82,40)
  p.fillStyle='#283441';p.fillRect(62,29,5,65)
  p.fillStyle='#ad9680';p.fillRect(14,98,100,7)
 })
 const facades=[0xf9cea4,0xddd7ca,0xf49868,0x9bcac9,0xeeb85a,0xebb7a1].map(color=>new T.MeshLambertMaterial({map:windows,color,side:T.DoubleSide}))
 const references=pilot?butwalPhotos(T,facades,pavement):null
 // OSM roads clipped to the local play area, in metres west and south.
 const lanes=[[24,1562,-48,1563,4],[-48,1563,-87,1563,4],[-87,1563,-125,1563.5,4],[160.4,-35,159,-20,4],[159,-20,151,44,4],[151,44,151,46,4],[151,46,148,62,4],[148,62,140,103,4],[140,103,136,111,4],[136,111,130,123,4],[130,123,121,132,4],[121,132,110,138,4],[110,138,93,145,4],[37,170,45,207,4],[45,207,56,276,4],[56,276,65,349,4],[65,349,65,430,4],[65,430,67,528,4],[67,528,67,592,4],[67,592,68,627,4],[68,627,68,697,4],[68,697,69,769,4],[69,769,70,807,4],[70,807,70,827,4],[70,827,71,856,4],[71,856,72,941,4],[72,941,73,993,4],[73,993,73,995,4],[73,995,73,1012,4],[73,1012,73,1159,4],[73,1159,73,1226,4],[73,1226,75,1261,4],[75,1261,77,1319,4],[77,1319,80,1453,4],[80,1453,81,1487,4],[81,1487,82,1538,4],[82,1538,82,1539,4],[82,1539,82,1548,4],[82,1548,82,1552,4],[37,113,34,96,4],[34,96,14,-1,4],[14,-1,6.3,-35,4],[67,171,70,166,4],[70,166,70,161,4],[70,161,69,156,4],[69,156,67,152,4],[67,152,63,149,4],[63,149,61,147,4],[61,147,59,146,4],[59,146,54,145,4],[54,145,49,145,4],[49,145,45,147,4],[45,147,41,150,4],[41,150,38,154,4],[38,154,36,158,4],[36,158,36,164,4],[36,164,37,170,4],[37,170,41,175,4],[41,175,46,178,4],[46,178,52,179,4],[52,179,58,179,4],[58,179,63,178,4],[63,178,67,171,4],[22,117,26,129,4],[26,129,31,141,4],[31,141,36,158,4],[192,477.3,128,479,2.9],[128,479,87,480,2.9],[87,480,77,481,2.9],[14,-1,18.5,-35,2.9],[82,1567,82,1574,4],[82,1574,83,1580,4],[83,1580,83,1588,4],[83,1588,83.6,1610,4],[93,145,63,149,4],[-125,1214.9,-119,1217,2.9],[-119,1217,-76,1227,2.9],[-76,1227,-45,1233,2.9],[-45,1233,-29,1235,2.9],[-29,1235,-14,1233,2.9],[-14,1233,31,1228,2.9],[31,1228,65,1226,2.9],[65,1226,73,1226,2.9],[86,1012,73,1012,2.9],[73,1012,63,1011,2.9],[63,1011,-82,1007,2.9],[-82,1007,-124,1013,2.9],[-124,1013,-125,1013.4,2.9],[-83,1445,-125,1437.9,2.9],[-125,1317.3,-114,1319,2.9],[-114,1319,-55,1324,2.9],[-55,1324,-15,1327,2.9],[-15,1327,-11,1327,2.9],[-11,1327,26,1324,2.9],[26,1324,67,1321,2.9],[67,1321,77,1319,2.9],[77,1319,92,1316,2.9],[59,146,48,135,4],[48,135,37,113,4],[70,166,86,160,4],[-38,-35,-38,-27,2.9],[-38,-27,-39,33,2.9],[-39,33,-37,83,2.9],[-37,83,-39,134,2.9],[-39,134,-44,203,2.9],[-44,203,-45,248,2.9],[-45,248,-47,286,2.9],[-47,286,-46,322,2.9],[-46,322,-46,360,2.9],[-72.5,-35,-72,-25,2.9],[-72,-25,-70,5,2.9],[-70,5,-68,57,2.9],[-68,57,-73,200,2.9],[-73,200,-74,243,2.9],[-74,243,-80,268,2.9],[-80,268,-91,296,2.9],[-91,296,-110,331,2.9],[-110,331,-125,363,2.9],[45,207,12,211,2.9],[12,211,-11,212,2.9],[-11,212,-44,203,2.9],[-44,203,-73,200,2.9],[-73,200,-119,198,2.9],[-119,198,-125,197.5,2.9],[-74,243,-110,241,2.9],[-110,241,-125,238.7,2.9],[10,356,12,211,2.9],[12,211,26,129,2.9],[-70,5,-116,12,2.9],[-116,12,-125,13.2,2.9],[-38,-27,-69,-27,2.9],[-69,-27,-72,-25,2.9],[-72,-25,-125,-22.2,2.9],[-116,12,-111,42,2.9],[-111,42,-110,61,2.9],[-110,61,-111,78,2.9],[-111,78,-113,108,2.9],[-113,108,-113,113,2.9],[-113,113,-111,130,2.9],[-111,130,-113,161,2.9],[-113,161,-119,198,2.9],[127,570,151,571,2],[151,571,156,566,2],[156,566,166,540,2],[166,540,170,528,2],[170,528,174,520,2],[-76,1227,-70,1185,2.9],[-70,1185,-67,1163,2.9],[-67,1163,-67,1132,2.9],[-67,1132,-71,1090,2.9],[-71,1090,-74,1058,2.9],[-74,1058,-76,1047,2.9],[-76,1047,-82,1007,2.9],[192,508.8,127,513,2],[192,519.4,174,520,2],[174,520,127,522,2],[-125,1011.2,-124,1013,2.9],[78,589,87,589,2],[87,589,126,587,2],[126,587,129,674,2],[129,674,156,686,2],[156,686,175,682,2],[175,682,182,671,2],[182,671,178,592,2],[178,592,192,555.6,2],[87.5,-35,86,-25,2.9],[86,-25,81,36,2.9],[81,36,70,132,2.9],[70,132,61,147,2.9],[166,540,127,541,2],[192,496.8,127,501,2],[-97,1145,-96,1083,2.9],[-96,1083,-99,1059,2.9],[-99,1059,-98,1051,2.9],[-98,1051,-94,1050,2.9],[-94,1050,-76,1047,2.9],[-11,1327,-12,1349,2.9],[-12,1349,-31,1446,2.9],[-114,1319,-116,1264,2.9],[-116,1264,-119,1251,2.9],[-119,1251,-123,1239,2.9],[-123,1239,-119,1217,2.9],[120,1023,192,1022.2,2.9],[192,987.1,144,986,2.9],[-46,1454,-48,1563,2.9],[192,1483.2,100,1486,2.9],[100,1486,96,1487,2.9],[96,1487,81,1487,2.9],[96,1452,100,1452,2.9],[100,1452,192,1448.7,2.9],[-125,1579.7,-87,1580,2],[82,827,89,827,2.9],[89,827,192,825.9,2.9],[84,906,90,906,2.9],[90,906,94,906,2.9],[94,906,192,906,2.9],[83,856,89,856,2.9],[89,856,192,856.5,2.9],[76,348,65,349,2.9],[65,349,43,355,2.9],[43,355,29,356,2.9],[29,356,10,356,2.9],[10,356,-46,360,2.9],[-46,360,-60,363,2.9],[-60,363,-125,363,2.9],[97,1610,97,1580,4],[97,1580,96,1569,4],[96,1569,97,1566,4],[192,1330.6,187,1330,2.9],[187,1330,161,1330,2.9],[161,1330,133,1331,2.9],[133,1331,106,1330,2.9],[106,1330,98,1330,2.9],[98,1330,92,1329,2.9],[127,570,127,541,2],[127,541,127,530,2],[127,530,127,522,2],[127,522,127,513,2],[127,513,127,501,2],[127,501,127,491,2],[127,491,127,489,2],[127,489,128,479,2],[83,1580,79,1582,2],[79,1582,73,1591,2],[73,1591,72.2,1610,2],[146,131,139,138,2],[139,138,126,147,2],[126,147,111,157,2],[111,157,97,162,2],[97,162,88,168,2],[88,168,72,182,2],[72,182,70,188,2],[70,188,69,197,2],[69,197,69,203,2],[69,203,71,222,2],[71,222,80,301,2],[80,301,86,449,2],[86,449,87,480,2],[87,480,86,490,2],[86,490,87,589,2],[87,589,89,807,2],[89,807,89,827,2],[89,827,89,856,2],[89,856,94,906,2],[94,906,95,956,2],[95,956,95,977,2],[95,977,91,1000,2],[91,1000,95,1207,2],[95,1207,97,1284,2],[97,1284,98,1330,2],[98,1330,101,1381,2],[101,1381,100,1452,2],[100,1452,100,1477,2],[100,1477,100,1486,2],[100,1486,103,1548,2],[103,1548,103,1571,2],[103,1571,104,1580,2],[104,1580,105,1590,2],[105,1590,105.8,1610,2],[86,995,84,906,4],[84,906,83,856,4],[83,856,82,827,4],[82,827,81,807,4],[81,807,80,795,4],[80,795,78,589,4],[78,589,77,496,4],[77,496,77,491,4],[77,491,77,481,4],[77,481,76,449,4],[76,449,76,417,4],[76,417,76,389,4],[76,389,76,348,4],[76,348,75,328,4],[75,328,70,293,4],[70,293,68,285,4],[68,285,61,242,4],[61,242,56,205,4],[56,205,58,192,4],[58,192,63,178,4],[82,1552,81,1556,4],[81,1556,81,1560,4],[81,1560,81,1565,4],[81,1565,82,1567,4],[82,1567,86,1568,4],[86,1568,89,1568,4],[89,1568,92,1568,4],[92,1568,94,1567,4],[94,1567,97,1566,4],[97,1553,94,1551,4],[94,1551,90,1551,4],[90,1551,85,1551,4],[85,1551,82,1552,4],[82,1552,79,1553,4],[79,1553,72,1554,4],[72,1554,62,1556,4],[62,1556,52,1557,4],[52,1557,34,1558,4],[34,1558,24,1562,4],[24,1562,35,1565,4],[35,1565,55,1565,4],[55,1565,61,1565,4],[61,1565,69,1565,4],[69,1565,75,1566,4],[75,1566,82,1567,4],[73,993,86,995,2.9],[86,995,91,1000,2.9],[91,1000,120,1023,2.9],[120,1023,189,1080,2.9],[189,1080,192,1082.4,2.9],[192,56.3,185,54,2.9],[185,54,161,47,2.9],[161,47,151,46,2.9],[159,-20,124,-20,2.9],[124,-20,86,-25,2.9],[151,46,141,43,2.9],[141,43,131,41,2.9],[131,41,100,38,2.9],[192,1283.9,142,1283,2.9],[142,1283,97,1284,2.9],[97,1284,91,1284,2.9],[90,1206,95,1207,2.9],[95,1207,122,1207,2.9],[122,1207,192,1203.9,2.9],[192,1079.9,189,1080,2.9],[-21,627,-21,615,2.9],[-21,615,-24,580,2.9],[-29,531,-37,425,2.9],[-37,425,-41,391,2.9],[-41,391,-43,372,2.9],[-43,372,-45,363,2.9],[-45,363,-46,360,2.9],[-29,531,-65,531,2.9],[-65,531,-125,524.9,2.9],[-29,531,67,528,2.9],[-29,531,-24,580,2.9],[100,38,90,37,2.9],[90,37,81,36,2.9],[97,1566,97,1560,4],[97,1560,97,1556,4],[97,1556,97,1553,4],[97,1553,96,1551,4],[96,1551,95,1495,4],[95,1495,96,1487,4],[64,1044,-76,1047,2],[11,1082,-71,1090,2],[73,1159,65,1160,2],[65,1160,-26,1166,2],[-15,1261,-15,1327,2.9],[-113,113,-125,115,2.9],[63,1011,64,1044,2],[64,1044,65,1160,2],[65,1160,65,1226,2],[65,1226,67,1321,2],[67,1321,72,1546,2],[187,1330,182,1376,2.9],[192,1114.5,146,1119,2.9],[-7.8,-35,0,0,4],[0,0,17,99,4],[17,99,22,117,4],[86,160,111,152,4],[111,152,124,142,4],[124,142,140,130,4],[140,130,147,115,4],[147,115,150,107,4],[150,107,159,59,4],[159,59,161,47,4],[161,47,169,-24,4],[169,-24,170.4,-35,4],[76,449,86,449,2],[86,449,192,441.4,2],[192,360.8,176,358,2],[176,358,179,307,2],[179,307,175,299,2],[175,299,167,293,2],[192,-22.3,169,-24,2.9],[192,141.8,190,142,2.9],[190,142,180,140,2.9],[180,140,153,133,2.9],[153,133,146,131,2.9],[146,131,140,130,2.9],[96,1487,96,1452,4],[96,1452,92,1329,4],[92,1329,92,1316,4],[92,1316,91,1284,4],[91,1284,90,1259,4],[90,1259,90,1206,4],[90,1206,86,1012,4],[86,1012,86,995,4],[170,528,127,530,2],[126,587,127,570,2],[127,489,86,490,2],[86,490,77,491,2],[-55,1324,-83,1445,2.9],[-83,1445,-87,1563,2.9],[-87,1580,-86.3,1610,2.9],[68,697,48,698,2],[48,698,33,699,2],[33,699,17,699,2],[-91,296,-101,293,2],[-101,293,-112,291,2],[-112,291,-122,290,2],[-122,290,-124,287,2],[-124,287,-123,284,2],[-123,284,-123,278,2],[-123,278,-123,271,2],[-123,271,-120,251,2],[-120,251,-125,247.7,2],[-125,277.2,-123,278,2],[105,1590,97,1580,2],[-21,627,-52,630,2.9],[-52,630,-60,631,2.9],[-60,631,-62,639,2.9],[-62,639,-64,654,2.9],[-64,654,-65,665,2.9],[-65,665,-64,682,2.9],[-64,682,-64,699,2.9],[65,430,52,430,2],[52,430,31,428,2],[-113,707,-121,701,2],[-121,701,-125,699.7,2]]
 let cityLayer,cityData,cells,excursions=[]
 function nearby(u,z){return cells?cells.get(Math.floor(u/64)+','+Math.floor(z/64))||[]:lanes}
 function surface(rows){
 const surf=[],paving=[]
 for(const [a,b,d,e,r] of rows){
  const len=Math.hypot(d-a,e-b);if(!len)continue
  const dx=(e-b)*r/len,dz=(a-d)*r/len
  const q=[[a-dx,.065,-b+dz],[a+dx,.065,-b-dz],[d+dx,.065,-e-dz],[d-dx,.065,-e+dz]]
  for(const i of [0,1,2,0,2,3]){surf.push(...q[i]);paving.push(i===1||i===2?1:0,i>=2?len/8:0)}
 }
 return {surf,paving}
 }
 globalThis.routeGeometry={lanes,footprints}
 const {surf,paving}=surface(lanes)
 const grid=new T.BufferGeometry()
 grid.setAttribute('uv',new T.Float32BufferAttribute(paving,2))
 const sideRoad=texture(256,256,p=>{
  p.fillStyle='#53565a';p.fillRect(0,0,256,256)
  for(let i=0;i<12000;i++){p.fillStyle=i%2?'#fff1':'#0002';p.fillRect(Math.random()*256,Math.random()*256,1,1)}
 })
 grid.setAttribute('position',new T.Float32BufferAttribute(surf,3));grid.computeVertexNormals()
 const streets=mesh(city,grid,new T.MeshLambertMaterial({map:sideRoad,side:T.DoubleSide}),0,0,0)
 streets.visible=false
 async function loadDistrictRoads(){
  try{
   const {extra,river}=await (await fetch('lanes17.json')).json()
   cityData=await fetch('city.json').then(r=>r.json()).catch(()=>null)
   if(cityData){
    if(cityData.extension){
     extra.push(...cityData.extension.roads)
     river.push(cityData.extension.river)
     excursions=butwalLandmarks({T,city,group,mesh,part,pipe,texture,batchStatic,data:cityData})
    }
    globalThis.routeGeometry.places=cityData.places.concat(excursions)
    const key=([a,b,c,d])=>[[a,b],[c,d]].map(p=>p.map(Math.round).join(',')).sort().join('/')
    const existing=new Set(extra.map(key))
    for(const r of cityData.roads)if(!existing.has(key(r)))extra.push(r)
    cityLayer=butwalStreets({T,city,group,mesh,part,pipe,texture,batchStatic,facades,iron,cement,fronts,shops,data:cityData})
   }
   const index=new Map()
   for(const row of extra){
    const [a,b,c,d]=row
    for(let x=Math.floor((Math.min(a,c)-8)/64);x<=Math.floor((Math.max(a,c)+8)/64);x++)
     for(let y=Math.floor((Math.min(b,d)-8)/64);y<=Math.floor((Math.max(b,d)+8)/64);y++){
      const k=x+','+y
      if(!index.has(k))index.set(k,[])
      index.get(k).push(row)
     }
   }
   const {surf,paving}=surface(extra),next=new T.BufferGeometry()
   next.setAttribute('position',new T.Float32BufferAttribute(surf,3))
   next.setAttribute('uv',new T.Float32BufferAttribute(paving,2));next.computeVertexNormals()
   streets.geometry=next;grid.dispose();cells=index;lanes.splice(0,lanes.length,...extra)
   globalThis.routeGeometry.river=river
   buildTour(river)
   if(atlasDialog.open)drawAtlas()
  }catch(err){console.warn('Using local corridor',err)}
 }
 function onStreet(u,z,margin=0){
  return (typeof nearby==="function"?nearby(u,z):lanes).some(([a,b,d,e,r])=>{
   const dx=d-a,dz=e-b,t=clamp(((u-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
   return (u-a-t*dx)**2+(z-b-t*dz)**2<(r-.25+margin)**2
  })
 }
 function buildTour(river){
  const water=group(city)
  for(const branch of river)for(let i=1;i<branch.length;i++){
   const [a,b]=branch[i-1],[c,d]=branch[i],angle=Math.atan2(d-b,c-a)
   for(const [width,y,color] of [[b< -350?88:36,-.032,0xb6b59a],[b< -350?59:25,-.015,0x458d99]]){
    part(water,color,(a+c)/2,y,-(b+d)/2,Math.hypot(c-a,d-b)+7,.035,width).rotation.y=angle
   }
  }
  batchStatic(water)
  const stops=cityData?[...cityData.places,['Market galli',268,522]]:[['Traffic Chowk',0,0],['Milanchowk',west(lengthM),south(lengthM)],['Market galli',268,522]]
  for(const [,,ring,,name] of landmarks21){
   if(name==='3 floors')continue
   const mean=k=>ring.reduce((n,p)=>n+p[k],0)/ring.length
   stops.push([name==='kalika cinema hall'?'Kalika Cinema Hall':name==='aasish church'?'Aasish Church':name,mean(0),mean(1)])
  }
  stops.push(...excursions)
  const choices=stops.map(([name,x,y,np,heading],i)=>{
   let best=Infinity,point
   for(const [a,b,c,d] of lanes){
    const dx=c-a,dz=d-b,l=dx*dx+dz*dz
    if(!l)continue
    const t=clamp(((x-a)*dx+(y-b)*dz)/l,0,1)
    const u=a+t*dx,z=b+t*dz,dist=Math.hypot(x-u,y-z)
    if(dist<best){
     best=dist
     const direction=(t>.5?-1:1)
     const angle=i===0?-.19:Math.atan2(-dx*direction,dz*direction)
     const look=i<3?0:Math.atan2(u-x,y-z)-angle
     point={u,z,angle,pan:Math.atan2(Math.sin(look),Math.cos(look)),distance:0,edge:false}
    }
   }
   if(name==='Shree Kanti Secondary School'){
    point={u:115,z:-740.3,angle:1.46,pan:0,distance:0,edge:false,school:true}
   }
   if(name.startsWith('Tinau Bridge')){point.angle=heading;point.pan=0}
   if(name==='Jitgadhi Fort'){point.angle=2.78;point.pan=0}
   if(name==='Siddhababa Temple')point.pan=0
   return {name,np,point,best}
  }).filter(s=>s.best<100)
  const start=$('destination'),map=$('stops3d')
  map.add(new Option('Explore Butwal…',''))
  choices.forEach(({name},i)=>{for(const el of [start,map])el.add(new Option(name,String(i)))})
  function visit(i){
   if(walking||!globalThis.drawWorld)return
   if(!roam)toggleRide()
   resetView();globalThis.cityGuide?.clear();Object.assign(roam,choices[i].point,{lift:0,slip:0,steering:0,pressure:0,throttle:0,viewpoint:choices[i].name,school:!!choices[i].point.school,arrival:performance.now()})
   v=lean=0;keys={};auto=riding=paused=mapPaused=false
   $('south').textContent=choices[i].name
   if(atlasDialog.open)atlasDialog.close()
   resetTiming();hud()
  }
  globalThis.guideSouth=south
  globalThis.cityGuide=createGuide(lanes,choices,visit)
  map.onchange=()=>{if(map.value!=='')visit(+map.value);map.value=''}
  $('startPlace').onclick=()=>{leaveMenu();visit(+start.value)}
  $('startPlaces').hidden=!globalThis.drawWorld
 }
 function freeRide(){
  let u=west(pos),z=south(pos)
  if(!onStreet(u,z)) [u,z]=[0,0]
  const state={u,z,angle:yaw(pos),distance:0,edge:false,slip:0,lift:0,steering:0,pressure:0,throttle:0,
   step(dt){
    if(keys.w)riding=true
    v=driveSpeed(this,dt,.62)
    const input=Number(!!keys.d)-Number(!!keys.a)
    const bike=config[0]<4,wet=config[2]===1
    const drift=keys.x&&v>4&&config[0]<3&&!keys.hard
    const response=profiles[config[0]][3]
    this.steering+=(input-this.steering)*(1-Math.exp(-dt*(input?response:18)))
    // Limit cornering force with speed. Preserve foot-assisted turns at a stop.
    const grip=(wet?5.2:7.8)*(1-.35*this.pressure)
    const turnLimit=Math.min(.78+v*.28,bike?1.52:1.05,grip/Math.max(v,.1))
    const yawRate=this.steering*(drift?1.67:turnLimit)*(1-this.lift*.65)
    const bank=bike?Math.atan(v*yawRate/9.81):yawRate*.1
    lean+=(bank/.58-lean)*(1-Math.exp(-dt*8))
    this.slip+=((drift?this.steering*.46:0)-this.slip)*(1-Math.exp(-dt*6))
    this.lift+=((keys.r&&v>3&&!drift&&!this.pressure&&config[0]<3?.41:0)-this.lift)*(1-Math.exp(-dt*4))
    if(drift)v=Math.max(0,v-3.8*dt)
    const heading=this.angle+this.slip-yawRate*dt*.5
    this.angle-=yawRate*dt
    const a=this.u-Math.sin(heading)*v*dt,b=this.z+Math.cos(heading)*v*dt
    if(!onStreet(a,b)){v=0;auto=false;this.edge=true;return}
    if(v>0)this.edge=false
    this.u=a;this.z=b;this.distance+=v*dt
   },
   map(){
    m.save();m.clearRect(0,0,232,348);m.translate(116,174)
    m.strokeStyle='#88a2a8';m.lineCap='round'
    for(const [a,b,d,e,r] of lanes){
     if(Math.min(a,d)>this.u+120||Math.max(a,d)<this.u-120||Math.min(b,e)>this.z+180||Math.max(b,e)<this.z-180)continue
     m.lineWidth=r*2;m.beginPath();m.moveTo(a-this.u,this.z-b);m.lineTo(d-this.u,this.z-e);m.stroke()
    }
    globalThis.cityGuide?.draw(m,x=>x-this.u,y=>this.z-y)
    m.rotate(-this.angle);m.fillStyle='#e0fc61';m.beginPath();m.moveTo(0,-17);m.lineTo(12,13);m.lineTo(0,8);m.lineTo(-12,13);m.fill();m.restore()
   }}
  return state
 }
 function toggleRide(){
  resetView()
  globalThis.cityGuide?.clear()
  roam=roam?null:freeRide()
  if(pilot)streets.material=pavement;streets.visible=!!roam;v=lean=0;paused=auto=riding=false;keys={}
  $('north').textContent=roam?'South ↑':'Traffic Chowk'
  $('south').textContent=roam?'Butwal':'Milanchowk'
  $('explore').textContent=roam?'Back to jobs':'Free ride'
  hud()
 }
 $('explore').onclick=toggleRide

 const shops=['बुटवल चिया घर','मिठो म:म:','फूल पसल','गल्लि मोटर्स','बुटवल बजार'].map((title,i)=>{
  const map=texture(512,256,p=>{
   p.fillStyle='#303945';p.fillRect(0,0,512,256)
   for(let j=0;j<5;j++){p.fillStyle=j%2?'#53818e':'#a0b9b9';p.fillRect(8+j*101,84,92,159)}
   p.fillStyle=['#b33321','#1a7382','#a12756','#17588a','#237254'][i];p.fillRect(0,0,512,78)
   p.fillStyle='#fff4cd';p.font='bold 52px sans-serif';p.textAlign='center';p.fillText(title,256,60)
  })
  return new T.MeshLambertMaterial({map,side:T.DoubleSide})
 })
 // Original illustrative shopfronts. Share one atlas across the corridor.
 const iron=0x35393b,cement=0xc3b9aa,ink=0x252731
 const names=['बुटवल चिया घर','लुम्बिनी फार्मेसी','सिद्धार्थ मोबाइल','ताजा फलफूल','न्यू गल्ली मोटर्स','शुभ किराना पसल','मिठो मःमः','सुनचाँदी पसल','रुपन्देही हार्डवेयर','फूल पसल','बुटवल पुस्तक भण्डार','मिलन खाजा घर']
 const english=['TEA & COFFEE','PHARMACY','MOBILE REPAIR','FRUIT MARKET','BIKE SERVICE','GENERAL STORE','MOMO HOUSE','JEWELLERS','HARDWARE','FLORIST','BOOKS & STATIONERY','LOCAL KITCHEN']
 const colors=['#972b23','#17634c','#144c89','#b56016','#222c39','#006463','#ae3426','#802642','#235381','#aa4060','#285468','#924029']
 const fronts=[],photos=[]
 const facade19=new T.MeshLambertMaterial({visible:false})
 if(pilot){
  for(let k=0;k<6;k++){
   const g=new T.PlaneGeometry(),uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(k%2+.015+.97*uv.getX(j))/2,(2-Math.floor(k/2)+.02+.96*uv.getY(j))/3)
   photos.push(g)
  }
 }
 if(pilot){
  const atlas=texture(2048,768,p=>{
   names.forEach((name,i)=>{
    p.save();p.translate(i%4*512,Math.floor(i/4)*256)
    p.fillStyle='#252932';p.fillRect(0,0,512,256)
    for(let j=0;j<3;j++){
     let x=6+j*168
     if(j===2&&i%3===0){
      for(let y=80;y<255;y+=4){p.fillStyle='#727b80';p.fillRect(x,y,162,3)}
     }else{
      p.fillStyle=j===1?'#282525':'#465156';p.fillRect(x,80,162,173)
      if(j!==1)for(let r=0;r<4;r++){
       for(let k=0;k<9;k++){
        p.fillStyle=['#cbac65','#90714d','#ac4c3a','#859886','#d5c8ae'][(k*r+i+k+j)%5]
        p.fillRect(x+6+k*17,111+r*32,13,-(10+(i+k*7)%16))
       }
       p.fillStyle='#262323';p.fillRect(x,111+r*32,162,5)
      }
      p.fillStyle='#ffffff20';p.fillRect(x,81,71,165)
      p.fillStyle='#12191c';p.fillRect(x+70,81,5,170)
     }
    }
    p.fillStyle=colors[i];p.fillRect(0,0,512,78)
    p.fillStyle='#ffefc5';p.fillRect(4,73,504,3)
    p.textAlign='center';p.font='bold 43px sans-serif';p.fillText(name,256,46,480)
    p.font='bold 16px Arial';p.fillText(english[i]+'   •   BUTWAL',256,67)
    p.restore()
   })
  })
  const mat=new T.MeshStandardMaterial({map:atlas,emissiveMap:atlas,emissive:0xffffff,emissiveIntensity:.22})
  for(let i=0;i<12;i++){
   const geo=new T.PlaneGeometry(1,1),uv=geo.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(i%4+.005+uv.getX(j)*.99)/4,(2-Math.floor(i/4)+.01+uv.getY(j)*.98)/3)
   fronts.push(geo)
  }
  fronts.mat=mat
  fetch('textures19.json').then(r=>r.json()).then(({image})=>{
   const src=new Image()
   src.onload=()=>{
    const p=atlas.image.getContext('2d')
    for(let i=0;i<12;i++){
     const x=i%4*512,y=Math.floor(i/4)*256
     p.save()
     p.globalAlpha=.85
     p.drawImage(src,0,128,256,128,x,y,512,78)
     p.fillStyle=colors[i];p.fillRect(x,y,512,78)
     p.restore()
     p.fillStyle='#fff6dd';p.textAlign='center';p.font='bold 43px sans-serif';p.fillText(names[i],x+256,y+46,480)
     p.font='bold 16px Arial';p.fillText(english[i]+'   •   BUTWAL',x+256,y+67)
     for(let j=0;j<3;j++){
      const produce=[3,5,6,11].includes(i)&&j!==1
      p.globalAlpha=produce?.96:.68
      p.drawImage(src,produce?j*128:256,produce?256:i%2*128,256,128,x+7+j*168,y+(produce?153:81),159,produce?99:170)
     }
     p.globalAlpha=1
    }
    atlas.needsUpdate=true
    const map=new T.Texture(src);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
    facade19.map=map;facade19.visible=true;facade19.needsUpdate=true
    $('photo19').textContent='Butwal photos · loaded'
   }
   src.src='data:image/jpeg;base64,'+image
  }).catch(()=>{})
 }
 function frontage(face,id,width,floors){
  const count=Math.max(1,Math.round(width/6)),w=width/count
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*w,k=(id+i*5)%12
   mesh(face,fronts[k],fronts.mat,x,1.56,.08).scale.set(w-.14,3,1)
   part(face,cement,x-w/2,1.6,.11,.19,3.2,.31)
   part(face,iron,x,2.23,.53,w-.08,.09,1.03).rotation.x=.11
   part(face,0x938b80,x,.12,.32,w-.1,.2,.62)
   if(i===0&&id%3!==1){
    const sign=group(face);sign.position.set(x-w*.41,3.65,.84);sign.rotation.y=Math.PI/2
    part(sign,iron,0,0,0,1.55,.72,.105)
    for(const side of [-1,1]){
     const g=fronts[k].clone(),uv=g.attributes.uv
     for(let j=0;j<4;j++)uv.setY(j,(2-Math.floor(k/4)+.7+(j<2?.29:0))/3)
     mesh(sign,g,fronts.mat,0,0,side*.06).scale.set(1.52,.66,1)
     sign.children[sign.children.length-1].rotation.y=side<0?Math.PI:0
    }
   }
  }
  for(let j=1;j<Math.min(5,floors);j++){
   const y=j*3.2
   for(let n=0;n<count;n++)mesh(face,photos[id%3===0?0:1],facade19,(n-(count-1)/2)*w,y+1.6,.065).scale.set(w-.15,3,1)
   part(face,cement,0,y,.46,width,.2,1.05)
   for(const h of [.43,.95])part(face,iron,0,y+h,.94,width,.055,.055)
   for(let n=0;n<=count*4;n++)part(face,iron,width*(n/(count*4)-.5),y+.48,.94,.045,.95,.045)
   if(j===1&&id%2)part(face,cement,width*.34,y+2,.28,.86,.56,.5)
  }
  part(face,cement,0,floors*3.2,.16,width,.38,.34)
  if(id%3===0)mesh(face,new T.CylinderGeometry(.62,.62,1.42,12),ink,0,floors*3.2+.71,-1.3)
 }
 const chunks=new Map()
 // Market galli building footprints © OpenStreetMap contributors, ODbL.
 const mapped20=pilot?[[348726810,0,[[249,539],[250,543],[242,543],[242,539]],[249.5,541,4.1,1.3258]],[984137250,0,[[212,508],[207,508],[207,510],[212,510]],[209.5,508,5,3.1416]],[984137251,0,[[213,505],[207,504],[207,506],[213,507]],[210,506.5,6.1,3.3067]],[984137252,0,[[217,498],[214,498],[214,503],[216,504]],[214,500.5,5,4.7124]],[984137253,0,[[222,488],[214,489],[214,496],[218,496],[218,499],[223,498]],[214,492.5,7,4.7124]],[984137254,0,[[222,482],[214,482],[214,480],[212,480],[212,487],[222,487]],[218,482,8,6.2832]],[984137255,0,[[231,482],[226,482],[226,488],[228,488],[228,485],[231,485]],[228.5,482,5,6.2832]],[984137256,0,[[232,489],[230,489],[230,489],[227,490],[228,502],[233,502]],[227.5,496,12,4.6292]],[984137257,0,[[236,488],[233,488],[234,501],[237,500]],null],[984137258,0,[[250,482],[237,482],[237,490],[248,490],[248,490],[251,490]],[243.5,482,13,6.2832]],[984137259,0,[[254,482],[252,482],[252,490],[254,490]],[254,486,8,1.5708]],[984137260,0,[[245,495],[242,495],[242,493],[238,493],[238,496],[240,496],[240,498],[244,499]],[240,493,4,6.2832]],[984137261,0,[[245,500],[238,501],[239,504],[245,504]],[245,502,4,1.5708]],[984137262,0,[[252,498],[250,498],[250,500],[246,500],[247,504],[253,504]],[252.5,501,6.1,1.4056]],[984137263,0,[[234,509],[214,507],[214,510],[215,510],[215,516],[216,516],[216,521],[218,522],[218,529],[230,530],[233,530]],[215,513,6,4.7124]],[984137264,0,[[240,522],[234,522],[234,530],[240,530]],null],[984137265,0,[[247,525],[245,525],[245,524],[243,524],[243,525],[241,525],[241,533],[247,533]],[247,529,8,1.5708]],[984137266,0,[[253,522],[248,522],[248,532],[253,532]],[253,527,10,1.5708]],[984137267,0,[[207,530],[203,530],[203,533],[207,533]],[205,533,4,0]],[984137268,0,[[204,538],[202,537],[199,546],[202,546]],[200.5,541.5,9.5,5.0341]],[984137269,0,[[219,533],[210,533],[210,543],[219,543]],[210,538,10,4.7124]],[984137270,0,[[230,543],[225,543],[225,548],[229,548]],null],[984137271,0,[[229,534],[222,534],[222,542],[229,542],[229,540],[226,540],[226,538],[229,538]],[222,538,8,4.7124]],[984137272,0,[[239,542],[236,542],[235,538],[230,538],[230,547],[239,546]],null],[984137273,0,[[241,538],[237,538],[237,541],[241,541]],null],[984137274,0,[[223,553],[215,553],[215,556],[223,556]],null],[984137275,0,[[228,553],[225,553],[225,557],[228,557]],null],[984137276,0,[[235,550],[229,551],[230,559],[235,559]],null],[984137277,0,[[236,550],[236,560],[248,560],[248,555],[246,555],[245,550]],[248,557.5,5,1.5708]],[984137278,0,[[254,549],[249,549],[246,549],[246,551],[251,551],[250,556],[253,556]],[253.5,552.5,7.1,1.7127]],[984137279,0,[[257,553],[254,554],[254,558],[249,558],[249,563],[252,562],[253,573],[258,573]],[257.5,563,20,1.5208]],[984137281,0,[[206,590],[200,588],[199,590],[205,592]],null],[984137282,0,[[228,578],[224,578],[225,587],[229,587]],null],[984137283,0,[[233,567],[227,568],[227,572],[233,571]],null],[984137284,0,[[211,553],[201,553],[201,562],[211,562]],[201,557.5,9,4.7124]],[984137285,0,[[209,572],[199,571],[198,577],[209,578]],[198.5,574,6.1,4.8775]],[984137286,0,[[209,567],[200,566],[199,570],[209,571]],[199.5,568,4.1,4.9574]],[984137287,0,[[213,665],[206,665],[206,667],[212,668]],null],[984137288,0,[[247,585],[239,586],[239,589],[247,589]],[247,587,4,1.5708]],[984137289,0,[[259,576],[256,576],[256,588],[259,588]],[259,582,12,1.5708]],[984137290,0,[[258,589],[256,589],[256,591],[237,591],[237,589],[234,589],[234,594],[259,594]],[258.5,591.5,5.1,1.3734]],[984137291,0,[[260,596],[258,596],[258,595],[237,595],[237,599],[260,599]],null],[984137292,0,[[262,609],[258,609],[258,614],[262,614]],[262,611.5,5,1.5708]],[984137293,0,[[256,607],[239,608],[239,616],[256,616]],[256,611.5,9,1.5708]],[984137294,0,[[261,599],[231,600],[232,625],[261,625],[261,620],[238,620],[238,603],[261,603]],[261,601,4,1.5708]],[984137295,0,[[215,603],[203,603],[203,609],[215,609]],[203,606,6,4.7124]],[984137296,0,[[229,604],[216,604],[216,608],[229,609]],null],[984137297,0,[[217,615],[214,615],[214,610],[209,610],[209,620],[220,619],[220,618],[217,618]],null],[984137298,0,[[229,612],[218,612],[218,617],[229,617]],null],[984137299,0,[[228,618],[221,618],[221,621],[222,621],[222,623],[228,623]],null],[984137300,0,[[226,625],[223,625],[223,629],[227,628]],null],[984137301,0,[[209,630],[206,630],[206,632],[209,632]],null],[984137302,0,[[214,635],[207,634],[207,636],[214,636]],null],[984137303,0,[[215,638],[210,638],[210,641],[215,641]],null],[984137304,0,[[263,628],[247,628],[247,640],[263,640]],[263,634,12,1.5708]],[984137305,0,[[244,642],[232,642],[232,656],[240,656],[240,652],[244,652]],null],[984137306,0,[[259,646],[246,645],[245,655],[259,655]],[259,650.5,9,1.5708]],[984137307,0,[[239,658],[232,657],[231,668],[238,669]],null],[984137308,0,[[247,673],[240,673],[240,679],[247,679]],null],[984137309,0,[[246,680],[235,680],[234,688],[246,688]],null],[984137310,0,[[244,691],[232,690],[232,693],[244,694]],null],[984137311,0,[[248,693],[245,693],[245,703],[248,703]],null],[984137312,0,[[224,694],[219,693],[219,698],[210,698],[210,702],[224,702]],null],[984137313,0,[[265,695],[256,695],[256,700],[253,700],[253,696],[250,695],[250,700],[250,700],[250,703],[250,703],[250,705],[253,705],[253,707],[265,707]],[265,701,12,1.5708]],[984137314,0,[[254,681],[249,681],[249,684],[254,684]],null],[984137315,0,[[266,686],[254,686],[253,693],[265,694]],[265.5,690,8.1,1.6952]],[984137316,0,[[265,674],[252,674],[252,678],[257,678],[257,684],[265,683]],[265,678.5,9,1.5708]],[984137317,0,[[226,673],[213,672],[213,669],[207,669],[206,685],[226,685]],null],[984137318,0,[[255,667],[239,666],[238,672],[255,673]],[255,670,6,1.5708]],[984137319,0,[[262,666],[257,666],[257,673],[263,672]],[262.5,669,6.1,1.4056]],[984137320,0,[[218,689],[209,690],[209,694],[218,694]],null],[984139259,0,[[356,453],[356,449],[348,450],[348,454]],[348,452,4,4.7124]],[984139260,0,[[348,448],[341,447],[340,453],[347,454]],[347.5,451,6.1,-1.4056]],[984139261,0,[[345,454],[341,454],[342,466],[346,466]],[344,466,4,3.1416]],[984139262,0,[[366,464],[365,453],[346,455],[347,466]],[346.5,460.5,11,4.6217]],[984139265,0,[[338,553],[336,546],[323,549],[325,556]],[337,549.5,7.3,-1.8491]],[984139266,0,[[339,544],[338,537],[324,540],[325,547]],[324.5,543.5,7.1,4.5705]],[984139267,0,[[320,612],[320,605],[316,605],[316,612]],[320,608.5,7,1.5708]],[984139268,0,[[315,610],[315,599],[303,599],[303,610]],[315,604.5,11,1.5708]],[984139269,0,[[297,628],[297,623],[287,623],[287,628]],[287,625.5,5,4.7124]],[984139270,0,[[298,622],[298,612],[284,612],[284,622]],[284,617,10,4.7124]],[984139271,0,[[308,622],[308,612],[300,612],[300,623]],[308,617,10,1.5708]],[984139272,0,[[289,599],[285,599],[284,607],[289,607]],[284.5,603,8.1,4.8367]],[984139273,0,[[301,609],[301,598],[290,598],[291,609]],[290.5,603.5,11,4.6217]],[984139274,0,[[308,584],[308,579],[299,580],[299,584]],[308,581.5,5,1.5708]],[984139275,0,[[318,576],[310,577],[310,584],[319,583]],[318.5,579.5,7.1,1.4289]],[984139276,0,[[316,575],[315,565],[309,566],[309,576]],[315.5,570,10,1.4711]],[984139277,0,[[309,578],[308,573],[299,573],[299,579]],[308.5,575.5,5.1,1.3734]],[984139278,0,[[298,573],[282,573],[283,586],[298,586]],[282.5,579.5,13,4.6356]],[984139279,0,[[317,549],[317,540],[310,540],[310,548]],[317,544.5,9,1.5708]],[984139280,0,[[304,547],[304,539],[295,539],[295,547]],[304,543,8,1.5708]],[984139281,0,[[303,555],[303,550],[292,549],[292,555]],[303,552.5,5,1.5708]],[984139282,0,[[295,566],[295,559],[290,559],[290,566]],[290,562.5,7,4.7124]],[984139283,0,[[289,550],[281,550],[281,571],[289,571]],[281,560.5,21,4.7124]],[984139284,0,[[290,549],[290,542],[278,542],[278,549]],[278,545.5,7,4.7124]],[984139285,0,[[290,540],[290,535],[277,535],[277,539]],[277,537,4,4.7124]],[984139286,0,[[290,524],[278,524],[278,534],[290,534]],[278,529,10,4.7124]],[984139287,0,[[300,529],[300,524],[292,523],[292,529]],[300,526.5,5,1.5708]],[984139288,0,[[296,522],[297,512],[278,511],[277,521]],[277.5,516,10,4.8121]],[984139289,0,[[312,520],[312,507],[304,507],[304,520]],[312,513.5,13,1.5708]],[984139290,0,[[300,504],[300,498],[293,499],[293,504]],[296.5,498.5,7.1,6.1413]],[984139291,0,[[314,506],[314,499],[302,499],[302,506]],[314,502.5,7,1.5708]],[984139292,0,[[292,490],[281,490],[281,504],[292,504]],[281,497,14,4.7124]],[984139298,0,[[375,522],[373,515],[358,520],[361,527]],[374,518.5,7.3,1.2925]],[984139299,0,[[364,515],[361,507],[354,510],[357,518]],[362.5,511,8.5,-1.9296]],[984139300,0,[[370,502],[368,495],[351,500],[354,507]],[369,498.5,7.3,1.2925]],[984139301,0,[[365,492],[363,484],[349,487],[351,496]],[364,488,8.2,1.3258]],[984139302,0,[[352,481],[352,476],[346,476],[347,482]],[349,476,6,6.2832]],[984139303,0,[[364,479],[364,474],[353,475],[353,480]],[364,476.5,5,1.5708]],[984139325,0,[[377,649],[376,637],[357,638],[357,650]],[376.5,643,12,1.4877]],[984139326,0,[[375,635],[374,626],[356,628],[357,637]],[374.5,630.5,9.1,1.4601]],[984139327,0,[[373,625],[372,619],[355,619],[355,625]],[372.5,622,6.1,1.4056]],[984139328,0,[[365,616],[365,607],[354,608],[354,617]],[365,611.5,9,-1.5708]],[984139329,0,[[361,597],[360,591],[351,592],[352,598]],[355.5,591.5,9.1,3.0309]],[984139330,0,[[362,588],[362,583],[351,585],[352,590]],[362,585.5,5,1.5708]],[984139331,0,[[361,575],[360,570],[345,573],[346,578]],[360.5,572.5,5.1,1.3734]],[984139332,0,[[362,567],[361,563],[347,566],[348,570]],[361.5,565,4.1,1.3258]],[984139333,0,[[359,562],[358,558],[348,561],[349,564]],[358.5,560,4.1,1.3258]],[984139334,0,[[358,556],[355,543],[346,545],[349,558]],[356.5,549.5,13.3,1.344]],[984139335,0,[[349,540],[347,531],[339,533],[342,542]],[348,535.5,9.2,1.3521]],[984139336,0,[[342,558],[341,553],[325,558],[326,562]],[325.5,560,4.1,4.4674]],[984139337,0,[[341,565],[340,560],[326,562],[327,568]],[326.5,565,6.1,4.5472]],[984139338,0,[[343,574],[342,568],[326,572],[328,578]],[327,575,6.3,4.3906]],[984139339,0,[[336,584],[335,578],[325,579],[326,585]],[335.5,581,6.1,-1.7359]],[984139340,0,[[344,582],[343,575],[336,576],[338,584]],[337,580,8.2,4.4674]],[984139341,0,[[340,599],[339,592],[331,593],[331,600]],[331,596.5,7,4.7124]],[984139342,0,[[343,606],[341,599],[332,602],[334,608]],[333,605,6.3,4.3906]],[984139343,0,[[347,616],[347,608],[328,610],[329,618]],[328.5,614,8.1,4.588]],[984139344,0,[[350,629],[349,621],[329,622],[329,631]],[349.5,625,8.1,1.4464]],[984139345,0,[[350,639],[350,630],[333,631],[334,640]],[350,634.5,9,1.5708]],[984139346,0,[[331,643],[325,643],[324,656],[331,656]],[331,649.5,13,-1.5708]],[984139348,0,[[354,666],[353,661],[348,662],[349,667]],[350.5,661.5,5.1,6.0858]],[984139349,0,[[362,669],[361,659],[355,660],[356,670]],[358,659.5,6.1,6.118]],[984139350,0,[[366,670],[357,670],[357,680],[367,680]],[361.5,670,9,6.2832]],[984139351,0,[[371,695],[370,684],[363,685],[363,695]],[366.5,684.5,7.1,2.9997]],[984139380,0,[[300,700],[299,689],[289,689],[289,700]],[294.5,700,11,3.1416]],[984139381,0,[[315,704],[315,688],[300,688],[300,705]],[315,696,16,1.5708]],[984139382,0,[[333,700],[333,689],[325,689],[325,700]],[329,689,8,3.1416]],[984139383,0,[[342,698],[342,681],[334,682],[334,698]],[338,698,8,3.1416]],[984139384,0,[[350,696],[350,684],[343,684],[343,695]],[346.5,695.5,7.1,3.2835]],[984139385,0,[[347,679],[344,661],[338,663],[342,681]],[341,662,6.3,5.9614]],[984139386,0,[[337,674],[337,665],[330,666],[331,674]],[333.5,665.5,7.1,6.1413]],[984139387,0,[[326,670],[325,662],[316,663],[318,672]],[320.5,662.5,9.1,6.1725]],[984139388,0,[[329,685],[328,672],[319,673],[320,686]],[323.5,672.5,9.1,6.1725]],[984139389,0,[[310,672],[310,663],[305,663],[305,673]],[307.5,663,5,6.2832]],[984139390,0,[[303,680],[303,669],[288,669],[288,680]],[295.5,669,15,6.2832]],[984139391,0,[[298,658],[299,651],[289,651],[288,657]],[294,651,10,3.1416]],[984139392,0,[[311,658],[311,651],[302,652],[302,658]],[306.5,651.5,9.1,3.0309]],[984139393,0,[[307,647],[306,639],[300,640],[300,648]],[303.5,647.5,7.1,2.9997]],[984139394,0,[[297,648],[296,641],[287,642],[288,649]],[292.5,648.5,9.1,3.0309]],[984139395,0,[[295,629],[287,629],[288,640],[295,640]],[287.5,634.5,11,4.6217]],[984139396,0,[[305,638],[305,628],[296,628],[296,638]],[305,633,10,1.5708]],[984139397,0,[[319,642],[320,630],[310,629],[309,641]],[319.5,636,12,1.6539]],[984140639,0,[[236,449],[226,450],[227,455],[236,454]],[231.5,454.5,9.1,3.0309]],[984140640,0,[[244,447],[237,448],[238,454],[231,455],[232,459],[245,457]],[244.5,452,10,1.4711]],[984140643,0,[[219,461],[216,461],[216,459],[210,459],[211,469],[220,468]],[215.5,468.5,9.1,3.0309]],[984140644,0,[[226,461],[223,461],[223,457],[220,457],[220,469],[226,469]],[223,469,6,3.1416]],[984140645,0,[[233,462],[228,462],[228,464],[226,464],[226,469],[233,469]],[229.5,469,7,3.1416]],[984140646,0,[[243,462],[239,462],[239,459],[234,459],[235,471],[243,470]],[239,470.5,8.1,3.0172]],[984140647,0,[[253,459],[244,459],[244,464],[253,463]],[253,461,4,1.5708]],[984140648,0,[[254,464],[244,464],[244,472],[254,472]],[249,472,10,3.1416]],[1361196947,0,[[207,448],[185,450],[186,465],[207,461]],[196,449,22.1,6.1925]]]:[]
 // OSM building ways. Levels 3 and २ are mapped. Metres per floor remain approximate.
 const landmarks21=pilot?[[346231706,0,[[654,596],[659,619],[653,621],[648,597]],null,"aasish church"],[352407963,3,[[650,1561],[654,1571],[646,1573],[642,1563]],null,"3 floors"],[951503459,0,[[237,1629],[237,1647],[200,1647],[200,1629]],null,"kalika cinema hall"],[972761346,0,[[1497,693],[1507,688],[1499,672],[1489,677]],null,"Survey Office Butwal"],[983803423,0,[[330,860],[323,860],[323,864],[330,864]],null,"UniTech Nepal IT Solution Pvt. Ltd."],[984196227,0,[[-178,-184],[-184,-184],[-183,-172],[-185,-172],[-185,-163],[-183,-163],[-182,-161],[-177,-161]],null,"Naso Specialty Cafe"],[984460248,0,[[-211,966],[-241,957],[-243,965],[-245,964],[-250,979],[-226,986],[-225,982],[-232,979],[-230,973],[-223,975],[-221,970],[-215,972],[-216,975],[-213,975]],null,"Paicho Pasal Pvt. Ltd."],[984464125,0,[[174,1480],[174,1467],[147,1468],[148,1481]],null,"Regent Hospitality, Butwal"],[1125092710,0,[[126,-863],[124,-855],[145,-852],[140,-846],[133,-764],[146,-764],[152,-822],[153,-844],[148,-851],[149,-861]],null,"Shree Kanti Secondary School"],[1455396854,2,[[-317,1614],[-325,1614],[-325,1612],[-339,1613],[-338,1615],[-348,1616],[-347,1625],[-349,1625],[-349,1638],[-345,1638],[-345,1646],[-334,1646],[-334,1648],[-324,1648],[-324,1645],[-315,1644],[-315,1636],[-312,1636],[-313,1625],[-316,1625]],null,"नेपाल पुलिस बहुउद्देश्यीय भवन"],[1458654981,0,[[1333,533],[1320,503],[1274,521],[1311,544]],null,"Everest comfort footware pvt. Ltd."]]:[]
 const sites21=new Map(),edits22=new Map()
 globalThis.routeGeometry.sites=landmarks21
 // Add OSM blocks only once, retaining the existing named models.
 const districts=new Map()
 if(pilot){
  const seen=new Set([...footprints,...mapped20,...landmarks21].map(b=>b[0]))
  const blocks=await fetch('blocks.json').then(r=>r.json()).catch(()=>[])
  // These component outlines are already represented by the joined school wing.
  for(const id of [984217301,984217302,984217303,984217304,984270130])seen.add(id)
  for(const block of blocks)if(!seen.has(block[0]))districts.set(block[0],block)
 }
 const zones20=new Map(),bounds20=mapped20.concat(landmarks21,[...districts.values()]).map(([,,p])=>{
  const x=p.map(q=>q[0]),z=p.map(q=>q[1])
  return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]
 })
 footprints.push(...districts.values(),...mapped20,...landmarks21)
 for(const [id,levels,ring,mapped,site] of footprints){
  const floors=id===1125092710?4:levels||(site?2:2+id%4),height=floors*3.2
  const shape=new T.Shape(ring.map(([a,b])=>new T.Vector2(a,b)))
  const roof=new T.ShapeGeometry(shape)
  roof.rotateX(-Math.PI/2)
  const section=districts.has(id)?[Math.floor(ring[0][0]/90),Math.floor(ring[0][1]/90)].join(","):Math.floor(ring[0][1]/90)
  const zone=mapped!==undefined,parts=zone?zones20:chunks
  if(!parts.has(section))parts.set(section,group(city))
  const block=site?group(city):group(parts.get(section))
  if(site)sites21.set(block,ring[0])
  mesh(block,roof,0xa99e8c,0,height,0)
  const points=[],uv=[]
  ring.forEach(([a,b],i)=>{
   const [d,e]=ring[(i+1)%ring.length],n=Math.max(1,Math.round(Math.hypot(d-a,e-b)/3.5))
   points.push(a,0,-b,d,0,-e,d,height,-e,a,0,-b,d,height,-e,a,height,-b)
   uv.push(0,0,n,0,n,floors,0,0,n,floors,0,floors)
  })
  const walls=new T.BufferGeometry()
  walls.setAttribute('position',new T.Float32BufferAttribute(points,3));walls.setAttribute('uv',new T.Float32BufferAttribute(uv,2));walls.computeVertexNormals()
  mesh(block,walls,facades[id%facades.length],0,0,0)
  // Face the road from the nearest long edge.
  let front,nearest=40
  ring.forEach(([a,b],i)=>{
   const [d,e]=ring[(i+1)%ring.length],mid=(a+d)/2,z=(b+e)/2
   const delta=mid-west(z),span=Math.hypot(a-d,b-e)
   if(Math.abs(delta)<nearest&&Math.abs(e-b)>3&&span>4){
    nearest=Math.abs(delta);front=[mid,z,span,Math.atan2(e-b,d-a),delta]
   }
  })
  if(site){
   // Align the entrance, canopy and lettering with the longest exterior wall.
   const area=ring.reduce((s,[x,y],j)=>{const [u,v]=ring[(j+1)%ring.length];return s+x*v-y*u},0)
   let edge=0,span=0
   ring.forEach(([x,y],j)=>{const [u,v]=ring[(j+1)%ring.length],l=Math.hypot(u-x,v-y);if(l>span){edge=j;span=l}})
   const [x,y]=ring[edge],[u,v]=ring[(edge+1)%ring.length],face=group(block)
   face.position.set((x+u)/2,0,-(y+v)/2);face.rotation.y=Math.atan2(v-y,u-x)+(area<0?Math.PI:0)
   edits22.set(String(id),{block,face:face.clone(false),height,span,site})
   const width=Math.min(10,span*.93)
   // Stylized architectural details, separate from the surveyed outline.
   if(id===951503459){
    part(face,0x8c292a,0,3.8,.8,width+2,1.65,1.8)
    for(let i=-10;i<=10;i++)part(face,0xffdc89,i*.51,3.16,1.76,.13,.13,.1)
    for(const side of [-1,1]){
     part(face,0x902628,side*5.5,2.45,.45,.48,4.9,.9)
     part(face,0xffcb67,side*5.5,2.45,.94,.12,4.9,.08)
    }
   }
   if(id===346231706){
    part(face,0xfff3d7,0,height+1,0,.22,2.5,.2)
    part(face,0xfff3d7,0,height+1.42,0,1.55,.22,.2)
   }
   if(id===1125092710){
    part(block,references.yard,111,-.032,804,44,.04,76)
    // Map the four-storey school frontage to both long wings.
    ring.forEach(([a,b],j)=>{
     const [c,d]=ring[(j+1)%ring.length],L=Math.hypot(c-a,d-b)
     if(L<19)return
     const wing=group(block)
     wing.position.set((a+c)/2,0,-(b+d)/2)
     wing.rotation.y=Math.atan2(d-b,c-a)+(area<0?Math.PI:0)
     const count=Math.max(1,Math.round(L/34))
     for(let i=0;i<count;i++){
      const geo=new T.PlaneGeometry(L/count,height),uv=geo.attributes.uv
      ;[[71,112],[410,92],[71,228],[410,222]].forEach(([s,t],n)=>uv.setXY(n,s/520,1-t/390))
      mesh(wing,geo,references.school,L*((i+.5)/count-.5),height/2,.035)
     }
     for(let k=1;k<=4;k++)part(wing,0x893f32,0,k*3.2-.15,.38,L,.32,.83)
     for(let k=0;k<=L;k+=4.2)part(wing,0xaabc8a,k-L/2,6.4,.55,.21,12.8,.21)
    })
    for(let k=1;k<floors;k++){
     part(face,0x893f32,0,k*3.2,.55,span,.18,1.2)
     part(face,0x194665,0,k*3.2+1,1.08,span,.09,.08)
     for(let x=-span/2;x<span/2;x+=.8)part(face,0x194665,x,k*3.2+.5,1.08,.06,1,.06)
    }
   }
   part(face,iron,0,1.36,.11,Math.min(3.5,width),2.72,.22)
   part(face,cement,0,2.8,.68,width,.15,1.42)
   for(const s of [-1,1])part(face,cement,s*width*.44,1.37,1.25,.22,2.75,.22)
   if(site!=='3 floors'){
    const sign=texture(512,80,p=>{
     p.fillStyle='#134542';p.fillRect(0,0,512,80);p.fillStyle='#fff4d6';p.textAlign='center';p.font='bold 39px sans-serif';p.fillText(id===951503459?"KALIKA CINEMA HALL":site,256,54,482)
    })
    mesh(face,new T.PlaneGeometry(width,.91),new T.MeshBasicMaterial({map:sign}),0,id===951503459?3.92:3.21,id===951503459?1.73:1.42)
   }
   continue
  }
  if(zone){
   if(districts.has(id)){
    const [x,z]=ring[0]
    part(block,0x344044,x,height+.57,-z,1.1,1.12,1.1,new T.CylinderGeometry(.54,.54,1,8))
   }
   if(mapped){
    const [x,z,width,rot]=mapped,face=group(block)
    face.position.set(x,0,-z);face.rotation.y=rot
    const n=Math.ceil(width/8),span=width/n
    for(let j=0;j<n;j++){
     const offset=span*(j-(n-1)/2)
     mesh(face,fronts[(id+j)%12],fronts.mat,offset,1.55,.08).scale.set(span-.11,3,1)
     for(let k=1;k<floors;k++)mesh(face,photos[id%2],facade19,offset,1.6+k*3.2,.07).scale.set(span-.12,3.02,1)
    }
    part(face,cement,0,3.16,.41,width,.16,.9)
   }
   continue
  }
  if(front){
   const [a,b,span,angle,delta]=front
   const face=group(block);face.position.set(a,0,-b)
   face.rotation.y=angle+(Math.sign(Math.sin(angle))===Math.sign(delta)?Math.PI:0)
   if(pilot&&nearest<26&&nearest>6)frontage(face,id,Math.min(span,18),floors)
   else mesh(face,new T.PlaneGeometry(Math.min(span,10),3),shops[id%5],0,1.53,.065)
   part(face,0xf6d9a6,0,3.08,.38,Math.min(span,10),.12,.85)
  }

 }
 // Bake stationary geometry once per neighbourhood and material. Retain
 // independent culling for each block instead of drawing the entire city.
 function batchStatic(root){
  root.updateMatrixWorld(true)
  const sets=new Map()
  root.traverse(o=>{
   if(!o.isMesh)return
   let batch=sets.get(o.material)
   if(!batch){batch={position:[],normal:[],uv:[]};sets.set(o.material,batch)}
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   g.applyMatrix4(o.matrixWorld)
   for(const attr of ['position','normal','uv']){
    const values=g.getAttribute(attr).array
    for(let i=0;i<values.length;i++)batch[attr].push(values[i])
   }
   g.dispose()
  })
  root.clear()
  for(const [mat,attrs] of sets){
   const geometry=new T.BufferGeometry()
   for(const [name,array] of Object.entries(attrs))
    geometry.setAttribute(name,new T.Float32BufferAttribute(array,name==='uv'?2:3))
   geometry.computeBoundingSphere()
   mesh(root,geometry,mat,0,0,0)
  }
 }
 for(const block of [...chunks.values(),...zones20.values(),...sites21.keys()])batchStatic(block)
 if(pilot&&$('place22')){
  const select=$('place22')
  for(const [id,item] of edits22){
   const option=document.createElement('option');option.value=id
   option.textContent=item.site==='3 floors'?'OSM '+id:item.site
   select.append(option)
  }
  function refresh22(){
   const item=edits22.get(select.value)
   $('height22').value=item.measured||''
   $('photo22').value=''
   $('info22').textContent='Mapped wall '+item.span.toFixed(1)+' m · '+(item.measured?'entered height '+item.measured+' m':'estimated height '+item.height.toFixed(1)+' m')+(item.plane?' · photo applied':'')
  }
  function apply22(id,data){
   const item=edits22.get(id)
   if(!item)return
   item.measured=data?.height||0
   item.block.scale.y=item.measured?item.measured/item.height:1
   if(item.plane){
    const o=item.plane;o.removeFromParent();o.geometry.dispose();o.material.map.dispose();o.material.dispose();item.plane=null
   }
   if(data?.photo){
    const map=new T.TextureLoader().load(data.photo);map.colorSpace=T.SRGBColorSpace
    const plane=mesh(item.block,new T.PlaneGeometry(item.span,item.height),new T.MeshLambertMaterial({map}),0,0,0)
    plane.position.copy(item.face.position);plane.rotation.copy(item.face.rotation);plane.translateZ(.045);plane.position.y=item.height/2
    item.plane=plane
   }
   if(id===select.value)refresh22()
  }
  select.onchange=refresh22
  select.value='951503459';refresh22()
  $('field22').hidden=false
  globalThis.applySite22=apply22
  if(globalThis.fieldDB22)for(const id of edits22.keys())fieldDB22(id).then(data=>{if(data)apply22(id,data)}).catch(()=>{})
 }
 const lamp=new T.MeshStandardMaterial({color:0x49525a,emissive:0xffcf84})
 const street=[]
 for(let s=4;s<lengthM+40;s+=route?46:20){
  const g=group(city),side=s%40===4?-1:1
  g.position.copy(at(s,side*5));g.rotation.y=yaw(s)
  part(g,0x424851,0,3.4,0,.1,6.8,.1)
  part(g,metal,-side*.8,6.8,0,1.7,.09,.1)
  part(g,lamp,-side*1.6,6.72,0,.65,.14,.32)
  part(g,0x674631,-side*10.7,1.5,0,.25,3,.25)
  for(let j=0;j<3;j++)mesh(g,new T.IcosahedronGeometry(1.65,1),[0x427747,0x689747,0x84a44b][j],-side*10.7+j*.55,3.2+j*.64,j*.55)
  if(route){
   const n=Math.floor(s/46)
   for(const d of [-1,1]){
    const offset=d*46-side*5
    part(g,[0x8a964c,0xb2a458,0x708344,0xcba458][(n+(d+1))%4],offset,-.067,0,72,.04,45)
   }
  }
  street.push([s,g])
 }
 if(pilot){
  // Keep junctions clear. Fill only unmapped gaps with illustrative shop rows.
  const bounds=footprints.map(([, ,ring])=>{
   const a=ring.map(p=>p[0]),b=ring.map(p=>p[1])
   return [Math.min(...a),Math.max(...a),Math.min(...b),Math.max(...b)]
  })
  for(const side of [-1,1])for(let s=7;s<lengthM;s+=13){
   const u=west(s)+side*12,z=south(s)
   if(bounds.some(([a,b,c,d])=>u+5>a&&u-5<b&&z+6>c&&z-6<d))continue
   if([-5,0,5].some(d=>onStreet(u,z+d)||onStreet(u-side*3,z+d)))continue
   const block=group(city),id=s+(side+1)*7,floors=2+id%3
   block.position.set(u,0,-z);block.rotation.y=-side*Math.PI/2
   part(block,facades[id%6],0,1.6,0,11.6,3.2,8)
   for(let j=1;j<floors;j++)for(const k of [-1,0,1])part(block,facades[id%6],k*3.86,j*3.2+1.6,0,3.86,3.2,8)
   const face=group(block);face.position.z=4
   frontage(face,id,11.6,floors);street.push([s,block])
  }
  for(let s=1;s<lengthM;s+=31){
   const g=group(city),u=west(s)-5.75,z=-south(s)
   g.position.set(u,0,z)
   mesh(g,new T.CylinderGeometry(.095,.17,9,9),cement,0,4.5,0)
   part(g,iron,0,8.51,0,2.16,.1,.11)
   part(g,iron,0,5.85,0,.47,.64,.42)
   mesh(g,new T.TorusGeometry(.35,.045,5,20),ink,.17,5.12,0).rotation.y=Math.PI/2
   for(const x of [-.93,0,.93])part(g,iron,x,8.7,0,.12,.32,.12)
   const end=Math.min(lengthM,s+31)
   for(let i=0;i<6;i++){
    const x=[-.93,0,.93,.12,-.1,.05][i],y=i<3?8.85:6.53-(i-3)*.22
    const path=new T.QuadraticBezierCurve3(new V(x,y,0),new V(x+(west(end)-west(s))/2,y-(i<3?1.1:2.1+i*.09),(-z-south(end))/2),new V(x+west(end)-west(s),y,-south(end)-z))
    mesh(g,new T.TubeGeometry(path,10,i===4?.043:.019,4,false),ink,0,0,0)
   }
   street.push([s,g])
  }
 }
 // Mobile-friendly market carts: one shared atlas, batched by the existing
 // 80 m street groups. These are illustrative vendors, not surveyed shops.
 if(pilot){
  const titles=['चिया र नास्ता','ताजा फलफूल','फूलमाला','तातो मःमः']
  const palette=['#883627','#17644f','#ba5922','#234667','#dfad69','#322b27','#ece1bf','#95a0a4','#e8a731','#ac3924','#71853d','#e68129']
  const fabric=texture(512,256,p=>{
   for(let n=0;n<4;n++){
    p.fillStyle=palette[n];p.fillRect(0,n*48,512,48)
    p.fillStyle='#fff9d9';p.textAlign='center';p.font='bold 37px sans-serif'
    p.fillText(titles[n],256,n*48+37,450)
   }
   palette.forEach((color,n)=>{p.fillStyle=color;p.fillRect(n*42,192,42,64)})
  })
  fabric.wrapS=fabric.wrapT=T.ClampToEdgeWrapping
  const cartMat=new T.MeshLambertMaterial({map:fabric})
  const cacheGeo=new Map()
  function cartPiece(g,n,x,y,z,w,h,d,shape=cube){
   const key=shape.id+':'+n
   if(!cacheGeo.has(key)){
    const geo=shape.clone(),uv=geo.attributes.uv
    for(let j=0;j<uv.count;j++){
     if(n<0)uv.setXY(j,.02+.96*uv.getX(j),1-((-n-1)*48+46-44*uv.getY(j))/256)
     else uv.setXY(j,(n*42+21)/512,.125)
    }
    cacheGeo.set(key,geo)
   }
   return part(g,cartMat,x,y,z,w,h,d,cacheGeo.get(key))
  }
  const produce=new T.IcosahedronGeometry(1,0),pot=new T.CylinderGeometry(.5,.47,1,10)
  const label=new T.PlaneGeometry(),tire=new T.TorusGeometry(.26,.038,5,12)
  for(let n=0;n<20;n++){
   const s=14+n*80,side=n%2?1:-1,type=(n+1)%4
   if(controls.some(([d])=>Math.abs(s-d-4)<7))continue
   const u=west(s)+side*5.12,z=south(s)
   if(side<0&&Math.abs(s-1-Math.round((s-1)/31)*31)<2)continue
   if([-1.3,0,1.3].some(d=>onStreet(u,z+d)||onStreet(u+.63*side,z+d)))continue
   const cart=group(city)
   cart.position.set(u,.055,-z);cart.rotation.y=-side*Math.PI/2
   cartPiece(cart,type,0,.61,0,2.08,.43,.87)
   cartPiece(cart,4,0,.85,0,2.19,.085,.99)
   for(const d of [-1,1]){
    cartPiece(cart,5,d*.95,1.56,-.36,.057,1.55,.057)
    for(const k of [-1,1])cartPiece(cart,5,d*.73,.302,k*.44,1,1,1,tire)
   }
   for(let j=-3;j<=3;j++)cartPiece(cart,j%2?type:6,j*.335,2.32,0,.337,.06,1.29).rotation.x=.13
   cartPiece(cart,type,0,2.08,.59,2.36,.34,.069)
   cartPiece(cart,-type-1,0,2.08,.628,2.31,.32,1,label)
   if(type===0||type===3){
    for(let j=0;j<3;j++){
     const x=j*.52-.53,h=type===0?.34:.44
     cartPiece(cart,7,x,.895+h/2,0,.42,h,.42,pot)
     cartPiece(cart,6,x,.91+h,0,.45,.044,.45,pot)
     cartPiece(cart,5,x,.96+h,0,.084,.064,.084,pot)
    }
   }else{
    for(let j=0;j<3;j++){
     cartPiece(cart,4,j*.66-.66,.96,0,.6,.13,.7)
     for(let k=0;k<6;k++)cartPiece(cart,type===1?8+j:11-j%2,j*.66-.86+.2*(k%3),1.09,.24-.37*Math.floor(k/3),.125,.123,.155,produce)
    }
   }
   street.push([s,cart])
  }
 }


 // Street groups share materials, including emissive lights.
 const sections=new Map()
 for(const [s,obj] of street){
  const id=Math.floor(s/80)
  if(!sections.has(id))sections.set(id,group(city))
  sections.get(id).add(obj)
 }
 street.length=0
 for(const [id,obj] of sections){batchStatic(obj);street.push([id*80+40,obj])}
 // Route boards are illustrative, not surveyed street furniture.
 for(const [s,label] of route?[[20,stops[route]],[lengthM-110,stops[route+1]]]:[[12,'बुटवल'],[190,'बुटवल'],[750,'मिलनचोक'],[1510,'बुटवल']]){
  const board=group(city);board.position.copy(at(s,-5.6));board.rotation.y=yaw(s)
  part(board,metal,0,1.52,0,.08,3,.08)
  const sign=texture(512,192,p=>{
   p.fillStyle='#056150';p.fillRect(0,0,512,192);p.lineWidth=9;p.strokeStyle='white'
   p.strokeRect(6,6,500,180);p.fillStyle='white';p.font='bold 62px sans-serif';p.textAlign='center'
   p.fillText(label,256,84);p.font='bold 36px Arial';p.fillText(stops[route+1].toUpperCase()+'  ↑',256,149)
  })
  mesh(board,new T.PlaneGeometry(3.15,1.18),new T.MeshBasicMaterial({map:sign}),0,2.7,.05)
 }
 const oval19=new T.SphereGeometry(1,9,7),limb19=new T.CylinderGeometry(.77,1,1,8)
 const walkers=Array.from({length:24},(_,i)=>{
  const body=group(city),legs=[],arms=[],knees=[]
  const skin=[0xad714e,0x885338,0xc48b62,0x945d42][i%4],cloth=[0x245364,0x94342c,0xc38c43,0x345b50,0x58374c][i%5],pants=i%3?0x263444:0x51453d
  const ball=(g,c,x,y,z,a,b,d)=>part(g,c,x,y,z,a,b,d,oval19)
  body.scale.setScalar(.91+i%6*.024)
  ball(body,cloth,0,1.12,0,.216,.344,.143)
  ball(body,cloth,0,1.31,0,.248,.12,.135)
  ball(body,pants,0,.847,0,.193,.122,.135)
  if(i%3===1&&i%7!==1)part(body,cloth,0,.875,0,.24,.43,.162,limb19)
  ball(body,skin,0,1.427,0,.074,.11,.075)
  ball(body,skin,0,1.585,-.013,.114,.154,.126)
  ball(body,black,0,1.674,.009,.12,.091,.136)
  ball(body,skin,0,1.575,-.132,.022,.034,.024)
  if(i%3===1)ball(body,black,0,1.55,.101,.109,.175,.077)
  if(i%4===0){
   ball(body,0x53372a,0,1.16,.155,.175,.238,.098)
   ball(body,0x865438,0,1.08,.218,.143,.097,.048)
   for(const d of [-1,1])pipe(body,0x382d28,.021,[d*.13,1.38,.09],[d*.16,1.09,-.108])
  }
  if(i%3===1){
   const scarf=i%2?0xf1bb67:0xab304a
   ball(body,scarf,0,1.375,0,.189,.073,.151)
   if(i%7!==1)ball(body,scarf,.099,1.144,-.181,.05,.246,.031).rotation.z=.085
  }else if(i%5===2){
   part(body,0x763432,0,1.73,.015,.132,.118,.14,limb19).rotation.z=.1
  }
  for(const d of [-1,1]){
   ball(body,skin,d*.111,1.58,0,.018,.033,.024)
   ball(body,black,d*.045,1.609,-.127,.012,.008,.008)
   const leg=group(body);leg.position.set(.098*d,.845,0);legs.push(leg)
   part(leg,pants,0,-.197,0,.091,.415,.099,limb19).rotation.z=Math.PI
   const knee=group(leg);knee.position.y=-.39;knees.push(knee)
   part(knee,pants,0,-.187,0,.071,.39,.078,limb19).rotation.z=Math.PI
   const shoe=group(knee);shoe.position.y=-.395
   knee.userData.shoe=shoe.id
   ball(shoe,black,0,0,-.042,.079,.059,.146)
   ball(shoe,0xc4baa8,0,-.037,-.049,.08,.023,.149)
   ball(shoe,0x474344,0,.035,-.08,.058,.03,.069)
   const arm=group(body);arms.push(arm);arm.position.set(d*.212,1.31,0)
   ball(arm,cloth,d*.023,-.12,0,.074,.191,.082)
   ball(arm,i%2?cloth:skin,d*.039,-.384,-.045,.055,.158,.059).rotation.x=.32
   if(i%2)ball(arm,0xe6d5bb,d*.039,-.468,-.075,.056,.021,.055).rotation.x=.32
   ball(arm,skin,d*.039,-.535,-.101,.049,.076,.047)
  }
  // Rotate shoulders independently from the hip joints and bend at the elbows.
  const chest=group(body);chest.position.y=.89
  for(const child of [...body.children]){
   if(child===chest||legs.includes(child)||child.position.y<.9)continue
   chest.add(child);child.position.y-=.89
  }
  body.userData.chestId=chest.id
  for(const arm of arms){
   const elbow=group(arm);elbow.position.y=-.255
   for(const child of [...arm.children]){
    if(child===elbow||child.position.y>-.26)continue
    elbow.add(child);child.position.y+=.255
   }
   arm.userData.elbowId=elbow.id
  }
  return {body,legs,arms,knees,start:i*65+10,side:i%2?1:-1}
 })
 // Interpolate the original Blender curves by distance, independent of FPS.
 function pose(curve,phase){
  const frame=(phase-Math.floor(phase))*curve.length,i=Math.floor(frame)%curve.length
  // Periodic cubic interpolation keeps joint velocity continuous at each key.
  const n=curve.length,t=frame-Math.floor(frame)
  const a=curve[(i+n-1)%n],b=curve[i],c=curve[(i+1)%n],d=curve[(i+2)%n]
  return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
 }
 function walkCycle(body,legs,knees,arms,phase,run=false){
  const c=motionClips
  body.userData.running=run
  const chest=body.getObjectById(body.userData.chestId)
  chest.rotation.set(run?-.18:-.035,-1.65*pose(c.pelvis,phase),0)
  if(body.userData.portraitId){
   const head=chest.getObjectById(body.userData.portraitId)
   blink(head)
   head.rotation.y=Math.PI+.14*Math.sin(walkTime*.91+body.id)+.6*pose(c.pelvis,phase)
   head.rotation.x=(run?.14:.025)+.022*Math.sin(phase*4*Math.PI)
  }
  body.position.y+=pose(run?c.runRise:c.hipRise,phase)
  body.rotation.y+=pose(c.pelvis,phase)
  body.rotation.z=.022*Math.sin(phase*Math.PI*2)+pose(c.shoulderRoll,phase)*.4
  for(let side=0;side<2;side++){
   const t=phase+side*.5
   legs[side].rotation.x=pose(run?c.runThigh:c.thigh,t)
   knees[side].rotation.x=pose(run?c.runKnee:c.knee,t)
   const shoe=knees[side].getObjectById(knees[side].userData.shoe)
   shoe.rotation.x=-legs[side].rotation.x-knees[side].rotation.x-pose(run?c.runPitch:c.anklePitch,t)
   arms[side].rotation.x=pose(run?c.runArm:c.shoulder,t)
   arms[side].getObjectById(arms[side].userData.elbowId).rotation.x=run?1.01:.09+.11*Math.cos(t*2*Math.PI)
  }
 }

 // Fictional shopfronts on mapped streets. Reuse a bounded set of GPU buffers.
 const quarter=group(city),plots=[],crowd=[],pools=new Map()
 const wheel18=new T.TorusGeometry(.28,.065,6,14),tank18=new T.CylinderGeometry(.68,.68,1.3,10)
 const stamp=new T.Object3D(),base=new T.Object3D(),tint=new T.Color()
 const wall18=new T.MeshLambertMaterial(),walls=[0xc3a891,0xe0c799,0xb27959,0x9bada1,0xd1b7a5,0xb89381]
 let lastU=Infinity,lastZ=Infinity,oldLite
 function put(g,color,x,y,z,w,h,d,rz=0,ry=0){
  let o=pools.get(g)
  if(!o){
   o=new T.InstancedMesh(g,photos.includes(g)?facade19:fronts.includes(g)?fronts.mat:wall18,g===cube?3200:photos.includes(g)?270:100)
   o.count=0;o.frustumCulled=false;quarter.add(o);pools.set(g,o)
  }
  stamp.position.set(x,y,z);stamp.rotation.set(0,ry,rz);stamp.scale.set(w,h,d);stamp.updateMatrix()
  stamp.matrix.premultiply(base.matrix);o.setMatrixAt(o.count,stamp.matrix)
  if(color!==null)o.setColorAt(o.count,tint.setHex(color))
  o.count++
 }
 function rowHouse({x,z,yaw,seed},n){
  base.position.set(x,.06,-z);base.rotation.y=yaw;base.updateMatrix()
  const floors=1+seed%3,H=3.2+floors*2.9,accent=[0x943b2d,0x1b635f,0xb97a2a,0x315470][seed%4]
  put(cube,walls[seed%6],0,H/2,-3.9,8,H,7.8)
  put(fronts[seed%12],null,0,1.55,.03,7.82,3,1)
  put(cube,accent,0,2.42,.58,7.97,.15,1.25)
  put(cube,0xbcae99,0,.07,.84,8,.14,1.68)
  for(let j=0;j<floors;j++){
   let y=3.15+j*2.9
   for(const x of [-1.97,1.97])put(photos[seed%3===0?0:seed%2?1:3],null,x,y+1.43,.14,3.89,2.69,1)
   put(cube,0xe2d9c6,0,y,.4,8.2,.18,1.12)
   for(let k of [-2.55,0,2.55]){
    put(cube,0x35434a,k,y+1.36,.055,1.68,1.88,.11)
    put(cube,0x94a5a5,k,y+1.36,.12,.065,1.88,.04)
    put(cube,0x323539,k,y+.56,.91,.06,1,.06)
   }
   put(cube,0x33363a,0,y+1,.91,8,.07,.07)
   put(cube,accent,0,y+.45,.91,8,.38,.08)
  }
  put(cube,0xbcb4a7,0,H,-3.55,8.3,.2,8.7)
  put(tank18,0x242627,2,H+.76,-1.4,1,1,1)
  if(n%3===0){
   put(cube,0x265459,-1,1.14,.58,.47,.72,.28)
   put(cube,0xb97952,-1,1.68,.58,.31,.36,.29)
   put(cube,0x242124,-1,1.88,.58,.33,.12,.31)
   for(const k of [-1.26,-.74])put(cube,0xb97952,k,1.27,.77,.12,.14,.47)
   put(photos[4+seed%2],null,-1,1.19,1.61,2.33,.42,1)
   put(cube,0x835231,-1,.68,1.26,2.4,.86,.85)
   put(cube,accent,-1,2.13,1.23,2.7,.14,1.24)
   for(let k of [-2,0])put(cube,0x434033,k,1.55,1.27,.05,1.15,.05)
   for(let k=0;k<6;k++)put(cube,[0xeb992a,0x92a344,0xae3920][k%3],-1.95+k*.38,1.24,1.25,.34,.26,.68)
  }
  if(n%2===0){
   for(let k of [1.25,2.67])put(wheel18,0x191c21,k,.35,1.97,1,1,1)
   put(cube,0x2e3338,1.9,.53,1.97,1.5,.23,.35)
   put(cube,accent,2.18,.79,1.97,.65,.36,.42,.19)
   put(cube,0x212327,1.51,.87,1.97,.83,.16,.39,-.09)
   put(cube,0xaaa79d,2.55,.76,1.97,.09,.97,.1,.31)
   put(cube,0x24262b,2.42,1.22,1.97,.09,.08,.69)
   put(cube,0xffeab9,2.69,1,1.97,.2,.25,.25)
  }
 }
 function district(){
  quarter.visible=!!(pilot&&roam&&cells&&roam.z> -1250&&!(roam.u>290&&roam.z< -270))
  if(!quarter.visible)return
  const {u,z}=roam
  if(Math.hypot(u-lastU,z-lastZ)<18&&oldLite===lite)return
  lastU=u;lastZ=z;oldLite=lite;plots.length=0;crowd.length=0
  for(const o of pools.values())o.count=0
  const range=lite?80:122,ways=new Set()
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)
   for(const road of nearby(u+i*64,z+j*64))ways.add(road)
  const candidates=[]
  for(const [a,b,c,d,r] of ways){
   const L=Math.hypot(c-a,d-b),count=Math.floor(L/10)
   for(let k=0;k<count;k++){
    const t=(k+.5)/count,X=a+t*(c-a),Z=b+t*(d-b)
    if(Math.hypot(X-u,Z-z)>range||Z>=-35&&Z<1610&&X>=-110&&X<184)continue
    for(const side of [-1,1]){
     const nx=side*(d-b)/L,nz=side*(a-c)/L
     const x=X+nx*(r+2.6),y=Z+nz*(r+2.6)
     const cx=x+nx*3.9,cz=y+nz*3.9
     if(cityData?.tiles[Math.floor(cx/100)+','+Math.floor(cz/100)])continue
     if(onStreet(cx,cz,5.9)||onStreet(x,y,1.7))continue
     candidates.push({x,z:y,cx,cz,yaw:Math.atan2(-nx,nz),seed:Math.abs(Math.round(X*71+Z*53+side*11)),dist:Math.hypot(cx-u,cz-z)})
    }
   }
  }
  for(const p of candidates.sort((a,b)=>a.dist-b.dist)){
   if(plots.some(q=>Math.hypot(q.cx-p.cx,q.cz-p.cz)<9.3))continue
   if(bounds20.some(([a,b,c,d])=>p.cx>a-5&&p.cx<b+5&&p.cz>c-5&&p.cz<d+5)){
    if(p.dist<42&&crowd.length<(lite?3:5))crowd.push(p)
    continue
   }
   rowHouse(p,Math.floor(p.seed/7));plots.push(p)
   if(plots.length>=(lite?24:44))break
  }
  for(const o of pools.values()){
   o.visible=o.count>0;o.instanceMatrix.needsUpdate=true
   if(o.instanceColor)o.instanceColor.needsUpdate=true
  }
  crowd.push(...plots.slice(0,(lite?4:8)-crowd.length))
 }
 if(pilot&&$('visit18'))$('visit18').onclick=()=>{
  if(!cells||walking)return
  if(!roam)toggleRide()
  globalThis.cityGuide?.clear();$('south').textContent='Market galli'
  Object.assign(roam,{u:268,viewpoint:null,school:false,pan:0,z:522.2,angle:-Math.atan2(10,171),distance:0,edge:false})
  v=lean=0;keys={};auto=riding=false;mapPaused=false;atlasDialog.close()
 }
 let fair
 function buildFair(){
  const f=new T.Scene();f.background=new T.Color(0xb4d5dc);f.fog=new T.Fog(0xe0d8b9,38,120)
  f.add(new T.HemisphereLight(0xfff5e0,0xb89978,1.8))
  const light=new T.DirectionalLight(0xffdfac,2.2);light.position.set(-12,23,9);f.add(light)
  const land=group(f)
  for(const z of [8,54]){
   part(land,0x778f52,0,-.27,-z,140,.45,30)
   part(land,0xbb9970,0,-.08,-z,13,.16,30)
  }
  part(land,0x39868e,0,-.52,-31,150,.25,17)
  part(land,0x785132,0,-.13,-31,4.6,.26,16.2)
  for(let n=0;n<20;n++){
   part(land,0x513624,0,.005,-23-n*.8,4.5,.01,.03)
   for(const d of [-1,1])part(land,iron,d*2.18,.54,-23-n*.8,.07,1.08,.07)
  }
  for(const d of [-1,1]){
   part(land,iron,d*2.18,1.07,-31,.09,.09,16)
   for(let n=0;n<9;n++){
    part(land,0x637e50,d*(9+n*5),0,-74,12,6+n%4*3,17,sphere)
    const z=n<5?n*5:43+(n-5)*4
    part(land,0x563a2b,d*7,2,-z,.35,4,.35)
    part(land,0x416a42,d*7,4,-z,2,2.4,2,sphere)
   }
   part(land,0x95492f,d*8,1.7,-54,13,3.4,2)
   for(let n=0;n<10;n++)part(land,0xb76846,d*(2+n*1.34),3.72,-54,.78,.68,2)
   for(let n=0;n<12;n++)part(land,0x713a27,d*8,.28*n,-52.98,13,.022,.04)
  }
  part(land,0x853926,0,3.22,-54,3.4,.7,2)
  part(land,0x391e18,0,1.5,-54,3,3,.3)
  pipe(land,metal,.055,[3,0,-52],[3,10,-52])
  const flag=texture(256,320,p=>{
   p.fillStyle='#173777';p.beginPath();p.moveTo(0,0);p.lineTo(232,155);p.lineTo(92,155);p.lineTo(256,318);p.lineTo(0,318);p.fill()
   p.fillStyle='#c7123d';p.beginPath();p.moveTo(9,17);p.lineTo(200,146);p.lineTo(70,146);p.lineTo(232,309);p.lineTo(9,309);p.fill()
   p.fillStyle='white';p.beginPath();p.arc(57,101,27,0,Math.PI);p.fill()
   for(let n=0;n<12;n++){p.save();p.translate(69,245);p.rotate(n*Math.PI/6);p.fillRect(-6,-32,12,32);p.restore()}
  })
  mesh(land,new T.PlaneGeometry(2.1,2.65),new T.MeshBasicMaterial({map:flag,alphaTest:.5,side:T.DoubleSide}),4.04,8.68,-52)
  for(let i=0;i<3;i++){
   const z=[3,19,47][i],d=i===1?1:-1
   const npc=walkers[i].body.clone();npc.visible=true;npc.position.set(d*1.15,0,-z);npc.rotation.y=Math.PI;land.add(npc)
   part(land,0x70492d,d*3.7,.48,-z,3,.96,1.3)
   part(land,[0xb04b26,0xe59a28,0x225758][i],d*3.7,2.6,-z,3.6,.24,2)
   for(const side of [-1,1])part(land,iron,d*3.7+side*1.4,1.6,-z,.07,2,.07)
   const sign=texture(512,112,p=>{p.fillStyle='#102730';p.fillRect(0,0,512,112);p.fillStyle='#ffe696';p.font='bold 40px sans-serif';p.textAlign='center';p.fillText(hosts[i][0],256,70,486)})
   mesh(land,new T.PlaneGeometry(3.6,.79),new T.MeshBasicMaterial({map:sign}),d*3.7,2.24,1-z)
   for(let j=0;j<14;j++)part(land,j%2?amber:red,-6+j*.9,3.75-.65*Math.sin(j*.24),-z,.33,.42,.04)
  }
  const shop17=group(land);shop17.position.z=-5;shop17.rotation.y=Math.PI
  part(land,0xb19270,0,-.09,7,8,.18,12)
  // Walk-in festival market, open south face toward the player.
  part(shop17,0x955832,0,1.6,-14,7,3.2,.2)
  part(shop17,0x823724,0,3.3,-11,7.4,.25,6.6)
  for(const d of [-1,1]){
   part(shop17,0xc48757,3.4*d,1.6,-11,.2,3.2,6)
   part(shop17,0x663c24,d*2.35,.52,-11,1.4,1,5)
   for(let j=0;j<7;j++)part(shop17,[0xe2a534,0xa13723,0xf5ce73][j%3],d*2.3,1.14,-9-j*.65,.49,.25,.42,sphere)
  }
  mesh(shop17,new T.PlaneGeometry(3.4,1.6),shops[4],0,1.98,-13.86)
  return f
 }
 globalThis.makeWalk=freeRide
 globalThis.walkable=(u,z)=>onStreet(u,z,2.7)
 globalThis.nearLocal=p=>walkers.findIndex(({body,imported})=>(body.visible||imported)&&Math.hypot(body.position.x-p.u,body.position.z+p.z)<4)
 function eyes(origin,angle){
  cam.position.copy(origin);cam.position.y=1.62+.026*Math.sin(roam.distance*3.6)
  cam.rotation.set(-.11,angle,0,'YXZ')
 }
 let walkTime=0,lastDraw=performance.now(),bounce=0,rate=0
 const obstacles=cones.map(([s,l])=>{
  const g=group(city);g.position.copy(at(s,l))
  mesh(g,new T.ConeGeometry(.31,.85,14),0xff5912,0,.43,0)
  mesh(g,new T.CylinderGeometry(.127,.174,.12,14),0xffffff,0,.45,0)
  part(g,black,0,.03,0,.62,.06,.62);return g
 })
 // Share three batched rider models across the two directions of the avenue.
 const commuters=[]
 if(pilot)for(const coat of [0x843730,0x234c68,0x976526]){
  const bike=group(city)
  for(const z of [-.63,.63]){
   pipe(bike,black,.296,[-.082,.29,z],[.082,.29,z])
   pipe(bike,metal,.17,[-.09,.29,z],[.09,.29,z])
  }
  for(const d of [-1,1]){
   pipe(bike,metal,.033,[d*.11,.29,-.63],[d*.11,1,-.42])
   pipe(bike,coat,.078,[d*.18,1.28,-.05],[d*.32,.99,-.45])
   pipe(bike,black,.097,[d*.2,.76,.13],[d*.23,.56,-.21])
   pipe(bike,black,.075,[d*.23,.56,-.21],[d*.23,.29,.06])
   pipe(bike,metal,.015,[d*.32,1,-.45],[d*.4,1.19,-.47])
   part(bike,black,d*.4,1.19,-.47,.12,.08,.055)
  }
  part(bike,coat,0,.58,-.06,.38,.39,.92)
  part(bike,black,0,.76,.29,.41,.14,.88)
  part(bike,red,0,.73,.77,.27,.105,.055)
  part(bike,0xfff4c9,0,.87,-.59,.26,.19,.09)
  part(bike,coat,0,1.1,.04,.24,.37,.18,sphere).rotation.x=-.21
  part(bike,black,0,1.57,-.06,.166,.19,.18,sphere)
  part(bike,0x455966,0,1.58,-.19,.15,.093,.075,sphere)
  // Mudguards, fork, exhaust, helmet trim and rear carrier.
  for(const z of [-.63,.63]){
   mesh(bike,new T.TorusGeometry(.253,.027,6,20),black,0,.29,z).rotation.y=Math.PI/2
   pipe(bike,black,.064,[-.103,.29,z],[.103,.29,z])
  }
  part(bike,coat,0,.604,-.62,.137,.045,.266,oval19)
  part(bike,black,0,.565,.685,.18,.23,.075).rotation.x=-.23
  part(bike,0x991d24,0,.58,.743,.166,.094,.02)
  pipe(bike,metal,.056,[.182,.32,.1],[.21,.4,.81])
  pipe(bike,black,.041,[.21,.4,.81],[.21,.41,.844])
  part(bike,metal,0,.99,-.46,.68,.032,.032)
  part(bike,0xf1d9ac,0,1.61,-.056,.032,.162,.181,oval19)
  part(bike,coat,0,1.32,-.052,.237,.101,.139,oval19)
  for(const d of [-1,1]){
   part(bike,black,d*.232,.293,.061,.064,.048,.135,oval19)
   part(bike,black,d*.32,.99,-.46,.061,.059,.085,oval19)
   part(bike,amber,d*.15,.715,.716,.042,.027,.035,oval19)
  }
  if(coat!==0x976526)part(bike,0x302d30,0,1.134,.211,.169,.207,.089,oval19)
  batchStatic(bike)
  bike.traverse(o=>{if(o.isMesh)o.castShadow=true})
  commuters.push(bike,bike.clone(),bike.clone(),bike.clone(),bike.clone(),bike.clone())
 }
 // Taper the roof and rake the windscreen of compact city cars.
 const cabin=new T.BoxGeometry(1.68,.49,2.54)
 const cabinPoints=cabin.attributes.position
 for(let i=0;i<cabinPoints.count;i++)if(cabinPoints.getY(i)>0){
  cabinPoints.setX(i,cabinPoints.getX(i)*.88)
  cabinPoints.setZ(i,cabinPoints.getZ(i)*.66+.11)
 }
 cabin.computeVertexNormals()
 const traffic=cars.map((car,index)=>{
  const g=group(city)
  if(car.kind){
   const bus=car.kind===1,L=bus?7:2.65,W=bus?2.28:1.37
   part(g,bus?0xe2c498:0x18845d,0,.79,0,W,.95,L)
   part(g,0x263941,0,1.59,0,W*.97,.77,L*.98)
   part(g,bus?0x2f7293:0x24282b,0,2.04,0,W,.16,L)
   for(const d of [-1,1]){
    for(let j=0;j<(bus?7:2);j++)part(g,metal,d*W*.49,1.61,-L*.42+j,.045,.81,.064)
    part(g,red,d*W*.37,.74,L*.503,.17,.29,.04)
    for(const a of [-1,1])if(bus||a>0)pipe(g,black,.34,[d*W*.4,.34,a*L*.31],[d*W*.52,.34,a*L*.31])
   }
   if(bus&&references){
    mesh(g,new T.PlaneGeometry(W*.98,1.76),references.busFace,0,1.18,-L/2-.025).rotation.y=Math.PI
   }
   if(bus){
    part(g,0x9c2720,0,.44,-L/2-.04,W,.16,.06)
    part(g,metal,0,1.98,-L/2-.04,W,.075,.09)
    part(g,black,0,.75,-L/2-.04,.85,.18,.03)
    part(g,0xf1cb67,0,.45,-L/2-.08,.42,.115,.02)
   }
   for(const d of [-1,1]){
    part(g,bus?0xb72b20:amber,d*W*.5,.94,0,.04,.16,L)
    part(g,black,d*(W*.5+.08),1.65,-L*.46,.16,.28,.12)
    part(g,0xffefc7,d*W*.36,.58,-L/2-.045,.27,.13,.04)
   }
   for(const d of [-1,1]){
    part(g,metal,d*W*.498,1.25,0,.035,.042,L)
    for(const end of [-1,1])if(bus||end>0){
     const z=end*L*.31
     pipe(g,metal,.2,[d*W*.519,.34,z],[d*W*.535,.34,z])
     pipe(g,black,.08,[d*W*.535,.34,z],[d*W*.54,.34,z])
    }
    if(bus){
     part(g,0x214567,d*W*.502,.62,0,.05,.21,L)
     part(g,black,d*.91,1.45,-L/2-.058,.026,.61,.032).rotation.z=d*.42
     pipe(g,black,.022,[d*W*.45,1.89,-L*.46],[d*(W*.5+.1),1.77,-L*.46])
    }
   }
   part(g,metal,0,.34,L*.5,W,.11,.12)
   if(!bus)pipe(g,black,.31,[-.1,.31,-1],[.1,.31,-1])
   const board=texture(256,64,p=>{p.fillStyle='#173535';p.fillRect(0,0,256,64);p.fillStyle='#fff4ce';p.font='bold 38px sans-serif';p.textAlign='center';p.fillText(bus?'बुटवल बस':'टेम्पो',128,46)})
   mesh(g,new T.PlaneGeometry(W*.79,.4),new T.MeshBasicMaterial({map:board}),0,1.56,L*.5+.02)
   if(bus)mesh(g,new T.PlaneGeometry(1.33,.225),new T.MeshBasicMaterial({map:board}),0,1.873,-L*.5-.074).rotation.y=Math.PI
   batchStatic(g)
   return g
  }
  const finish=[0xdeddd7,0x63717b,0xb1babf,0x872f2a][index%4]
  part(g,finish,0,.66,0,1.8,.73,3.7)
  mesh(g,cabin,0x263945,0,1.26,.1)
  part(g,finish,0,1.51,.21,1.5,.075,1.71)
  part(g,black,0,.69,-1.86,.81,.22,.05)
  part(g,metal,0,.74,-1.89,.76,.033,.026)
  part(g,black,0,.387,-1.857,1.67,.095,.045)
  part(g,0x9b2223,0,.51,-1.89,.47,.133,.018)
  for(const d of [-1,1]){
   part(g,0xfff2cf,d*.63,.83,-1.86,.44,.16,.055)
   part(g,black,d*.8,1.25,.19,.054,.51,.105).rotation.z=d*.2
   for(const z of [-1.15,1.15]){
    pipe(g,metal,.202,[d*.939,.35,z],[d*.958,.35,z])
    pipe(g,black,.09,[d*.958,.35,z],[d*.962,.35,z])
    part(g,metal,d*.91,.93,z*.42,.023,.032,.184)
   }
   part(g,black,d*.93,1.15,-.93,.23,.12,.13)
   part(g,red,d*.66,.84,1.86,.41,.18,.04)
   for(const z of [-1.15,1.15])pipe(g,black,.34,[d*.7,.35,z],[d*.94,.35,z])
  }
  part(g,0xffffff,0,.55,1.86,.48,.16,.03);batchStatic(g);return g
 })
 const stops3d=controls.map(([s,type])=>{
  const g=group(city);g.position.copy(at(s+4));g.rotation.y=yaw(s)
  const sign=texture(512,128,p=>{
   p.fillStyle=type==='Petrol'?'#087264':'#153255';p.fillRect(0,0,512,128)
   p.fillStyle='white';p.font='bold 64px Arial';p.textAlign='center';p.fillText(type==='Petrol'?'PETROL':type==='Police'?'POLICE':'STOP',256,88)
  })
  const station=type==='Petrol'
  const sx=station?-5.3:-3.4
  part(g,metal,-4.5,1.9,0,.13,3.8,.13)
  mesh(g,new T.PlaneGeometry(3,.75),new T.MeshBasicMaterial({map:sign}),sx,3.55,.15)
  part(g,0xfaf6dc,0,.018,0,7.7,.016,.21)
  let lamp
  if(station){
   part(g,0x147162,-5.8,3.05,0,3.7,.17,6)
   for(const z of [-1.7,1.7]){
    part(g,0xe54325,-4.85,.93,z,.74,1.8,.58)
    part(g,black,-4.85,1.42,z+.3,.53,.43,.02)
    part(g,0xeff1dd,-4.85,1.42,z+.32,.39,.21,.02)
   }
  }else if(type==='Signal'){
   part(g,black,-3.69,2.27,0,.57,1.5,.45)
   lamp=part(g,new T.MeshBasicMaterial({color:0xff2100}),-3.69,2.7,.24,.203,.203,.08,sphere)
  }else{
   part(g,0x265079,-5.7,1.3,0,2,2.6,2)
   part(g,0x96c9df,-5.7,1.8,1.02,1.55,.82,.05)
   part(g,0x192f52,-5.7,2.72,0,2.5,.22,2.4)
   for(let i=0;i<6;i++)part(g,i%2?red:0xffffff,-3.7+i*.52,.75,0,.52,.27,.2)
  }
  return {s,g,lamp}
 })
 const marker=group(city)
 mesh(marker,new T.ConeGeometry(.46,.8,6),0xceff24,0,2.8,0).rotation.x=Math.PI
 part(marker,0xbbf532,0,.018,0,7.8,.02,.8)

 const moto=group(city),rider=group(moto),wheels=[]
 const trim=Array.from({length:3},()=>group(moto))
 const enamel=[0xc52620,0x00877c,0xefa918]
 for(let i=0;i<3;i++){
  const body=trim[i],color=enamel[i]
  for(const d of [-1,1]){
   const panel=part(body,color,d*.174,i===2?.673:.754,-.225,.079,i===2?.235:.117,i===1?.26:.33,sphere)
   panel.rotation.x=i===2?-.48:-.24
   part(body,black,d*.24,.76,-.19,.019,.052,.163,sphere).rotation.x=-.36
   if(i===1){
    pipe(body,iron,.022,[d*.238,.41,-.3],[d*.238,.84,-.34])
    part(body,black,d*.232,.705,.536,.105,.17,.32)
    part(body,metal,d*.286,.705,.536,.008,.026,.29)
   }
   if(i===2)part(body,color,d*.125,.82,.522,.105,.081,.319,sphere).rotation.x=-.23
  }
  if(i!==0)part(body,new T.MeshStandardMaterial({color:0x35495a,transparent:true,opacity:.53}),0,1.105,-.69,.19,i===1?.235:.166,.04,sphere).rotation.x=.39
 }
 const plate=texture(256,96,p=>{
  p.fillStyle='#941d24';p.fillRect(0,0,256,96);p.fillStyle='#fff';p.textAlign='center'
  p.font='bold 37px sans-serif';p.fillText('लु ८८ प',128,39);p.fillText('१२३४',128,84)
 })
 mesh(moto,new T.PlaneGeometry(.213,.093),new T.MeshBasicMaterial({map:plate}),0,.694,.915)
 for(const wheel of wheels){
  for(const d of [-1,1]){
   mesh(wheel,new T.RingGeometry(.074,.131,36),new T.MeshStandardMaterial({color:0x909598,side:T.DoubleSide,metalness:.47}),d*.058,0,0).rotation.y=Math.PI/2
  }
 }
 const shocks=[],sliders=[],arms=[]
 let foot=1,pitch=0,previousSpeed=0,loadShift=0
 const rubber=0x141519,jacket=0x194050,jeans=0x28354a
 for(const z of [-.72,.72]){
  const wheel=group(moto);wheel.position.set(0,.33,z);wheels.push(wheel)
  for(const [radius,tube,color] of [[.257,.074,rubber],[.197,.021,metal],[.179,.009,red],[.115,.016,metal]]){
   mesh(wheel,new T.TorusGeometry(radius,tube,12,40),color,0,0,0).rotation.y=Math.PI/2
  }
  for(let i=0;i<8;i++){
   let a=i*Math.PI/4
   pipe(wheel,black,.014,[0,0,0],[0,.19*Math.cos(a),.19*Math.sin(a)])
  }
  pipe(wheel,metal,.048,[-.112,0,0],[.112,0,0])
 }
 part(moto,black,0,.49,0,.36,.41,.44)
 for(let i=0;i<6;i++)part(moto,metal,0,.43+.045*i,-.1,.39,.017,.27)
 part(moto,red,0,.86,-.22,.215,.209,.34,sphere)
 part(moto,black,0,.817,.25,.20,.091,.43,sphere)
 part(moto,red,0,.79,.57,.34,.135,.47).rotation.x=-.18
 const tail=part(moto,new T.MeshStandardMaterial({color:red,emissive:0xff1000}),0,.835,.816,.26,.072,.045)
 part(moto,black,0,.68,.85,.22,.17,.035).rotation.x=-.28
 part(moto,0x971211,0,.694,.89,.2,.114,.025)
 pipe(moto,metal,.075,[.21,.31,.16],[.25,.48,.86])
 pipe(moto,black,.058,[.25,.48,.86],[.25,.49,.90])
 pipe(moto,black,.029,[-.42,1.03,-.45],[.42,1.03,-.45])
 part(moto,black,0,1.145,-.55,.29,.154,.1).rotation.x=-.35
 const dash=texture(512,208,()=>{}),ctx=dash.image.getContext('2d')
 let reading=-1
 mesh(moto,new T.PlaneGeometry(.26,.11),new T.MeshBasicMaterial({map:dash}),0,1.165,-.485).rotation.x=-.35
 const lens=part(moto,new T.MeshStandardMaterial({color:0xffffdd,emissive:0xfff4cb}),0,.91,-.66,.14,.14,.10,sphere)
 for(const d of [-1,1]){
  const a=d*.105
  pipe(moto,metal,.031,[a,.33,-.72],[a,1.04,-.49])
  const slider=pipe(moto,black,.042,[a,.33,-.72],[a,.62,-.626])
  slider.userData.y=slider.position.y;sliders.push(slider)
  const arm=pipe(moto,black,.04,[a,.33,.72],[a,.42,.04])
  arm.userData.angle=arm.rotation.x;arms.push(arm)
  pipe(moto,red,.032,[a,.34,.62],[a,.76,.41])
  pipe(moto,black,.014,[d*.30,1.04,-.48],[d*.47,1.24,-.55])
  part(moto,metal,d*.47,1.24,-.55,.101,.063,.024,sphere)
  part(moto,amber,d*.21,.76,.77,.047,.032,.04,sphere)
 }
 // Articulated rider. The upper body rotates around the seat.
 const upper=group(rider),seat=group(upper)
 upper.position.set(0,.91,.2);seat.position.copy(upper.position).negate()
 const limbs=[]
 function limb(mat,r){
  const o=part(rider,mat,0,0,0,r,1,r,sphere),axis=new V(0,1,0),dir=new V()
  return (a,b)=>{
   dir.subVectors(b,a);o.scale.y=dir.length()*.5+r*.48
   o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
 }
 for(const d of [-1,1]){
  const thigh=limb(jeans,.102),shin=limb(jeans,.076),arm=limb(jacket,.087),sleeve=limb(jacket,.072)
  const boot=part(rider,rubber,0,0,0,.078,.072,.151,sphere)
  const knee=part(rider,black,0,0,0,.082,.098,.085,sphere)
  const elbow=part(rider,black,0,0,0,.073,.077,.075,sphere)
  const hand=part(rider,rubber,d*.35,1.045,-.44,.072,.057,.079,sphere)
  const shoulder=new V(),joint=new V(),hip=new V(d*.11,.91,.19)
  part(seat,jacket,d*.165,1.307,-.044,.108,.096,.118,sphere)
  part(seat,0xabb7ae,d*.184,1.36,-.026,.085,.026,.179,sphere)
  pipe(moto,metal,.019,[d*.15,.312,.12],[d*.275,.312,.12])
  limbs.push((stride)=>{
   const goals=stride?.targets(-d)
   hip.set(d*.11,.91,.19)
   hand.position.set(d*.35,1.045,-.44)
   if(goals){
    const h=goals.handGoal
    hand.position.sub(rider.position).lerp(new V(-h.x,h.y,-h.z),stride.release)
   }
   shoulder.set(d*.18,.4,-.246).applyQuaternion(upper.quaternion).add(upper.position)
   joint.lerpVectors(shoulder,hand.position,.53)
   joint.x+=d*.068;joint.y-=.091;joint.z+=.086
   elbow.position.copy(joint);arm(shoulder,joint);sleeve(joint,hand.position)
   const down=d<0?foot:0
   knee.position.set(d*(.222+.057*down),.644-.15*down,-.14+.11*down)
   boot.position.set(d*(.214+.112*down),.37-.296*down,.076+.094*down)
   boot.rotation.x=-.14*(1-down)
   if(goals){
    const f=goals.footGoal
    boot.position.set(-f.x,f.y,-f.z);boot.rotation.x=-goals.toe
    const axis=boot.position.clone().sub(hip),length=axis.length()
    axis.normalize()
    const pole=new V(d*.09,0,-1)
    pole.addScaledVector(axis,-pole.dot(axis)).normalize()
    knee.position.lerpVectors(hip,boot.position,.5).addScaledVector(pole,Math.sqrt(Math.max(.001,.42*.42-length*length*.25)))
   }
   thigh(hip,knee.position);shin(knee.position,boot.position)
  })
 }
 part(seat,jacket,0,1.142,.045,.225,.311,.16,sphere).rotation.x=-.41
 part(seat,jeans,0,.928,.174,.206,.112,.16,sphere)
 part(seat,black,0,1.422,-.09,.093,.131,.095,sphere)
 const helmet=group(seat)
 helmet.position.set(0,1.575,-.128)
 part(helmet,red,0,0,0,.156,.171,.183,sphere)
 part(helmet,new T.MeshStandardMaterial({color:0x172737,metalness:.34,roughness:.12}),0,.013,-.083,.16,.091,.148,sphere)
 part(helmet,black,0,-.104,-.08,.147,.061,.14,sphere)
 part(helmet,0xeee8ca,0,.029,.012,.023,.148,.175,sphere)
 part(helmet,black,0,.072,.142,.116,.018,.029,sphere)
 for(const d of [-1,1]){
  part(helmet,black,d*.154,.01,-.039,.012,.037,.038,sphere)
  pipe(seat,black,.024,[d*.161,1.34,.015],[d*.193,1.12,.197])
 }
 part(seat,black,0,1.178,.313,.49,.473,.31)
 part(seat,amber,0,1.178,.32,.464,.44,.318)
 const logo=texture(256,128,p=>{
  p.fillStyle='#ffb12a';p.fillRect(0,0,256,128);p.fillStyle='#142134';p.font='italic 900 62px Arial';p.fillText('GALLI',25,86)
 })
 mesh(seat,new T.PlaneGeometry(.44,.22),new T.MeshBasicMaterial({map:logo}),0,1.17,.481)
 part(seat,black,0,1.34,.316,.494,.035,.35)
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.enabled=!lite
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:1,far:135})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.024;sun.shadow.bias=-.00018
 city.add(sun.target)
 city.traverse(o=>{if(o.isMesh){o.castShadow=o!==streets&&o.material!==pavement;o.receiveShadow=true}})
 const steel=new T.MeshStandardMaterial({color:0xced2da,metalness:.46,roughness:.24})
 for(const side of [-1,1]){
  const coil=[]
  for(let i=0;i<=88;i++){
   const t=i/88
   coil.push(new V(.13*side+.048*Math.cos(t*44),.39+.32*t,.585-.15*t+.045*Math.sin(t*44)))
  }
  shocks.push(mesh(moto,new T.TubeGeometry(new T.CatmullRomCurve3(coil),90,.009,6,false),steel,0,0,0))
  part(moto,black,.39*side,1.03,-.45,.13,.067,.064)
  pipe(moto,steel,.011,[.31*side,1.05,-.48],[.44*side,1.045,-.52])
 }
 const beam=new T.SpotLight(0xfff2cd,0,52,.35,.52,1.2)
 beam.position.set(0,.98,-.86);beam.target.position.set(0,0,-16)
 moto.add(beam,beam.target)
 const drops=new Float32Array(900*6)
 for(let i=0;i<drops.length;i+=6){
  drops[i]=Math.random()*32-16;drops[i+1]=Math.random()*13;drops[i+2]=Math.random()*32-16
 }
 const rainGeo=new T.BufferGeometry()
 rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xcde6ff,transparent:true,opacity:.59}))
 rain.frustumCulled=false;city.add(rain)
 const horizon=new T.Color(),zenith=new T.Color(),ray=new V()
 const sky=new T.Mesh(new T.SphereGeometry(210,36,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{photoHill:references?.ridge||{value:null},photoReady:references?.ready||{value:0},low:{value:horizon},high:{value:zenith},ray:{value:ray},power:{value:0}},
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform vec3 low,high,ray;uniform float power,photoReady;uniform sampler2D photoHill;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  void main(){
   vec3 d=normalize(dir);float h=max(d.y,0.);
   vec3 c=mix(low,high,1.-exp(-4.*h));
   vec2 p=d.xz/(h+.09)*1.6;
   float n=noise(p)*.52+noise(p*2.13)*.27+noise(p*4.3)*.14+noise(p*9.)*.07;
   c=mix(c,low*1.25,smoothstep(.49,.75,n)*smoothstep(.02,.23,h)*.78);
   float a=max(dot(d,ray),0.);
   c+=vec3(1.,.78,.52)*power*(.44*pow(a,14.)+.64*pow(a,400.)+smoothstep(.99986,.99996,a));
   float north=smoothstep(-.22,.62,d.z);
   float ridge=north*(.09+.12*noise(d.xz*7.)+.042*noise(d.xz*29.)+.009*noise(d.xz*170.));
   c=mix(c,low*vec3(.53,.68,.68),north*(1.-smoothstep(ridge-.002,ridge+.003,d.y)));
   c=mix(c,low*vec3(.27,.45,.34),north*(1.-smoothstep(ridge*.67,ridge*.67+.003,d.y)));
   if(d.z>.42&&d.y>-.035&&d.y<.31){
    vec2 uv=vec2(.5-d.x*.55,(d.y+.035)/.345);
    vec3 hill=texture2D(photoHill,uv).rgb;
    float fade=smoothstep(.42,.81,d.z)*(1.-smoothstep(.53,.96,uv.y))*smoothstep(0.,.1,uv.y);
    c=mix(c,hill*1.35,fade*photoReady*min(1.,power));
   }
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 sky.renderOrder=-20;city.add(sky)
 const skyOffset=new V()
 const skyDay=new T.Color(0x94cdfa),skyDusk=new T.Color(0xff9563),skyNight=new T.Color(0x07132e)
 const paintParts=[]
 moto.traverse(o=>{if(o.material===paint(red)&&!trim.includes(o.parent)){o.material=o.material.clone();paintParts.push(o)}})
 const fairing=part(moto,0xf2b932,0,.93,-.71,.42,.31,.20,sphere)
 const guard=part(moto,0x018d84,0,.73,-.68,.24,.056,.72)
 function environment(dt,origin){
  const [model,time,weather,light]=config
  const daylight=time===0?Math.cos(clock*Math.PI/240):[0,1,.045,-1][time]
  const sunUp=clamp((daylight+.18)*2.25,0,1),twilight=1-Math.min(1,Math.abs(daylight)*3.4)
  city.background.copy(skyNight).lerp(skyDay,sunUp).lerp(skyDusk,twilight*.91)
  if(weather)city.background.lerp(new T.Color(0xa6b2bf),.46*sunUp)
  city.fog.color.copy(city.background);city.fog.density=[.0105,.021,.048][weather]
  skyLight.intensity=.24+sunUp*(weather?1.02:1.53)
  sun.intensity=sunUp*(weather ? .45:2.3)
  sun.color.set(0xffe0ba).lerp(skyDusk,twilight)
  const blend=pilot?clamp((580-(roam?roam.z:pos))/80,0,1):0
  sky.visible=blend>0
  horizon.copy(city.background).lerp(new T.Color(0xeddcc5),blend*sunUp*(weather?.25:.72))
  zenith.copy(city.background).lerp(new T.Color(weather?0x687d92:0x27649c),blend*sunUp*(1-twilight))
  city.fog.color.copy(horizon);city.fog.density*=1-.22*blend
  skyLight.color.set(0xfffaff).lerp(new T.Color(0xc4dbff),blend)
  skyLight.intensity+=blend*(.16-.38*sunUp)
  sun.intensity+=blend*sunUp*(weather?0:.52)
  skyOffset.set(50-15*blend,70-blend*(29+32*twilight),30-90*blend)
  ray.copy(skyOffset).normalize()
  sky.material.uniforms.power.value=sunUp*blend*(weather?.09:1)
  pavement.roughness=weather===1?.28:.91
  pavement.color.set(weather===1?0xaaaeb3:0xffffff)
  walk.roughness=weather===1?.4:.94
  if(pilot)fronts.mat.emissiveIntensity=.16+.49*(1-sunUp)
  lamp.emissiveIntensity=(1-sunUp)*2.6
  const active=light===1||(!light&&(sunUp<.75||weather!==0))
  beam.intensity=active?430:0;lens.material.emissiveIntensity=active?3:0
  rain.visible=weather===1
  if(rain.visible){
   rain.position.copy(origin)
   for(let i=0;i<drops.length;i+=6){
    drops[i+1]=(drops[i+1]+13-dt*15)%13
    drops[i+3]=drops[i]+.055;drops[i+4]=drops[i+1]-.38;drops[i+5]=drops[i+2]+.08
   }
   rainGeo.attributes.position.needsUpdate=true
  }
  for(const o of paintParts)o.material.color.set([0xd32d16,0x009991,0xf2b932,0x3ccab1,0x1266cb][model])
  fairing.visible=model===2;guard.visible=model===1
 }
 const car=group(city),blue=0x1266cb,glass=0x142b3d
 part(car,blue,0,.65,0,1.83,.77,3.95)
 part(car,glass,0,1.23,.24,1.63,.62,2.44)
 part(car,blue,0,1.57,.26,1.67,.106,2.5)
 part(car,black,0,.38,1.98,1.75,.19,.06)
 part(car,0xf2e2ba,0,.66,1.987,.48,.17,.05)
 const tires=[]
 for(const d of [-1,1]){
  part(car,tail.material,d*.65,.9,1.984,.49,.15,.06)
  part(car,lens.material,d*.63,.89,-1.984,.47,.13,.05)
  part(car,blue,d*.966,1.16,-.82,.21,.12,.19)
  part(car,blue,d*.798,1.24,.28,.07,.6,.1)
  for(const z of [-1.24,1.24]){
   const tire=group(car);tire.position.set(d*.854,.339,z);tires.push(tire)
   pipe(tire,black,.34,[-.13,0,0],[.13,0,0])
   pipe(tire,metal,.21,[-.136,0,0],[.136,0,0])
   part(tire,black,d*.14,0,0,.02,.36,.04)
  }
 }
 const scooter=group(moto)
 part(scooter,0x3ccab1,0,.62,.44,.281,.246,.55,sphere)
 part(scooter,0x3ccab1,0,.69,-.465,.49,.74,.155).rotation.x=-.14
 part(scooter,0x34414a,0,.34,-.11,.53,.084,.73)
 part(scooter,0x3ccab1,0,.987,-.54,.32,.12,.138,sphere)
 for(const d of [-1,1]){
  pipe(moto,metal,.021,[d*.17,.44,.04],[d*.17,.74,.49])
  pipe(moto,black,.023,[d*.15,.42,.16],[d*.15,.86,-.38])
 }
 for(const z of [-.72,.72]){
  const fender=mesh(moto,new T.CylinderGeometry(.423,.423,.174,36,1,true,-1.12,2.24),new T.MeshStandardMaterial({color:black,side:T.DoubleSide}),0,.33,z)
  fender.rotation.set(-Math.PI/2,0,Math.PI/2)
 }
 const contact=part(city,new T.MeshBasicMaterial({color:0x101723,transparent:true,opacity:.32,depthWrite:false}),0,0,0,.29,.007,.38,oval19)
 contact.visible=false
 const shade=part(city,new T.MeshBasicMaterial({color:0x090d15,transparent:true,opacity:.55}),0,.009,0,.46,.005,1.12,sphere)
 let width=0,height=0,quality=1,samples=0,elapsed=0,fastWindows=0
 function adapt(ms){
  if(paused||document.hidden||ms>1000||ms<=0)return
  elapsed+=ms;samples++
  if(elapsed<1400)return
  const average=elapsed/samples
  elapsed=samples=0
  fastWindows=average<20?fastWindows+1:0
  const next=average>39?Math.max(.55,quality-.15):
   fastWindows>=3?Math.min(1,quality+.15):quality
  if(next!==quality){
   quality=next;fastWindows=0;width=0
   renderer.shadowMap.enabled=!lite&&quality>.7
  }
 }
 // CC0 models https://tevy.dev/models/ — pinned v1, loaded on demand.
 const models=['cruiser-motorcycle','dirt-bike','sport-motorcycle']
 const hd=group(city),cache=[],pending=new Set()
 // Rear mudguard, local registration and running lights follow the active axle.
 const rearKit=group(hd)
 part(rearKit,black,0,0,0,.261,.162,.034)
 mesh(rearKit,new T.PlaneGeometry(.235,.129),new T.MeshBasicMaterial({map:plate}),0,0,-.019).rotation.y=Math.PI
 part(rearKit,tail.material,0,.102,0,.19,.045,.04)
 for(const side of [-1,1]){
  part(rearKit,black,side*.134,.073,.012,.104,.018,.018)
  part(rearKit,amber,side*.185,.073,.012,.037,.023,.029,oval19)
 }
 const pack=group(hd)
 part(pack,0x312b29,0,0,0,.178,.222,.092,sphere)
 part(pack,0x655441,0,-.033,-.049,.161,.164,.066,sphere)
 part(pack,0x282627,0,-.074,-.099,.129,.082,.028,sphere)
 part(pack,0xbdae8c,0,-.041,-.126,.177,.014,.007)
 for(const d of [-1,1])part(pack,black,d*.114,.08,.045,.038,.134,.062,oval19)
 const neckPoint=new V()
 let human,loaderPromise,activeBike
 async function makeLoader(){
 const base='https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/'
 const [{GLTFLoader},{KTX2Loader},{MeshoptDecoder}]=await Promise.all(['loaders/GLTFLoader.js','loaders/KTX2Loader.js','libs/meshopt_decoder.module.js'].map(p=>import(base+p)))
 const ktx=new KTX2Loader().setTranscoderPath(base+'libs/basis/').detectSupport(renderer)
 const loader=new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder)
 return loader
 }
 // Share Blender meshes across the crowd. Each skinned bike uses the same rider.
 let wardrobe,casualHead,casualJacket
 function portrait(style){
  const head=new T.Group()
  for(const prefix of ['Face','Hair'])head.add(wardrobe.getObjectByName(prefix+style).clone())
  const lids=wardrobe.getObjectByName('Lids'+style).clone()
  lids.visible=false;head.add(lids)
  head.userData.lidsId=lids.id
  const neck=part(head,[0xb87b59,0x985f41,0xc78c61][style],0,-.115,-.011,.061,.086,.057,oval19)
  neck.castShadow=true
  return head
 }
 const fabric=[0x6089aa,0xae5946,0xb99854,0x487964,0x975676,0x4a5065]
 function blink(head){
  const lids=head.getObjectById(head.userData.lidsId)
  const t=(walkTime+head.id*.723)%4.39
  lids.visible=t<.155
  if(lids.visible){
   lids.scale.y=Math.sin(t*Math.PI/.155)
   lids.position.y=.009*(1-lids.scale.y)
  }
 }
 function coat(index){
  const obj=new T.Group(),cloth=wardrobe.getObjectByName('Jacket').clone()
  cloth.material=cloth.material.clone()
  cloth.material.color.setHex(fabric[index]).multiplyScalar(1.75)
  obj.add(cloth,wardrobe.getObjectByName('Trim').clone())
  return obj
 }
 async function dressScene(){
  try{
   const loader=await(loaderPromise??=makeLoader())
   wardrobe=(await loader.loadAsync('people.glb?v=33')).scene
   wardrobe.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
   casualHead=portrait(0)
   casualHead.rotation.y=Math.PI
   casualHead.position.set(0,1.56,-.125)
   seat.add(casualHead)
   casualJacket=coat(jacketIndex)
   casualJacket.rotation.set(.36,Math.PI,0,'YXZ')
   casualJacket.position.set(0,1.04,.1)
   casualJacket.scale.set(1.26,1.05,1.26)
   seat.add(casualJacket)
   for(const [i,{body}] of walkers.entries()){
    const chest=body.getObjectById(body.userData.chestId)
    const style=i%3
    for(const o of chest.children)if(o.position.y>.62)o.visible=false
    const head=portrait(style)
    head.position.set(0,.692,-.016);head.rotation.y=Math.PI
    head.scale.setScalar(1.05);chest.add(head)
    body.userData.portraitId=head.id
    const shirt=coat(i%fabric.length)
    shirt.rotation.y=Math.PI;shirt.position.y=.046
    shirt.scale.set(1.19,.98,1.16)
    if(i%3===1&&i%7!==1)shirt.children[1].visible=false
    chest.add(shirt)
   }
  }catch(error){console.warn('Using basic clothing',error.message)}
 }

 void dressScene()
 // Keep the original helmet mesh while riding. On foot omit the helmet,
 // including the chin guard that is partly weighted to the neck.
 function tailor(mesh){
  const base=mesh.geometry,cut=base.clone()
  const {skinIndex,skinWeight,position}=cut.attributes
  const neck=new Set(['head','neck','eye_L','eye_R','jaw'])
  const omit=new Uint8Array(position.count),indices=[]
  for(let i=0;i<position.count;i++){
   let top=0,torso=0
   for(let j=0;j<4;j++){
    const name=mesh.skeleton.bones[skinIndex.getComponent(i,j)].name
    const weight=skinWeight.getComponent(i,j)
    if(neck.has(name))top+=weight
    if(['chest','spine','spine1'].includes(name))torso+=weight
   }
   if(top>.18)omit[i]=1
   // Fold the raised suit collar underneath the knit layer in bind space.
   const y=position.getY(i)
   if(y>.66&&Math.abs(position.getX(i))<.16)position.setY(i,.66+.13*(y-.66))
   position.setZ(i,position.getZ(i)*(1-.37*torso))
   position.setX(i,position.getX(i)*(1-.14*torso))
  }
  const src=base.index.array
  for(let i=0;i<src.length;i+=3){
   const a=src[i],b=src[i+1],c=src[i+2]
   if(!omit[a]&&!omit[b]&&!omit[c])indices.push(a,b,c)
  }
  cut.setIndex(indices)
  return {mesh,base,cut}
 }
 function dressRider(b,person){
  if(!wardrobe)return false
  if(!person.userData.outfit){
   const head=portrait(0),jacket=coat(jacketIndex)
   b.head.parent.add(head)
   head.position.copy(b.head.position);head.position.y+=.021;head.quaternion.copy(b.head.quaternion)
   b.spine.add(jacket)
   const cowl=wardrobe.getObjectByName('Cowl').clone()
   b.neck.add(cowl)
   cowl.position.y=.036
   const layers=[]
   person.traverse(o=>{if(o.isSkinnedMesh)layers.push(tailor(o))})
   jacket.scale.set(1.08,1.04,1.14)
   jacket.position.z=.016
   person.userData.outfit={head,jacket,layers,cowl}
  }
  const {head,jacket,layers,cowl}=person.userData.outfit
  head.visible=walking&&transfer>.78
  cowl.visible=head.visible
  if(head.visible)blink(head)
  for(const {mesh,base,cut} of layers)mesh.geometry=head.visible?cut:base
  head.rotation.x=.13+.015*Math.sin(walkTime*2.5)
  jacket.visible=!cockpit
  jacket.children[0].material.color.setHex(fabric[jacketIndex]).multiplyScalar(1.75)
  return head.visible
 }
 const actors20=[]
 async function visitor20(name,slot){
  try{
   const loader=await(loaderPromise??=makeLoader())
   const glb=await loader.loadAsync('https://tevy.dev/models/'+name+'/v1/lod'+(lite?2:1)+'.glb')
   const clip=glb.animations.find(a=>/walk/i.test(a.name))
   if(!clip)throw Error('No walk cycle')
   const model=glb.scene,mixer=new T.AnimationMixer(model)
   mixer.clipAction(clip).play();model.visible=false;city.add(model)
   actors20[slot]={model,mixer,period:clip.duration}
   if(!lite){
    const {clone}=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/SkeletonUtils.js')
    for(let j=1;j<=2;j++){
     const copy=clone(model),player=new T.AnimationMixer(copy)
     copy.traverse(o=>{
      if(!o.isMesh||!o.material.color)return
      o.material=o.material.clone()
      o.material.color.multiply(new T.Color(j===1?0xffddc4:0xc5e0fa))
     })
     copy.scale.multiplyScalar(j===1?.956:1.038)
     player.clipAction(clip).play();player.setTime(j*.33)
     copy.visible=false;city.add(copy)
     actors20[slot+2*j]={model:copy,mixer:player,period:clip.duration}
    }
   }
  }catch(e){console.warn('Pedestrian fallback',e.message)}
 }
 let requested20=0
 function animate20(origin,dt){
  if(!requested20){requested20=1;visitor20('casual-walker',0)}
  if(!lite&&requested20===1&&actors20[0]){requested20=2;visitor20('hiker',1)}
  const candidates=walkers.filter(w=>w.body.visible&&!w.body.userData.running&&w.body.position.distanceToSquared(origin)<900)
  candidates.sort((a,b)=>a.body.position.distanceToSquared(origin)-b.body.position.distanceToSquared(origin))
  let count=0
  actors20.forEach((actor,i)=>{
   const {model,mixer}=actor
   const prior=candidates.indexOf(actor.walker)
   const w=candidates.splice(prior<0?0:prior,1)[0]
   actor.walker=w
   model.visible=!!w&&(!lite||i===0)
   if(!model.visible)return
   const b=w.body
   model.position.copy(b.position);model.position.y=.07
   model.rotation.y=b.rotation.y+Math.PI
   if(actor.last!==w){actor.last=w;actor.previous=b.position.clone()}
   const moved=b.position.distanceTo(actor.previous)
   if(!paused&&moved<1)mixer.update(moved*actor.period/(1.32*model.scale.x))
   actor.previous.copy(b.position)
   b.visible=false;w.imported=true;count++
  })
  const label=$('people20'),status=count+' imported pedestrians nearby · '+mapped20.length+' mapped Market galli buildings'
  if(label&&label.textContent!==status)label.textContent=status
 }
 async function loadBike(i){
  if(pending.has(i))return
  pending.add(i)
  try{
   const loader=await(loaderPromise??=makeLoader())
   const asset=name=>loader.loadAsync('https://tevy.dev/models/'+name+'/v1/lod0.glb').then(g=>g.scene)
   const [body,person]=await Promise.all([asset(models[i]),human??=asset('pit-crew')])
   const front=body.getObjectByName('wheel_F'),rear=body.getObjectByName('wheel_R')
   const stand=body.getObjectByName('kickstand');if(stand)stand.visible=false
   const axles=[front,rear].map(w=>({w,y:w.position.y,r:w.getWorldPosition(new V()).y,z:w.getWorldPosition(new V()).z,q:w.quaternion.clone()}))
   const bones={}
   for(const obj of [body,person])obj.traverse(o=>{
    if(o.isMesh)o.castShadow=o.receiveShadow=true
    if(o.isBone)bones[o.name]=o
   })
   for(const side of ['L','R']){
    const ankle=bones['foot_'+side]
    ankle.userData.rest??=person.getWorldQuaternion(new T.Quaternion()).invert().multiply(ankle.getWorldQuaternion(new T.Quaternion()))
   }
   body.visible=false;hd.add(body,person)
   cache[i]={body,person,axles,bones,stand}
  }catch(e){console.warn('Using built-in motorcycle',e.message)}
 }
 const axisX=new V(1,0,0),axleQ=new T.Quaternion()
 // Solve a two-link chain in the character's coordinate frame.
 const A=new V(),B=new V(),C=new V(),D=new V(),E=new V(),Q=new T.Quaternion(),P=new T.Quaternion()
 function poseChain(root,a,b,c,target,pole){
  function local(o,out){return root.worldToLocal(o.getWorldPosition(out))}
  local(a,A);local(b,B);local(c,C)
  const l=A.distanceTo(B),m=B.distanceTo(C)
  D.subVectors(target,A)
  const reach=clamp(D.length(),Math.abs(l-m)+.001,l+m-.001)
  D.normalize()
  const along=(l*l-m*m+reach*reach)/(2*reach)
  pole.addScaledVector(D,-pole.dot(D)).normalize()
  E.copy(A).addScaledVector(D,along).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-along*along)))
  function aim(joint,child,from,to){
   joint.parent.getWorldQuaternion(P).invert().multiply(root.getWorldQuaternion(Q))
   const old=local(child,B).sub(from).normalize().applyQuaternion(P)
   Q.setFromUnitVectors(old,D.subVectors(to,from).normalize().applyQuaternion(P))
   joint.quaternion.premultiply(Q).normalize()
  }
  aim(a,b,A,E);aim(b,c,E,target)
 }
 // Camera-space instrument binnacle stays readable on narrow screens.
 city.add(cam)
 const screen=texture(640,256,()=>{}),lcd=screen.image.getContext('2d')
 const gauge=mesh(cam,new T.PlaneGeometry(.32,.128),new T.MeshBasicMaterial({map:screen,transparent:true,depthTest:false,depthWrite:false}),0,-.22,-.55)
 gauge.renderOrder=100;gauge.visible=false
 let lastInstrument=''
 function instruments(i,speed,gear,rpm){
  gauge.visible=hd.visible&&cockpit
  $('dial').style.visibility=gauge.visible?'hidden':''
  const near=gauge.visible?.33:.04
  if(cam.near!==near){cam.near=near;cam.updateProjectionMatrix()}
  if(!gauge.visible)return
  const size=Math.min(.78,cam.aspect*.93)
  gauge.scale.setScalar(size);gauge.position.y=-.295+.068*size
  const level=Math.round(fuel),key=[i,speed,gear,rpm,level,keys.s||keys.hard].join('/')
  if(key===lastInstrument)return
  lastInstrument=key
  const c=lcd,accent=['#ffc16b','#97ee67','#60d9ff'][i]
  c.clearRect(0,0,640,256);c.beginPath();c.roundRect(6,6,628,244,i===0?112:38)
  c.fillStyle='#10151a';c.fill();c.strokeStyle='#59616a';c.lineWidth=9;c.stroke()
  c.textAlign='center'
  function label(text,x,y,px,color){c.fillStyle=color;c.font='bold '+px+'px Arial';c.fillText(text,x,y)}
  label(['CRUISER','TRAIL','SPORT'][i],320,47,26,accent)
  label(speed,316,158,112,'white');label('km/h',320,203,28,'#c4d4dd')
  label(gear,505,148,74,accent);label('GEAR',505,188,24,'white')
  for(let n=0;n<26;n++){
   c.beginPath();c.arc(132,126,76,2.45+n*.17,2.58+n*.17)
   c.strokeStyle=n*3.6>rpm?'#313c48':n>20?'#ff5942':accent;c.stroke()
  }
  label(rpm*100,132,133,34,'white');label('RPM',132,164,22,accent)
  label('F '+level+'%',138,215,22,level<15?'#ff6e43':accent)
  label(keys.s||keys.hard?'BRAKE':'',500,222,20,keys.s?'#ff5942':accent)
  screen.needsUpdate=true
 }
 // In bike coordinates, +X is the rider's left and +Z points forward.
 function footPose(i){
  const c=motionClips,t=transfer
  function sample(curve){
   const f=t*(curve.length-1),j=Math.floor(f)
   return curve[j]+(curve[Math.min(j+1,curve.length-1)]-curve[j])*(f-j)
  }
  const phase=stridePhase,run=gaitMix,move=gaitWeight
  const mix=(a,b)=>a+(b-a)*run
  const x=roam.u-stopPoint.u,z=roam.z-stopPoint.z
  const ca=Math.cos(stopPoint.angle),sa=Math.sin(stopPoint.angle)
  const weight=sample(c.weight),swing=sample(c.bend)
  const hipX=t<1?.7*weight:-x*ca-z*sa
  const hipZ=t<1?-.19*weight:-x*sa+z*ca
  const rise=mix(pose(c.hipRise,phase)-.035,pose(c.runRise,phase)-.03)*move
  const yaw=roam.angle-stopPoint.angle
  const release=sample(c.release)
  const sway=.024*Math.sin(phase*2*Math.PI)*move
  function targets(d){
   const cycle=phase+(d<0?.5:0)
   const forward=mix(pose(c.walkFoot,cycle),pose(c.runFoot,cycle)*.78)*move
   const height=mix(pose(c.walkToe,cycle),pose(c.runToe,cycle)*.67)*move
   const footGoal=new V(d*.106,.092+height-rise,forward)
   const arm=mix(pose(c.shoulder,cycle),pose(c.runArm,cycle))*move
   const handGoal=new V(d*.254,.873+.34*run+.09*Math.abs(arm)-rise,.09+arm*.6+.29*run)
   if(t<1){
    const sx=d>0?sample(c.support):sample(c.swingX)
    const sy=d>0?.092:sample(c.swingY)+([.365,.475,.425][i]-.36)*(1-weight)
    const sz=d>0?-.19:sample(c.swingZ)+([.044,-.155,-.21][i]-.04)*(1-weight)
    footGoal.set(sx-hipX,sy-sample(c.lift)-([-.105,.055,-.028][i])*(1-weight),sz-hipZ-[-.245,-.13,-.19][i]*(1-weight))
   }
   return {footGoal,handGoal,toe:move*mix(pose(c.anklePitch,cycle),pose(c.runPitch,cycle))}
  }
  return {hipX:hipX+sway*Math.cos(yaw),hipZ:hipZ+sway*Math.sin(yaw),yaw,rise:rise+sample(c.lift),bend:swing+weight*(.205+run*.19),weight,release,targets}
 }
 function imported(i,origin,angle,distance){
  if(lite){hd.visible=false;return}
  if(i<3&&!cache[i])loadBike(i)
  const bike=cache[i]
  hd.visible=!!bike
  if(!hd.visible)return
  if(bike.stand)bike.stand.visible=walking&&transfer>.3
  bike.body.rotation.z=walking ? .062*transfer : 0
  if(activeBike!==bike){
   if(activeBike)activeBike.body.visible=false
   activeBike=bike;bike.body.visible=true
  }
  hd.position.copy(origin);hd.position.y+=bounce
  hd.rotation.set(-pitch,angle-lean*.1+Math.PI,lean*(roam?.48:.26),'YXZ')
  const {bones:b,person,axles}=bike
  rearKit.position.set(0,[.65,.86,.79][i],axles[1].z-axles[1].r-.018)
  rearKit.rotation.x=.15
  pack.visible=rearKit.visible=!cockpit
  dressRider(b,person)
  b.head.scale.setScalar(cockpit?.001:1)
  axles.forEach(({w,y,r,z,q},j)=>{
   w.position.y=y+unsprung[j]-bounce-z*Math.sin(pitch)
   w.quaternion.copy(q).premultiply(axleQ.setFromAxisAngle(axisX,distance/r))
  })
  const breath=walkTime*.29
  const stride=walking?footPose(i):null
  const weight=stride?.weight||0
  const leanForward=([.18,.29,.68][i]+v*.002-loadShift*.007)*(1-weight)+(stride?.bend||0)+pose(motionClips.riderChest,breath)
  person.rotation.y=stride?.yaw||0
  person.position.set(stride?.hipX??(-lean*.032),[-.105,.055,-.028][i]*(1-weight)+(stride?.rise||0),[-.245,-.13,-.19][i]*(1-weight)+(stride?.hipZ||0))
  const twist=walking?pose(motionClips.pelvis,stridePhase)*gaitWeight:0
  b.spine.rotation.set(leanForward,-twist*1.35,-lean*.12+twist*.31)
  b.neck.rotation.set(pose(motionClips.riderHead,breath)-leanForward*.78,lean*.36+.09*Math.sin(walkTime*1.25)+twist-Math.sin(lookX)*.31,0)
  hd.worldToLocal(b.neck.getWorldPosition(neckPoint))
  pack.position.copy(neckPoint)
  pack.position.y-=.193*Math.cos(leanForward)-.17*Math.sin(leanForward)
  const behind=.127*Math.cos(leanForward)+.193*Math.sin(leanForward)
  pack.position.z-=behind*Math.cos(person.rotation.y)
  pack.position.x-=behind*Math.sin(person.rotation.y)
  pack.rotation.set(leanForward,person.rotation.y,-lean*.12,'YXZ')
  for(const side of ['L','R']){
   const d=side==='L'?1:-1,down=side==='L'?foot:0
   const target=new V(d*[.357,.349,.286][i],[1.124,1.224,.887][i],[.115,.212,.336][i]).sub(person.position)
   const goals=stride?.targets(d)
   if(goals)target.lerp(goals.handGoal,stride.release)
   poseChain(person,b['upperarm_'+side],b['forearm_'+side],b['hand_'+side],target,new V(d*(stride?.19:.5),-1,-.6))
   const boot=new V(d*(.224+.064*down),[.365,.475,.425][i]*(1-down)+(.091-bounce)*down,[.044,-.155,-.21][i]*(1-down)-.19*down).sub(person.position)
   if(goals)boot.copy(goals.footGoal)
   poseChain(person,b['thigh_'+side],b['calf_'+side],b['foot_'+side],boot,new V((.36-.32*weight)*d,0,1))
   const ankle=b['foot_'+side]
   ankle.quaternion.copy(ankle.parent.getWorldQuaternion(P).invert().multiply(person.getWorldQuaternion(Q)))
   ankle.quaternion.multiply(axleQ.setFromAxisAngle(axisX,goals?.toe||0)).multiply(ankle.userData.rest)
  }
 }
 // Four degrees of freedom around static sag: sprung heave, pitch and two axles.
 const unsprung=[0,0],velocity=[0,0],forces=[0,0]
 let pitchRate=0,lastBike=-1
 function suspend(dt,s,i){
  if(i!==lastBike){
   bounce=rate=pitch=pitchRate=0;velocity.fill(0);unsprung.fill(0);lastBike=i
  }
  const mass=[285,185,225,158,1100][i],base=[1.66,1.47,1.43,1.44,2.5][i]
  const k=[18600,11800,22200,14300,33000][i],travel=[.067,.115,.062,.055,.1][i]
  if(dt<=0)return
  const steps=Math.ceil(dt*480),h=dt/steps
  const bias=[.44,.48,.53,.46,.5][i]
  for(let n=0;n<steps;n++){
   for(let j=0;j<2;j++){
    const arm=base*(1-bias-j),p=s-v*(dt-n*h)+arm
    const roadY=.003*Math.sin(p*3.2)+.002*Math.sin(p*7.3)+.009*Math.pow(Math.max(0,Math.cos(p*.43)),32)
    const compression=unsprung[j]-bounce-arm*pitch
    const relative=velocity[j]-rate-arm*pitchRate
    const wheelMass=i===4?42:j?18:14
    const preload=(mass*(j?1-bias:bias)+wheelMass)*9.81
    // Progressive linkage, digressive compression/rebound and bump stops.
    const ratio=compression/travel
    const damping=(relative>0?1110:1620)*(i===4?2.5:1)/(1+.23*Math.abs(relative))
    forces[j]=k*(j?1.08:.94)*compression*(1+.28*ratio*ratio)+damping*relative+145000*(compression-clamp(compression,-travel,travel))
    const tire=Math.max(-preload,145000*(roadY-unsprung[j])-220*velocity[j])
    velocity[j]+=h*(tire-forces[j])/wheelMass
    unsprung[j]+=h*velocity[j]
   }
   rate+=h*(forces[0]+forces[1])/mass
   pitchRate+=h*((forces[0]*(1-bias)-forces[1]*bias)*base+loadShift*mass*.55)/(mass*base*base*.22)
   bounce+=rate*h;pitch+=pitchRate*h
  }
 }
 let followAngle=null,followSpeed=0,followBank=0
 let zoomFoot=0,zoomGoal=0
 canvas.addEventListener('wheel',e=>{
  if(!walking||festival||paused||e.ctrlKey||transfer<1)return
  e.preventDefault()
  zoomGoal=clamp(zoomGoal-e.deltaY*(e.deltaMode?.045:.0013),0,1)
  center.hidden=false
 },{passive:false})
 let gaze=null,lookX=0,lookY=0
 const center=$('centerView')
 function resetView(){
  zoomFoot=zoomGoal=0;followAngle=null;gaze=null;lookX=lookY=0;center.hidden=true
 }
 globalThis.recenterRide=resetView
 center.onclick=resetView
 window.addEventListener('keydown',e=>{
  if(e.key==='Home'&&!paused&&!canvas.hidden){e.preventDefault();resetView()}
 })
 function rotateView(x,y){
  lookX=(lookX+x)%(Math.PI*2)
  lookY=clamp(lookY+y,cockpit||festival?-1.38:-.42,1.06)
  center.hidden=false
  if(roam)roam.arrival=-Infinity
 }
 canvas.onpointerdown=e=>{
  if(paused||gaze||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  gaze={id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 window.addEventListener("pointermove",e=>{
  if(paused||canvas.hidden||document.querySelector('dialog[open]'))return
  const sensitivity=Math.PI/Math.max(260,canvas.clientWidth*.56)
  // Mouse hover rotates freely. Touch and pen require a captured contact.
  if(e.pointerType==='mouse'&&!gaze){
   if(e.buttons===0&&!e.target.closest?.("button,a,input,select,summary,details")&&(e.movementX||e.movementY))
    rotateView(e.movementX*sensitivity,e.movementY*.004)
   return
  }
  if(gaze?.id!==e.pointerId)return
  rotateView((e.clientX-gaze.x)*sensitivity,(e.clientY-gaze.y)*.005)
  gaze.x=e.clientX;gaze.y=e.clientY
 })
 canvas.onlostpointercapture=e=>{if(gaze?.id===e.pointerId)gaze=null}
 canvas.ondblclick=resetView
 function freeLook(firstPerson,dt,origin){
  if(paused)gaze=null
  else{
   const dx=Number(!!keys.l)-Number(!!keys.j),dy=Number(!!keys.k)-Number(!!keys.i)
   if(dx||dy)rotateView(dx*dt*2.4,dy*dt*1.5)
  }
  if(firstPerson){
   cam.rotation.reorder('YXZ')
   cam.rotation.y-=lookX
   cam.rotation.x=clamp(cam.rotation.x-lookY,-1.48,1.48)
   return
  }
  if(lookX||lookY){
   const pivot=origin.clone().setY(1.23+zoomFoot*.33)
   const orbit=new T.Spherical().setFromVector3(cam.position.clone().sub(pivot))
   orbit.theta-=lookX
   orbit.phi=clamp(orbit.phi-lookY,.055,Math.PI/2-.025)
   cam.position.setFromSpherical(orbit).add(pivot)
   cam.lookAt(pivot)
  }
  // Shorten the chase arm before it passes through a nearby mapped wall.
  if(!cityData)return
  const x=origin.x,y=-origin.z,dx=cam.position.x-x,dy=-cam.position.z-y
  let fraction=1
  const test=ring=>{
   for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length]
    const det=dx*(d-b)-dy*(c-a)
    if(Math.abs(det)<1e-7)continue
    const t=((a-x)*(d-b)-(b-y)*(c-a))/det
    const s=((a-x)*dy-(b-y)*dx)/det
    if(t>0&&t<fraction&&s>=0&&s<=1)fraction=t
   }
  }
  const tx=Math.floor(x/100),ty=Math.floor(y/100)
  for(let i=tx-1;i<=tx+1;i++)for(let j=ty-1;j<=ty+1;j++)
   for(const [,,ring] of cityData.tiles[i+','+j]||[]){
    if(Math.abs(ring[0][0]-x)<60&&Math.abs(ring[0][1]-y)<60)test(ring)
   }
  if(fraction<1){
   const t=Math.max(.03,fraction-.22)
   cam.position.set(x+dx*t,cam.position.y+1.3*(1-t),-y-dy*t)
   cam.lookAt(x-dx*.45,1.1,-y+dy*.45)
  }
 }
 function draw(){
  const nextLite=typeof useLite==='function'&&useLite()
  if(lite!==nextLite){lite=nextLite;width=0;quality=1;renderer.shadowMap.enabled=!lite;elapsed=samples=0}
  if(riding||v>0)adapt(performance.now()-lastDraw)
  if(w!==width||h!==height){
   width=w;height=h;cam.aspect=w/h;cam.updateProjectionMatrix()
   renderer.setPixelRatio(quality*Math.min(1,Math.sqrt((lite?600000:1450000)/(w*h))));renderer.setSize(w,h,false)
  }
  const now=performance.now(),dt=Math.min(.05,(now-lastDraw)/1000);lastDraw=now
  if(!paused)walkTime+=dt
  const z=roam?roam.z:south(pos),distance=walking&&!festival?stopPoint.distance:roam?roam.distance:pos
  streets.visible=!!roam
  const origin=roam?new V(roam.u,.07,-z):at(pos,x)
  contact.visible=walking&&!festival&&transfer>.22
  contact.position.copy(origin);contact.position.y=.084
  if(globalThis.cityWalking?.festival()){
   fair??=buildFair();eyes(origin,roam.angle);freeLook(true,dt,origin);renderer.render(fair,cam);return
  }
  globalThis.cityGuide?.update()
  cityLayer?.(origin.x,z,lite,!!roam)
  environment(paused?0:dt,origin)
  const angle=roam?roam.angle:yaw(pos)
  for(const [g,[u,b]] of sites21)g.visible=!!roam&&Math.hypot(roam.u-u,z-b)<(lite?135:205)
  for(const [s,g] of zones20){
   const [cx,cz]=typeof s==='number'?[275,s*90+45]:s.split(',').map(n=>Number(n)*90+45)
   g.visible=!!roam&&Math.abs(roam.u-cx)<250&&Math.abs(cz-z)<(lite?175:245)
  }
  district()
  for(const w of walkers)w.imported=false
  let pedestrian=0
  for(const {body,legs,arms,knees,start,side} of walkers){
   const n=pedestrian++
   // Walk along pavements in both directions, with independent stride lengths.
   const direction=n%4<2?1:-1
   const jogging=n%7===1
   const pace=jogging?3.15:1.08+.09*(n%5)
   const pathDistance=10+Math.floor(n/2)*97+(n%2)*8+direction*walkTime*pace
   const sidewalk=roam&&globalThis.cityGuide?.along(pathDistance,side*(4.77+n%3*.19))
   if(sidewalk&&Math.hypot(sidewalk.u-roam.u,sidewalk.z-z)<80){
    const phase=walkTime*pace/((jogging?2.24:1.34)*body.scale.x)+n*.37
    body.visible=true
    body.position.set(sidewalk.u,.087,-sidewalk.z)
    const heading=sidewalk.angle+(direction<0?Math.PI:0)
    const prev=body.userData.heading??heading
    const delta=Math.atan2(Math.sin(heading-prev),Math.cos(heading-prev))
    body.userData.heading=prev+delta*(1-Math.exp(-dt*9))
    body.rotation.set(0,body.userData.heading,0,'YXZ')
    walkCycle(body,legs,knees,arms,phase,jogging)
    continue
   }
   const p=quarter.visible&&crowd[n]
   if(p){
    const time=walkTime*.57+p.seed,step=Math.sin(time)*2.45
    const dx=Math.cos(p.yaw),dz=Math.sin(p.yaw),swing=Math.cos(time)*Math.sin(step*4)
    body.visible=true
    body.position.set(p.x+dx*step+dz*2.39,.08+.035*Math.abs(swing),-p.z-dz*step+dx*2.39)
    body.rotation.y=p.yaw+(Math.cos(time)>0?-1:1)*Math.PI/2
    walkCycle(body,legs,knees,arms,step/1.34)
    continue
   }
   const phase=walkTime+start,s=start+14*Math.sin(phase*.085)
   body.visible=Math.abs(z-s)<(lite?42:82)&&(!roam||Math.abs(roam.u-west(s))<90)
   if(!body.visible)continue
   body.position.copy(at(s,side*6.28,.06));body.rotation.y=yaw(s)+(Math.cos(phase*.085)<0?Math.PI:0)
   const stride=Math.sin(s*4.5)*Math.cos(phase*.085)
   body.position.y+=.034*Math.abs(stride)
   body.rotation.z=.033*stride
   walkCycle(body,legs,knees,arms,s/1.34)

  }
  animate20(origin,dt)
  sun.target.position.copy(origin);sun.position.copy(sun.target.position).add(skyOffset)
  for(const [section,obj] of chunks)obj.visible=section*90<z+(lite?135:205)&&(section+1)*90>z-(roam?205:62)
  for(const [s,obj] of street)obj.visible=s>(roam?z:pos)-(roam?204:50)&&s<(roam?z:pos)+(lite?140:204)
  obstacles.forEach((o,i)=>{o.visible=!roam&&cones[i][0]!==hit})
  commuters.forEach((g,i)=>{
   const dir=i%2?-1:1
   const p=roam&&globalThis.cityGuide?.along(12+i*61+dir*walkTime*9.6,-dir*(.57+.11*Math.sin(walkTime+i)))
   g.visible=!!p&&Math.hypot(p.u-roam.u,p.z-z)<105
   if(g.visible){g.position.set(p.u,.07,-p.z);g.rotation.y=p.angle+(dir<0?Math.PI:0);g.rotation.z=.026*Math.sin(walkTime+i)}
  })
  traffic.forEach((g,i)=>{
   if(roam&&globalThis.cityGuide){
    const dir=i%3===1||i===0?-1:1
    const p=cityGuide.along(48+i*96+dir*walkTime*7.8,-dir*2.16)
    g.visible=!!p&&Math.hypot(p.u-roam.u,p.z-z)<145
    if(g.visible){g.position.set(p.u,.07,-p.z);g.rotation.y=p.angle+(dir<0?Math.PI:0)}
    return
   }
   const car=cars[i];g.visible=!roam&&car.s>pos-8&&car.s<pos+170
   g.position.copy(at(car.s,car.l));g.rotation.y=yaw(car.s)
  })
  const end=jobs[index]?.[2]
  marker.visible=!roam&&end>pos
  if(marker.visible){marker.position.copy(at(end));marker.rotation.y=yaw(end)}
  const tint=[0x194050,0xb73925,0xe2a128,0x36734f][jacketIndex]||0x194050
  paint(jacket).color.setHex(tint)
  if(human&&hd.userData.tint!==tint){
   hd.userData.tint=tint
   human.then(person=>person.traverse(o=>{
    if(!o.isMesh||!o.material.color)return
    o.userData.original??=o.material.color.clone()
    o.material.color.copy(o.userData.original)
    if(jacketIndex)o.material.color.lerp(new T.Color(tint),.52)
   })).catch(()=>{})
  }
  const model=config[0],scale=model===3?.82:1
  trim.forEach((o,i)=>o.visible=i===model)
  if(!paused){
   const smooth=1-Math.exp(-dt*9)
   const accel=clamp((v-previousSpeed)/Math.max(dt,.008),-12,8)
   loadShift+=(accel-loadShift)*smooth
   suspend(dt,distance,model)
   foot+=(clamp(1-v/2.4,0,1)-foot)*smooth
  }
  previousSpeed=v
  moto.position.copy(origin);moto.position.y+=bounce
  moto.rotation.order='YXZ'
  moto.rotation.set(pitch,angle-lean*.1,-lean*(roam?.48:.26))
  for(const wheel of wheels){
   const dz=wheel.position.z
   wheel.position.y=(.33*scale+unsprung[dz<0?0:1]-bounce+dz*Math.sin(pitch))/Math.cos(pitch)
   wheel.scale.setScalar(scale);wheel.rotation.x=-distance/(.33*scale)
  }
  const frontTravel=wheels[0].position.y-.33,rearTravel=wheels[1].position.y-.33
  for(const o of sliders)o.position.y=o.userData.y+frontTravel
  for(const o of shocks){o.scale.y=1-rearTravel/.32;o.position.y=.71*(1-o.scale.y)}
  for(const o of arms){o.position.y=.375+rearTravel*.5;o.rotation.x=o.userData.angle-rearTravel/.68}
  upper.rotation.set((model===2?-.17:model===1?.06:0)+loadShift*.006-v*.002-pose(motionClips.riderChest,walkTime*.29),-lean*.065,-lean*.095)
  upper.position.y=.91+.004*Math.sin(walkTime*3)-bounce*.35
  helmet.rotation.set(-upper.rotation.x*.75-pitch,-lean*.33,lean*.1)
  if(casualHead){
   casualHead.visible=walking&&transfer>.78
   helmet.visible=!casualHead.visible
   blink(casualHead)
   casualHead.rotation.x=helmet.rotation.x*.7
   casualHead.rotation.y=Math.PI+Math.sin(walkTime*.94)*.07
   casualJacket.children[0].material.color.setHex(fabric[jacketIndex]).multiplyScalar(1.75)
  }
  const onFoot=walking?footPose(Math.min(2,model)):null
  rider.position.set(0,0,0);rider.rotation.y=0
  if(onFoot){
   rider.position.set(-onFoot.hipX,onFoot.rise,-onFoot.hipZ)
   rider.rotation.y=onFoot.yaw
   upper.rotation.x=.46*onFoot.weight-onFoot.bend
  }
  for(const move of limbs)move(onFoot)
  tail.material.emissiveIntensity=keys.s||keys.hard?3:.55
  shade.position.copy(origin);shade.position.y+=.009;shade.rotation.y=angle
  const speed=Math.round(v*3.6),gear=model===3?'D':speed<2?'N':Math.min(6,1+Math.floor(speed/18))
  const rpm=Math.round((speed<2?1300:model===3?2400+speed*75:1800+speed*320/gear)/100)
  const label=[model,speed,gear,rpm,Math.round(fuel)].join('/')
  if(reading!==label){
   reading=label
   const accent=['#ff7855','#65eac5','#ffd258','#65eac5','#fff'][model]
   ctx.fillStyle='#0b151f';ctx.fillRect(0,0,512,208)
   for(let j=0;j<30;j++){
    ctx.fillStyle=j*3>rpm?'#293742':j>24?'#ff4738':accent
    ctx.fillRect(18+j*16,18,12,18)
   }
   ctx.fillStyle='#eefafa';ctx.font='bold 112px monospace';ctx.fillText(String(speed).padStart(3,'0'),14,145)
   ctx.font='bold 28px Arial';ctx.fillText('km/h',230,141)
   ctx.fillStyle=accent;ctx.font='bold 80px Arial';ctx.fillText(gear,398,143)
   ctx.font='bold 24px Arial';ctx.fillText('GEAR',390,69)
   ctx.fillText(rpm*100+' RPM',20,188);ctx.fillText('FUEL '+Math.round(fuel)+'%',315,188)
   dash.needsUpdate=true
  }
  for(const {s,g,lamp} of stops3d){
   g.visible=!roam&&s-pos<155&&s-pos>-10
   if(lamp){
    const green=s<=lastStop&&!(stopType==='Signal'&&pos===s)
    lamp.material.color.set(green?0x2aff8a:0xff2700);lamp.position.y=green?1.85:2.7
   }
  }
  const driving=config[0]===4
  car.visible=driving&&!cockpit
  car.position.copy(origin);car.rotation.y=angle-lean*.035;car.rotation.z=-lean*.022
  for(const tire of tires)tire.rotation.x=-distance/.34
  scooter.visible=config[0]===3
  const parkedAt=walking?new V(stopPoint.u,.07,-stopPoint.z):origin
  if(walking){
   moto.position.copy(parkedAt);moto.rotation.set(0,stopPoint.angle,0)
   car.position.copy(parkedAt);car.rotation.y=stopPoint.angle
   shade.position.copy(parkedAt);shade.position.y+=.009;shade.rotation.y=stopPoint.angle
  }
  imported(model,parkedAt,walking?stopPoint.angle:angle,walking?stopPoint.distance:distance)
  instruments(model,speed,gear,rpm)
  moto.visible=!driving&&!hd.visible
  const mount=driving?car:hd.visible?hd:moto
  if(roam?.lift&&model<3){
   mount.rotation.x+=roam.lift*(hd.visible?-1:1)
   mount.position.y+=.69*Math.sin(roam.lift)
  }
  if(beam.parent!==mount)mount.add(beam,beam.target)
  beam.target.position.z=hd.visible?16:-16
  beam.position.z=driving?-2.05:hd.visible?.94:-.86
  shade.scale.set(driving?1.14:.46,.005,driving?2.37:1.12)
  rider.visible=!cockpit
  if(driving&&walking){if(rider.parent!==city)city.add(rider);rider.position.copy(origin);rider.rotation.y=angle}
  else if(rider.parent!==moto)moto.add(rider)
  // Smooth only the chase heading, keeping the player and mouse response immediate.
  const chase=roam&&!walking&&!cockpit
  if(!chase||followAngle===null){
   followAngle=chase?angle:null;followSpeed=v;followBank=lean
  }
  if(chase&&!paused){
   const delta=angle-followAngle
   followAngle+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*8.5))
   followSpeed+=(v-followSpeed)*(1-Math.exp(-dt*3))
   followBank+=(lean-followBank)*(1-Math.exp(-dt*6))
  }
  const flow=chase?clamp(followSpeed/18,0,1):0
  const fov=62+flow*4
  if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}
  const back=cockpit ? .18 : (driving?6.3:3.98)+flow*.61
  if(roam){
   const pan=(roam.pan||0)*Math.max(0,1-roam.distance/5)
   const heading=(chase?followAngle:angle)+pan
   const facing=new V(-Math.sin(heading),0,-Math.cos(heading))
   cam.position.copy(origin).addScaledVector(facing,-back);cam.position.y=cockpit?1.54:driving?3.05:2.23
   const aim=origin.clone().addScaledVector(facing,10).setY(-.2)
   if(chase){
    cam.position.y+=flow*.17+clamp(-loadShift*.012,-.06,.09)
    aim.x+=Math.cos(heading)*followBank*.76
    aim.z-=Math.sin(heading)*followBank*.76
   }
   cam.lookAt(aim)
   if(chase)cam.rotateZ(-followBank*.032)
  }else{
  cam.position.copy(at(pos-back,x+(cockpit?0:.64),cockpit?1.49:driving?3:2.16))
  cam.lookAt(at(pos+10,x,cockpit?-.38:-.22))
  }
  if(cockpit&&!driving){cam.position.y+=bounce*.42;cam.rotateX(-.074);cam.rotateZ(-lean*.058)}
  if(gauge.visible){
   cam.position.copy(origin).add(new V(0,[1.48,1.62,1.33][model]+bounce*.48,[.17,.14,.065][model]).applyAxisAngle(new V(0,1,0),angle))
   cam.rotation.set(-[.34,.32,.38][model]+pitch*.45,angle-lean*.1,-lean*.135,'YXZ')
  }
  if(globalThis.cityWalking?.active()){
   gauge.visible=false
   const pull=transfer*transfer*(3-2*transfer)
   const yaw=angle+.52*Math.sin(transfer*Math.PI)
   zoomFoot+=((transferDir||approach?0:zoomGoal)-zoomFoot)*(1-Math.exp(-dt*10))
   const radius=T.MathUtils.lerp(3.98-(cam.aspect<.78?.18:.72)*pull,1.04,zoomFoot)
   cam.position.set(origin.x+Math.sin(yaw)*radius,2.23-.24*pull-.29*zoomFoot,origin.z+Math.cos(yaw)*radius)
   cam.lookAt(origin.x,1.23-.12*pull+.45*zoomFoot,origin.z)
   if(hd.visible){
    hd.position.copy(parkedAt);hd.rotation.set(0,stopPoint.angle+Math.PI,0)
    hd.position.y=.07
   }
   $('dial').style.visibility=''
  }
  freeLook(cockpit&&!walking,dt,origin)
  // Lift above the fort perimeter when stopped at the entrance.
  if(roam&&!walking&&!cockpit&&!lookX&&!lookY&&Math.abs(v)<4&&Math.hypot(roam.u-645,roam.z+411)<12){
   const blend=1-Math.max(Math.abs(v)/4,Math.hypot(roam.u-645,roam.z+411)/12)
   cam.position.y+=blend*10
   cam.lookAt(origin.clone().lerp(new V(629,3,397),blend*.7).setY(1.7))
  }
  const view=roam?.viewpoint
  if(view&&!walking&&!cockpit&&roam.distance<3&&performance.now()<roam.arrival+4600&&
    (roam.school||view==='Jitgadhi Fort'||view==='Siddhababa Temple'||view.startsWith('Tinau Bridge'))){
   const t=clamp(Math.min(1-roam.distance/3,(roam.arrival+4600-performance.now())/1150),0,1)
   let eye=new V(102,8,803),target=new V(141,6,805)
   if(view==='Jitgadhi Fort'){eye.set(647,19,415);target.set(629,3,397)}
   if(view==='Siddhababa Temple'){eye.set(-314,8,2357);target.set(-337,6,2350)}
   if(view.startsWith('Tinau Bridge')){
    const north=view.endsWith('North')
    target.set(north?295:473,0,north?1341:454)
    eye.copy(target).add(new V(-42,16,-24))
   }
   const q=cam.quaternion.clone(),p=cam.position.clone()
   cam.position.copy(eye);cam.lookAt(target)
   cam.quaternion.slerp(q,1-t);cam.position.lerp(p,1-t)
  }
  sky.position.copy(cam.position)
  renderer.render(city,cam)
 }
 function show(active){
  resetView()
  $('startPlaces').hidden=!active||!cells
  if(!active)$('dial').style.visibility=''
  if(!active&&roam){globalThis.cityGuide?.clear();toggleRide()}
  if($('walk16'))$('walk16').hidden=$('tour16').hidden=!active||!!route
  $('explore').hidden=!active||!!route
  lastDraw=performance.now();samples=elapsed=0
  globalThis.drawWorld=active?draw:null
  canvas.hidden=!active;$('city').hidden=active
  mode.hidden=active
 }
 if(pilot)void loadDistrictRoads()
 draw();show(true)
 canvas.addEventListener('webglcontextlost',()=>{show(false);mode.textContent='3D unavailable'})
 }catch(error){console.warn('3D unavailable',error);mode.hidden=false;mode.textContent='3D unavailable'}
})()
