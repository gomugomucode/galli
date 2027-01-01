// Local coordinates are metres west and south. Geometry is illustrative.
function butwalLandmarks({T,city,group,mesh,part,pipe,texture,batchStatic,data}){
 const loader=new T.TextureLoader()
 const material=(url,rect,repeat=1)=>{
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,color:0xb28a6a})
  loader.load(url,t=>{
   const [x,y,w,h]=rect
   const canvas=document.createElement('canvas')
   canvas.width=w;canvas.height=h
   canvas.getContext('2d').drawImage(t.image,x,y,w,h,0,0,w,h)
   const map=new T.CanvasTexture(canvas)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.repeat.set(repeat,1)
   mat.map=map;mat.color.setHex(0xffffff);mat.needsUpdate=true;t.dispose()
  })
  return mat
 }
 const leaf=new T.IcosahedronGeometry(1,1)
 function forest(g,x,z,h,i){
  part(g,0x473626,x,h*.38,z,.31,h*.76,.31)
  for(let j=0;j<4;j++){
   const a=i*3.4+j*1.6
   part(g,[0x3c612d,0x284a25,0x5e713a,0x768544][(i+j)%4],x+Math.sin(a)*h*.16,h*(.6+j*.08),z+Math.cos(a)*h*.16,h*.24,h*.29,h*.23,leaf)
  }
 }
 const masonry=material('fort.webp',[542,363,77,52],3)
 masonry.emissive.setHex(0x30170d)
 const brass=material('siddha.webp',[655,529,201,61],3)
 const earth=material('fort.webp',[40,334,155,97],4)
 const rock=material('siddha.webp',[16,288,228,222],2)
 const groupList=[]
 function site(x,z){
  const g=group(city);g.position.set(x,0,-z);groupList.push(g);return g
 }
 function label(g,text,x,y,z,rot){
  const map=texture(768,144,p=>{
   p.fillStyle='#204439';p.fillRect(0,0,768,144)
   p.strokeStyle='#eee4be';p.lineWidth=6;p.strokeRect(5,5,758,134)
   p.fillStyle='#fff5d4';p.font='bold 58px sans-serif';p.textAlign='center';p.fillText(text,384,94,730)
  })
  mesh(g,new T.PlaneGeometry(6,1.14),new T.MeshBasicMaterial({map,side:T.DoubleSide}),x,y,z).rotation.y=rot
 }
 const points=[]
 for(const [id,a,b,c,d] of data.extension.bridges){
  const g=site((a+c)/2,(b+d)/2),L=Math.hypot(c-a,d-b),wide=id===27032646,r=wide?4:2.9
  g.rotation.y=Math.atan2(d-b,c-a)
  part(g,0x65605b,0,.063,0,L,.04,r*2)
  for(const sign of [-1,1]){
   const z=sign*(r+.34)
   part(g,0xb5afa2,0,.09,z,L,.23,.83)
   for(const y of [.49,.85,1.21])part(g,0xddd6c4,0,y,z,L,.115,.14)
   for(let x=-L/2;x<L/2;x+=2.65){
    part(g,0xd6cbbb,x,.7,z,.21,1.27,.24)
    part(g,Math.round((x+L/2)/2.65)%2?0xe4bb41:0x34302c,x+.66,.18,z-sign*.4,1.32,.27,.12)
   }
  }
  for(let x=-L/2+4;x<L/2;x+=7)part(g,0xf2e2aa,x,.092,0,3,.01,.12)
  for(let x=-L/2+5;x<L/2-3;x+=32){
   part(g,0x475059,x,3.4,r+.4,.14,6.8,.14)
   part(g,0x475059,x,6.8,r-.62,.12,.11,2.1)
   part(g,0xffeab8,x,6.75,r-1.55,.34,.16,.84)
  }
  label(g,'तिनाउ पुल  ·  TINAU',-L/2+5,5.2,0,-Math.PI/2)
  for(const s of [-1,1])part(g,0x526062,-L/2+5,2.6,s*r,.14,5.2,.14)
  const t=wide?.79:.81
  points.push([wide?'Tinau Bridge':'Tinau Bridge North',a+t*(c-a),b+t*(d-b),wide?'तिनाउ पुल':'उत्तरी तिनाउ पुल',Math.atan2(c-a,b-d)])
 }
 const bank=site(0,0)
 for(const [i,[x,z]] of data.extension.river.entries()){
  if(!i)continue
  const [a,b]=data.extension.river[i-1],L=Math.hypot(x-a,z-b)
  for(let j=0;j<L;j+=5){
   const u=a+j*(x-a)/L,v=b+j*(z-b)/L
   for(const side of [-1,1]){
    const n=31+Math.sin(j*2.6+i)*3
    const X=u+side*(z-b)*n/L,Z=-v+side*(x-a)*n/L
    if(Math.abs(Z-454)<9||Math.abs(Z-1341)<9)continue
    part(bank,0x96897b,X,.07,Z,1.7,.65,1.4,leaf)
    if(j%15===0)forest(bank,X+side*3,Z,4+2*Math.sin(j),j)
   }
  }
 }
 const fort=site(625,-395)
 part(fort,earth,0,.32,0,29,.7,24)
 const outline=[[-17,-14],[9,-14],[15,-11],[17,-6],[17,7],[14,12],[8,15],[-14,15],[-18,10],[-18,-14]]
 for(let i=1;i<outline.length;i++){
  const [x,z]=outline[i-1],[u,v]=outline[i],l=Math.hypot(u-x,v-z),rot=-Math.atan2(v-z,u-x)
  for(const [m,y,h,w] of [[masonry,1.42,2.84,1.7],[0xb8a185,2.9,.15,1.92]])
   part(fort,m,(x+u)/2,y,(z+v)/2,l+.3,h,w).rotation.y=rot
 }
 const foliage=new T.IcosahedronGeometry(1,2)
 for(let i=0;i<13;i++){
  const a=i*2.4,x=Math.sin(a)*5,z=Math.cos(a)*4
  pipe(fort,0x513727,.24,[-5,3,1],[x-5,8,z])
  part(fort,[0x466331,0x658241,0x314c2b][i%3],x-5,8+i%4,z,3.4,2.7,3,foliage)
 }
 part(fort,0x503724,-5,3,1,1,6,1)
 part(fort,0x9c4937,5,2.6,-6,9,4,5)
 for(const s of [-1,1])part(fort,0x88312b,5,5.1,-6+s*1.55,10,.28,3.5).rotation.x=s*.32
 label(fort,'जितगढी किल्ला  ·  JITGADHI',17,1.65,9,1.02)
 points.push(['Jitgadhi Fort',625,-395,'जितगढी किल्ला'])
 for(let j=0;j<8;j++)forest(fort,-23+j*5,-19,5+Math.cos(j),j)
 for(const s of [-1,1]){
  part(fort,0x402622,5+s*2.9,2.9,-3.45,1.34,1.47,.12)
  for(let k=-2;k<=2;k++)part(fort,0xbd9d7a,5+s*2.9+k*.24,2.9,-3.36,.044,1.47,.06)
 }
 part(fort,0x371f17,5,2.04,-3.43,1.94,2.76,.13)
 part(fort,0xaa8e73,4,.72,3,2.7,.12,13)
 for(let i=0;i<11;i++){
  part(fort,0xc1ae92,11,.78,2+i,1.8,.17+i*.17,1)
  part(fort,masonry,9.8,.82,2+i,.44,.4+i*.17,1)
 }
 part(fort,0x685546,3,5.3,5,.12,9.6,.12)
 const flag=new T.BufferGeometry()
 flag.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,-1.8,0,2.3,-1.8,0,0,-1.15,0,0,-3,0,2.8,-3,0],3))
 flag.setAttribute('uv',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],2));flag.computeVertexNormals()
 mesh(fort,flag,new T.MeshBasicMaterial({color:0xc51b38,side:T.DoubleSide}),3,10,5)
 label(fort,'जितगढी किल्ला  ·  JITGADHI',5,4.15,-3.25,0)
 const temple=site(-337.3,-2350.5)
 temple.rotation.y=Math.PI/2
 part(temple,0xb49377,0,.012,15,10,.04,50)
 for(let j=0;j<4;j++)part(temple,0xb04930,0,.14+j*.27,0,18-j,.28,18-j)
 for(let j=0;j<3;j++){
  const y=1.2+j*3.42,w=8-j*1.8
  part(temple,0x9d3224,0,y+1.25,0,w,2.5,w)
  for(const side of [-1,1])for(let i=-2;i<=2;i++){
   part(temple,0x542116,i*w*.23,y+1.25,side*w*.51,.21,2.55,.24)
   part(temple,0x542116,side*w*.51,y+1.25,i*w*.23,.24,2.55,.21)
  }
  const roof=new T.CylinderGeometry((w-1)*.707,(w+4)*.707,1.38,4)
  mesh(temple,roof,brass,0,y+3,0).rotation.y=Math.PI/4
  for(const s of [-1,1]){
   part(temple,0xdca84c,0,y+2.31,s*(w+4)/2,w+4,.17,.18)
   part(temple,0xdca84c,s*(w+4)/2,y+2.31,0,.18,.17,w+4)
  }
 }
 part(temple,0x311912,0,2.39,4.14,2.2,2.45,.19)
 mesh(temple,new T.ConeGeometry(.53,2.6,12),0xf5c45a,0,12.7,0)
 for(const s of [-1,1]){
  for(let j=0;j<18;j++)part(temple,0xa32c23,s*6,1.2,j+5,.1,1.65,.1)
  part(temple,0xbe4432,s*6,2,13.5,.14,.14,18)
 }
 label(temple,'सिद्धबाबा  ·  SIDDHABABA',0,3.98,6.3,0)
 for(let i=0;i<57;i++){
  const x=i*5-140
  part(temple,rock,x,4,-51-Math.sin(i)*6,16,46+12*Math.sin(i*.45),19,leaf)
  forest(temple,x,-23+Math.sin(i)*6,12+Math.sin(i*.9)*5,i)
  if(Math.abs(x)>11)forest(temple,x,7*Math.sin(i),7+Math.cos(i)*3,i)
 }
 for(const s of [-1,1]){
  part(temple,earth,13*s,.025,6,14,.05,32)
  for(let level=0;level<3;level++){
   const y=3.5+level*3.42,r=6-level*.9
   for(let j=-4;j<=4;j++)pipe(temple,0x64311b,.08,[j*r*.21,y,r*s],[j*(r-2.5)*.21,y+1.4,(r-2.5)*s])
  }
 }
 part(temple,0x371b15,0,2.43,4.23,2.6,2.4,.18)
 for(const s of [-1,1])part(temple,0xdeaa4d,s*1.32,2.43,4.34,.13,2.4,.12)
 points.push(['Siddhababa Temple',-337.3,-2350.5,'सिद्धबाबा मन्दिर'])
 for(const g of groupList){
  const p=g.position.clone(),y=g.rotation.y
  g.position.set(0,0,0);g.rotation.y=0;batchStatic(g);g.position.copy(p);g.rotation.y=y
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 }
 return points
}
