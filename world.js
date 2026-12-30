(async function(){
 const mode=$('mode'),canvas=$('gl')
 try{
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')
 const renderer=new T.WebGLRenderer({canvas,antialias:true})

 const footprints=await (await fetch('butwal.json')).json()
 const city=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.04,250)
 city.background=new T.Color(0x9dd7fb)
 city.fog=new T.FogExp2(0xeadfc9,.0105)
 city.add(new T.HemisphereLight(0xfffaff,0xb0a398,1.8))
 const sun=new T.DirectionalLight(0xffe0ba,2.3)
 sun.position.set(50,70,30);city.add(sun)
 const V=T.Vector3,metal=0x88969f,black=0x141b24,red=0xd32d16,amber=0xffae24
 const mats=new Map()
 function paint(color){
  if(typeof color==='object')return color
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:color===red ? .24:.62,metalness:color===metal ? .65:.1}))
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
 return (19877-trace[i-1][1]+t*(trace[i-1][1]-trace[i][1]))*.11082}
 const yaw=s=>-Math.atan2(west(s+6)-west(s-6),south(s+6)-south(s-6))
 const at=(s,l=0,y=0)=>new V(west(s)+l,y,-south(s))
 part(city,0xb7a78f,45,-.18,-790,650,.24,2200)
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
 function ribbon(left,right,height,material){
  const points=[],uv=[],ids=[]
  for(let s=-20;s<=1700;s+=2){
   let n=points.length/3
   points.push(...at(s,left,height).toArray(),...at(s,right,height).toArray())
   uv.push(0,s/8,1,s/8)
   if(n)ids.push(n-2,n-1,n,n,n-1,n+1)
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals()
  mesh(city,g,material,0,0,0)
 }
 ribbon(-4,4,0,new T.MeshLambertMaterial({map:asphalt}))
 ribbon(-7,-4,.055,0xd5c4ac);ribbon(4,7,.055,0xd5c4ac)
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
 const blocks=[]
 for(const [id,levels,ring] of footprints){
  const floors=levels||2+id%4,height=floors*3.2
  const shape=new T.Shape(ring.map(([a,b])=>new T.Vector2(a,b)))
  const roof=new T.ShapeGeometry(shape)
  roof.rotateX(-Math.PI/2)
  const block=group(city)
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
  blocks.push([ring[0][1],block])
 }
 const street=[]
 for(let s=4;s<1630;s+=20){
  const g=group(city),side=s%40===4?-1:1
  g.position.copy(at(s,side*5));g.rotation.y=yaw(s)
  part(g,0x424851,0,3.4,0,.1,6.8,.1)
  part(g,metal,-side*.8,6.8,0,1.7,.09,.1)
  part(g,black,-side*1.6,6.72,0,.65,.14,.32)
  part(g,0x674631,-side*10.7,1.5,0,.25,3,.25)
  for(let j=0;j<3;j++)mesh(g,new T.IcosahedronGeometry(1.65,1),[0x427747,0x689747,0x84a44b][j],-side*10.7+j*.55,3.2+j*.64,j*.55)
  street.push([s,g])
 }
 // Route boards are illustrative, not surveyed street furniture.
 for(const [s,label] of [[12,'ट्राफिक चोक'],[190,'बुटवल'],[750,'बुटवल'],[1510,'मिलनचोक']]){
  const board=group(city);board.position.copy(at(s,-5.6));board.rotation.y=yaw(s)
  part(board,metal,0,1.52,0,.08,3,.08)
  const sign=texture(512,192,p=>{
   p.fillStyle='#056150';p.fillRect(0,0,512,192);p.lineWidth=9;p.strokeStyle='white'
   p.strokeRect(6,6,500,180);p.fillStyle='white';p.font='bold 62px sans-serif';p.textAlign='center'
   p.fillText(label,256,84);p.font='bold 36px Arial';p.fillText('MILANCHOWK  ↑',256,149)
  })
  mesh(board,new T.PlaneGeometry(3.15,1.18),new T.MeshBasicMaterial({map:sign}),0,2.7,.05)
 }
 const obstacles=cones.map(([s,l])=>{
  const g=group(city);g.position.copy(at(s,l))
  mesh(g,new T.ConeGeometry(.31,.85,14),0xff5912,0,.43,0)
  mesh(g,new T.CylinderGeometry(.127,.174,.12,14),0xffffff,0,.45,0)
  part(g,black,0,.03,0,.62,.06,.62);return g
 })
 const traffic=cars.map(car=>{
  const g=group(city)
  part(g,car.color,0,.66,0,1.8,.78,3.7)
  part(g,0x273f51,0,1.22,0,1.62,.54,2.28)
  part(g,car.color,0,1.51,0,1.68,.09,2.35)
  for(const d of [-1,1]){
   part(g,red,d*.66,.84,1.86,.41,.18,.04)
   for(const z of [-1.15,1.15])pipe(g,black,.34,[d*.7,.35,z],[d*.94,.35,z])
  }
  part(g,0xffffff,0,.55,1.86,.48,.16,.03);return g
 })
 const marker=group(city)
 mesh(marker,new T.ConeGeometry(.46,.8,6),0xceff24,0,2.8,0).rotation.x=Math.PI
 part(marker,0xbbf532,0,.018,0,7.8,.02,.8)

 const moto=group(city),rider=group(moto),wheels=[]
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
 part(moto,0x971211,0,.665,.88,.2,.114,.025)
 pipe(moto,metal,.075,[.21,.31,.16],[.25,.48,.86])
 pipe(moto,black,.058,[.25,.48,.86],[.25,.49,.90])
 pipe(moto,black,.029,[-.42,1.03,-.45],[.42,1.03,-.45])
 part(moto,black,0,1.07,-.55,.27,.16,.1).rotation.x=-.35
 const dash=texture(256,96,()=>{}),ctx=dash.image.getContext('2d')
 let reading=-1
 mesh(moto,new T.PlaneGeometry(.218,.088),new T.MeshBasicMaterial({map:dash}),0,1.09,-.485).rotation.x=-.35
 part(moto,0xffffdd,0,.91,-.66,.14,.14,.10,sphere)
 for(const d of [-1,1]){
  const a=d*.105
  pipe(moto,metal,.031,[a,.33,-.72],[a,1.04,-.49])
  pipe(moto,black,.042,[a,.33,-.72],[a,.62,-.626])
  pipe(moto,black,.04,[a,.33,.72],[a,.42,.04])
  pipe(moto,red,.032,[a,.34,.62],[a,.76,.41])
  pipe(moto,black,.014,[d*.30,1.04,-.48],[d*.47,1.24,-.55])
  part(moto,metal,d*.47,1.24,-.55,.101,.063,.024,sphere)
  part(moto,amber,d*.21,.76,.77,.047,.032,.04,sphere)
  pipe(rider,jeans,.09,[d*.12,.91,.2],[d*.216,.65,-.14])
  pipe(rider,jeans,.07,[d*.216,.65,-.14],[d*.204,.36,.14])
  part(rider,rubber,d*.21,.335,.081,.09,.074,.165,sphere)
  pipe(rider,jacket,.077,[d*.179,1.316,-.048],[d*.32,1.081,-.114])
  pipe(rider,jacket,.066,[d*.32,1.081,-.114],[d*.35,1.03,-.44])
  part(rider,rubber,d*.35,1.04,-.45,.08,.06,.08,sphere)
 }
 part(rider,jacket,0,1.15,.054,.25,.36,.198,sphere).rotation.x=-.34
 part(rider,black,0,1.45,-.08,.12,.13,.12,sphere)
 part(rider,red,0,1.59,-.132,.176,.19,.21,sphere)
 part(rider,0x142134,0,1.598,-.185,.181,.093,.183,sphere)
 part(rider,0xffedc3,0,1.59,-.132,.028,.194,.214,sphere)
 part(rider,black,0,1.178,.313,.49,.473,.31)
 part(rider,amber,0,1.178,.32,.464,.44,.318)
 const logo=texture(256,128,p=>{
  p.fillStyle='#ffb12a';p.fillRect(0,0,256,128);p.fillStyle='#142134';p.font='italic 900 62px Arial';p.fillText('GALLI',25,86)
 })
 mesh(rider,new T.PlaneGeometry(.44,.22),new T.MeshBasicMaterial({map:logo}),0,1.17,.481)
 part(rider,black,0,1.34,.316,.494,.035,.35)
 renderer.shadowMap.enabled=true
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:1,far:135})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.04
 city.add(sun.target)
 city.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 const shade=part(city,new T.MeshBasicMaterial({color:0x090d15,transparent:true,opacity:.55}),0,.009,0,.46,.005,1.12,sphere)
 let width=0,height=0
 function draw(){
  if(w!==width||h!==height){
   width=w;height=h;cam.aspect=w/h;cam.updateProjectionMatrix()
   renderer.setSize(w,h,false)
  }
  sun.target.position.copy(at(pos+12));sun.position.copy(sun.target.position).add(new V(50,70,30))
  const z=south(pos)
  for(const [s,obj] of blocks)obj.visible=s>z-42&&s<z+194
  for(const [s,obj] of street)obj.visible=s>pos-10&&s<pos+164
  obstacles.forEach((o,i)=>{o.visible=cones[i][0]!==hit})
  traffic.forEach((g,i)=>{
   const car=cars[i];g.visible=car.s>pos-8&&car.s<pos+170
   g.position.copy(at(car.s,car.l));g.rotation.y=yaw(car.s)
  })
  const end=jobs[index]?.[2]
  marker.visible=end>pos
  if(marker.visible){marker.position.copy(at(end));marker.rotation.y=yaw(end)}
  moto.position.copy(at(pos,x));moto.rotation.order='YXZ'
  moto.rotation.y=yaw(pos)-lean*.1;moto.rotation.z=-lean*.26
  tail.material.emissiveIntensity=keys.s?3:.55
  shade.position.copy(at(pos,x,.009));shade.rotation.y=yaw(pos)
  for(const wheel of wheels)wheel.rotation.x=-pos/.33
  if(reading!==Math.round(v*3.6)){
   reading=Math.round(v*3.6)
   ctx.fillStyle='#a6dbc6';ctx.fillRect(0,0,256,96);ctx.fillStyle='#132d35'
   ctx.font='bold 84px monospace';ctx.fillText(reading,36,79)
   ctx.font='bold 28px Arial';ctx.fillText('KM/H',160,72);dash.needsUpdate=true
  }
  rider.visible=!cockpit
  const back=cockpit ? .27 : 4.2
  cam.position.copy(at(pos-back,x+(cockpit?0:.64),cockpit?1.49:2.16))
  cam.lookAt(at(pos+10,x,cockpit?-.38:-.22))
  renderer.render(city,cam)
 }
 function show(active){
  globalThis.drawWorld=active?draw:null
  canvas.hidden=!active;$('city').hidden=active
  mode.textContent=active?'Use 2D':'Use 3D'
 }
 draw();mode.disabled=false;mode.onclick=()=>show(canvas.hidden);show(true)
 canvas.addEventListener('webglcontextlost',()=>{show(false);mode.disabled=true;mode.textContent='2D only'})
 }catch(error){console.warn('3D unavailable',error);mode.textContent='2D only'}
})()
