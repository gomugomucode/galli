// Photo coordinates refer to the local WebP sources. See in-game media credits.
function butwalPhotos(T,facades,pavement){
 const loader=new T.TextureLoader()
 const school=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide})
 const yard=new T.MeshLambertMaterial({color:0xb8a48c})
 const ridge={value:null},ready={value:0}
 function sample(image,x,y,w,h,repeat=false){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  canvas.getContext('2d').drawImage(image,x,y,w,h,0,0,w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  if(repeat)map.wrapS=map.wrapT=T.MirroredRepeatWrapping
  return map
 }
 loader.load('tinau.webp',photo=>{
  const src=photo.image
  ridge.value=sample(src,0,488,2060,344)
  ready.value=1
  // Actual bays of the orange and concrete buildings, without signage.
  const regions=[[2456,800,104,113],[2064,758,85,92],[2075,918,74,70],[2457,800,102,110]]
  for(const [i,slot] of [0,1,3,5].entries()){
   const mat=facades[slot]
   mat.map=sample(src,...regions[i],true)
   mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping
   mat.color.setHex([0xffead5,0xfff9eb,0xded7cf,0xffdbbf][i])
   mat.emissiveMap=mat.map;mat.emissive.setHex(0xfff3de);mat.emissiveIntensity=i===0?.08:.38
   mat.needsUpdate=true
  }
  photo.dispose()
 })
 loader.load('kanti.webp',map=>{
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  yard.map=sample(map.image,100,790,740,315,true)
  yard.map.repeat.set(3,8);yard.color.setHex(0xeee6dc);yard.needsUpdate=true
  school.map=map;school.needsUpdate=true
 })
 const busFace=new T.MeshLambertMaterial({color:0x273842})
 loader.load('avenue.webp',photo=>{
  // Front of the red city bus, and unobstructed asphalt below the cars.
  busFace.map=sample(photo.image,873,324,59,66)
  busFace.emissiveMap=busFace.map;busFace.emissive.setHex(0xffffff);busFace.emissiveIntensity=.55
  busFace.color.setHex(0xffffff);busFace.needsUpdate=true
  const road=sample(photo.image,1002,706,197,186,true)
  const grit=sample(photo.image,595,606,48,70,true)
  pavement.onBeforeCompile=shader=>{
   shader.uniforms.roadPhoto={value:road}
   shader.uniforms.kerbPhoto={value:grit}
   shader.vertexShader='varying vec3 streetCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreetCoord=position;')
   shader.fragmentShader='varying vec3 streetCoord; uniform sampler2D roadPhoto,kerbPhoto;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 p=streetCoord.xz;
    vec3 wear=texture2D(roadPhoto,p*.127).rgb;
    vec3 dirt=texture2D(kerbPhoto,p*.46).rgb;
    float shoulder=smoothstep(.76,.99,abs(vUv.x*2.-1.)+.11*wear.r);
    float lane=abs(vUv.x-.5);
    float tracks=1.-smoothstep(.015,.09,abs(abs(lane-.235)-.102));
    float patches=texture2D(roadPhoto,p*.036+wear.r*.12).r;
    diffuseColor.rgb=mix(diffuseColor.rgb,wear*.81,.56)*(0.91+patches*.32-tracks*.14);
    diffuseColor.rgb=mix(diffuseColor.rgb,dirt*1.35,.53*shoulder);
   `)
  }
  pavement.defines={...pavement.defines,USE_UV:''}
  pavement.needsUpdate=true;photo.dispose()
 })
 return {school,yard,ridge,ready,busFace}
}
