import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';


const $=s=>document.querySelector(s);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(61,1,.045,350);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
document.body.append(renderer.domElement);
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.06;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;

let high=true,command=false,seed=14;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
const assets={},loader=new GLTFLoader(),tex=new T.TextureLoader();
async function start(){
 const data=JSON.parse($('#data').textContent);
 $('#data').remove();
 await Promise.all(Object.entries(data).map(async ([file,bytes])=>{
  const [key,type]=file.split('.');
  if(type==='glb')assets[key]=(await loader.parseAsync(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer,'')).scene;
  else assets[key]=await tex.loadAsync('data:image/'+type+';base64,'+bytes);
 }));
 init();
}
start().catch(e=>{$('#stats').textContent=e.message;console.error(e)});
function init(){
assets.sky.colorSpace=T.SRGBColorSpace;
assets.sky.wrapS=T.MirroredRepeatWrapping;
assets.sky.repeat.x=3;
assets.sky.offset.x=.14;
const sky=new T.Mesh(new T.CylinderGeometry(130,130,108,96,1,true),new T.MeshBasicMaterial({map:assets.sky,side:T.BackSide,fog:false,toneMapped:false}));
sky.scale.x=-1;scene.add(sky);scene.background=new T.Color(0x879bab);scene.fog=new T.FogExp2(0xd6d5c5,.012);
const sun=new T.DirectionalLight(0xffdeaa,3.5);
sun.position.set(-48,39,24);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-37,right:37,top:37,bottom:-37,far:160});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;sun.shadow.bias=-.0002;
scene.add(sun,new T.HemisphereLight(0xc6ddff,0xffdda1,2.28),camera);
const mat=(color,name,x=1,y=1)=>{
 const m=new T.MeshStandardMaterial({color});
 if(name){
  const t=m.map=assets[name].clone();
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.repeat.set(x,y);t.anisotropy=8;t.needsUpdate=true;
 }
 return m;
};
function put(o,x,y,z,parent=scene){
 parent.add(o);o.position.set(x,y,z);
 o.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});
 return o;
}
function model(key,x,y,z,w=1,h=w,d=w){
 const o=put(assets[key].clone(),x,y,z);o.scale.set(w,h,d);return o;
}
const cube=new T.BoxGeometry();
function box(m,x,y,z,w,h,d){
 const o=put(new T.Mesh(cube,m),x,y,z);o.scale.set(w,h,d);return o;
}
const stone=mat(0xbab5ae,'render',2,2),roof=mat(0x646672,'slate',3,2),dark=mat(0x393128);
for(const s of [-1,1]){
 box(mat(0xb6b569,'sward',40,20),0,-1,s*84,320,2,160);
 box(mat(0xe3ddce,'track',1,16),0,.01,s>0?53:-8,5,.03,s>0?98:8);
 box(mat(0xb8a587,'track',1,9),s*20,.04,-32,4,.025,58).rotation.y=-s*.77;
}
const water=mat(0x445357);water.roughness=.24;water.metalness=.25;
water.normalMap=assets.trackN;water.normalMap.wrapS=water.normalMap.wrapT=T.RepeatWrapping;
water.normalMap.repeat.set(70,3);water.normalScale.set(.28,.28);
box(water,0,-.63,0,320,.1,8.1).castShadow=false;
box(mat(0xb4ada3,'pave',2,4),0,-.24,0,5.4,.56,8.4);
let block;assets.block.traverse(o=>{if(o.isMesh)block=o.geometry});
const stones=new T.InstancedMesh(block,mat(0xaca798,'render'),96);
const dummy=new T.Object3D();
let count=0;
for(const s of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<10;i++){
 dummy.rotation.y=Math.PI/2;dummy.position.set(s*2.51,j*.36+.18,i-4.5+(j%2)*.22);
 dummy.scale.set(.994,.93,1);dummy.updateMatrix();
 stones.setMatrixAt(count,dummy.matrix);stones.setColorAt(count++,new T.Color().setScalar(.6+rand()*.6));
}
stones.count=count;put(stones,0,0,0);
// Bell tower and nave
box(stone,-10,3,-23,8,6,14);
for(const s of [-1,1])box(roof,-10+s*2,7,-23,5,.25,15).rotation.z=-s*.51;
box(stone,-10,6,-16,4.8,12,5);
put(new T.Mesh(new T.ConeGeometry(4,6,4),roof),-10,15,-16).rotation.y=Math.PI/4;
for(const x of [-11,-9])box(dark,x,10,-13.47,.76,2.1,.1);
box(dark,-10,1.65,-13.45,2,3.3,.18);
box(dark,-10,18,-16,.13,2,.13);box(dark,-10,18.3,-16,1.1,.13,.13);
for(let i=0;i<4;i++)box(dark,-5.98,3,-19-i*3,.12,2.7,1.25);
model('cottage',13,0,-18,11,8,9).rotation.y=-.23;
model('cottage',24,0,-27,9,6,8);
model('sherman',-4.6,0,8,.9).rotation.y=-.36;
const gun=put(assets.garand.clone(),.19,-.2,-.39,camera);
gun.rotation.y=.12;gun.traverse(n=>n.castShadow=false);
const markers=new T.Group();scene.add(markers);
for(const [x,z] of [[-1.55,9],[1.4,6],[-.8,2],[.2,-3]]){
 model('ranger',x,.05,z);
 put(new T.Mesh(new T.ConeGeometry(.38,.63,4),new T.MeshBasicMaterial({color:0x50cfff})),x,2.6,z,markers).rotation.z=Math.PI;
}
put(new T.Mesh(new T.RingGeometry(3,3.14,64),new T.MeshBasicMaterial({color:0xffbe45})),0,.1,-12,markers).rotation.x=-Math.PI/2;
assets.linden.traverse(o=>{
 if(!o.isMesh||!o.material.map)return;
 o.material.alphaTest=.24;
 o.material.color.set(0xdad194);
 o.material.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.25,.65,.1))),.55);');
 };
});
for(let i=0;i<24;i++){
 const s=i%2?1:-1,x=s*(16+rand()*43),z=(i<12?-1:1)*(6+rand()*42);
 model('linden',x,0,z,8+rand()*7,9+rand()*8,10);
}
model('linden',-17,0,10,13,13,13);
model('linden',7,0,-9,7,9,7);
const wheat=new T.InstancedMesh(new T.ConeGeometry(.034,1,3),mat(0xffffff),85000);
for(let i=0;i<wheat.instanceMatrix.count;i++){
 const x=(i%2?1:-1)*(2.8+rand()*32),z=(rand()>.5?1:-1)*(4.1+rand()*34);
 const field=Math.abs(x)>8&&z>5;
 dummy.position.set(x,0,z);dummy.rotation.set(.1,rand()*6,rand()*.42-.21);
 dummy.scale.set(1,field?1.5+rand():.25+rand()*.65,1);dummy.updateMatrix();
 wheat.setMatrixAt(i,dummy.matrix);wheat.setColorAt(i,new T.Color(field?0xeac064:0x878241).multiplyScalar(.55+rand()*.7));
}
scene.add(wheat);wheat.receiveShadow=true;
const rock=new T.DodecahedronGeometry(1,1);
function scatter(n,positions){
 const batch=new T.InstancedMesh(rock,mat(0xffffff,"sward",3,2),n);
 for(let i=0;i<n;i++){
  const [x,y,z,w,h,d,c]=positions(i);
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rand()*.2,rand()*.4,rand()*.14);
  dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
  batch.setColorAt(i,new T.Color(c).multiplyScalar(.65+rand()*.55));
 }
 put(batch,0,0,0);
}
scatter(650,i=>{
 const x=(i%2?1:-1)*(2.8+rand()*42);
 return [x,-.19,(i%4<2?1:-1)*(3.65+rand()*.76),.25+rand()*.6,.25+rand()*.53,.64,rand()<.6?0x938874:0x7f8537];
});
scatter(380,i=>{
 const s=i%2?1:-1;
 return [s*(3.6+rand()*47),.4,(i%4<2?-1:1)*(5.25+rand()*.96),1.15,.42+rand()*.68,.78,0x939650];
});
scatter(220,i=>[(i%2?1:-1)*(4+rand()*65),1,-36-rand()*28,3,2+rand()*7,3,0x727e38]);
scatter(55,i=>[rand()*210-105,-6,-76-rand()*39,26,10+rand()*16,26,0x788454]);

function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)*(high?1:.8));
 renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
}
function reset(){
 camera.position.set(0,command?24:1.65,command?31:13);
 camera.rotation.set(command?-.61:.063,0,0,'YXZ');
 markers.visible=command;gun.visible=!command;
 $('#mode').textContent=command?'C · First person':'C · Command';
 renderer.shadowMap.needsUpdate=true;
}
$('#mode').onclick=()=>{command=!command;reset()};
$('#reset').onclick=reset;
$('#quality').onclick=()=>{
 high=!high;$('#quality').textContent=high?'Q · High':'Q · Balanced';
 sun.castShadow=high;wheat.count=high?85000:38000;
 renderer.shadowMap.needsUpdate=true;resize();
};
$('#credits').onclick=()=>document.querySelector('dialog').showModal();
const keys=new Set();
onkeydown=e=>{
 if(e.repeat||$('dialog').open)return;
 const k=e.key.toLowerCase();keys.add(k);
 if(k==='h')for(const tag of ['aside','footer'])$(tag).hidden=!$(tag).hidden;
 const id={c:'mode',q:'quality',r:'reset'}[k];if(id)$('#'+id).click();
};
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear();
renderer.domElement.onpointermove=e=>{
 if(e.buttons!==1)return;
 camera.rotation.y-=e.movementX*.004;
 camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.004,-1.48,command?-.2:1);
};
onresize=resize;reset();resize();
let last=0,frames=0,elapsed=0;
renderer.setAnimationLoop(now=>{
 const dt=Math.min((now-last)/1000,.15);last=now;
 const distance=dt*(command?14:4);
 camera.translateX(distance*(keys.has('d')-keys.has('a')));
 const forward=distance*(keys.has('w')-keys.has('s'));
 camera.position.x-=Math.sin(camera.rotation.y)*forward;camera.position.z-=Math.cos(camera.rotation.y)*forward;
 camera.position.x=T.MathUtils.clamp(camera.position.x,command?-28:-1.9,command?28:1.9);
 camera.position.z=T.MathUtils.clamp(camera.position.z,-11,38);
 water.normalMap.offset.x=now*.000033;
 
 sky.position.copy(camera.position);sky.position.y+=48;renderer.render(scene,camera);
 frames++;elapsed+=dt;
 if(elapsed>=1){
  $('#stats').textContent=Math.round(frames/elapsed)+' FPS · '+renderer.domElement.width+'×'+renderer.domElement.height+' · '+renderer.info.render.calls+' draws';
  frames=elapsed=0;
 }
});
}


