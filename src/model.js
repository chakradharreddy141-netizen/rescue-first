import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'

const root=new T.Group(), pi=Math.PI,V=T.Vector3
root.name='RescueFirst';root.scale.setScalar(.001)
function put(parent,obj,name,x=0,y=0,z=0,ry=0){obj.name=name;obj.position.set(x,y,z);obj.rotation.y=ry;parent.add(obj);return obj}
const group=(p,...a)=>put(p,new T.Group(),...a)
function mat(color,roughness=.45,metalness=.05,emissive=0){return new T.MeshStandardMaterial({color,roughness,metalness,emissive,side:T.DoubleSide})}
const yellow=mat(0xffad00,.29,0),rubber=mat(0x10141a,.72),ink=mat(0x20242a),steel=mat(0xb4bcc1,.31,.8),dark=mat(0x43484d,.37,.4),amber=mat(0xff9700),red=mat(0xf52110),white=mat(0xf3f6ff,.25,.25,0x383d42),green=mat(0x22ff91,.2,0,0x00dd55),glass=mat(0x153362,.12,.48)
function box(p,n,m,x,y,z,w,h,d,r=1){return put(p,new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),m),n,x,y,z)}
function disk(p,n,m,x,y,z,r,d){let o=put(p,new T.Mesh(new T.CylinderGeometry(r,r,d,40),m),n,x,y,z);o.rotation.x=pi/2;return o}
function tube(p,n,m,pts,r){return put(p,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),64,r,10,false),m),n)}
const shell=group(root,'Shell')
function surface(n,m,rows,fn){
 let a=[],idx=[],g=new T.BufferGeometry()
 for(let j=0;j<=rows;j++)for(let i=0;i<256;i++){
 let k=a.length/3,l=i===255?k-255:k+1
 a.push(...fn(i*pi/128,j))
 if(j<rows)idx.push(k,l,k+256,l,l+256,k+256)}
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();put(shell,new T.Mesh(g,m),n)
}

// Superelliptic injection-moulded shell with integral longitudinal reinforcement
function point(a,t,offset=0){
 const c=Math.cos(t)**.86, x=102*c*Math.sin(a),z=128*c*Math.cos(a)
 const y=131*Math.sin(t),u=Math.abs(x),ramp=Math.min(1,y/88)
 let rib=(7/(1+(u/18)**10)+4.5/(1+((u-43)/6.4)**6))*ramp*ramp
 let foot=1.9*Math.exp(-(((y-13)/2.5)**2))-.65*Math.exp(-(((y-17)/1.5)**2))
 let d=offset+foot+rib*.45
 return [x+d*Math.sin(a)*c,y+rib*Math.sin(t),z-5+d*Math.cos(a)*c]
}
surface('Crown',yellow,96,(a,i)=>point(a,i*pi/192))
const crown=shell.children[0],g=crown.geometry,colors=[]
for(let i=0;i<g.attributes.position.count;i++){
 const y=g.attributes.position.getY(i),x=Math.abs(g.attributes.position.getX(i))
 let k=.96-.55*Math.exp(-(((y-7)/5)**2))-.17*Math.exp(-(((y-17)/1.6)**2))-.11*Math.exp(-(((x-51)/4)**2))*y/131
 colors.push(k,k,k)
}
g.setAttribute('color',new T.Float32BufferAttribute(colors,3));crown.material=yellow.clone();crown.material.vertexColors=true
const brim=[[.79,0],[.95,-2],[.99,-2],[1,-1],[1,1],[.99,2],[.95,3],[.90,5],[.855,9],[.81,10]]
surface('RolledBrim',yellow,brim.length-1,(a,j)=>{
 let [s,h]=brim[j],f=Math.max(0,Math.cos(a))**5
 return [114*s*Math.sin(a),h-6*f*(s-.8)*5,(142+29*f*Math.max(0,(s-.81)/.19))*s*Math.cos(a)]})
for(let s of [-1,1]){

 const rail=group(shell,'Rail',s*102,19,-2,s*pi/2)
 box(rail,'Mount',yellow,0,0,-2,43,27,13,3)
 box(rail,'Lip',yellow,0,3,4,36,10,3,1.4)
 box(rail,'Slot',rubber,0,3,5.5,30,5,.4,.2)
 for(let j of [-1,1])box(rail,'Moulding',yellow,j*18,-4,4,2,15,3)
}
// Conformal graphics and reflective strips follow the compound curve
function graphic(parent,n,w,h,paint,fn){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 const ctx=cv.getContext('2d');paint(ctx)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const geo=new T.PlaneGeometry(1,1,48,12),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setXYZ(i,...fn(pos.getX(i),pos.getY(i)))
 geo.computeVertexNormals()
 put(parent,new T.Mesh(geo,new T.MeshStandardMaterial({map,transparent:true,roughness:.45,side:T.DoubleSide,depthWrite:false})),n)
}
for(let s of [1,-1]){
 graphic(shell,'Reflector',1024,128,c=>{
 c.fillStyle='#dadbd4';for(let [x,w] of [[0,265],[747,277]]){c.beginPath();c.roundRect(x,39,w,45,10);c.fill()}
 c.fillStyle='#171a1b';c.font='900 56px Arial';c.textAlign='center';c.fillText('RESCUE FIRST',511,82)
 },(u,v)=>point(s*pi/2+u*1.92,.418+v*.17,.36))
}
graphic(shell,'Mark',512,512,c=>{
 c.fillStyle='#1b1c1d';c.beginPath();c.roundRect(36,36,440,440,115);c.fill()
 c.fillStyle='#ffbd24';c.fillRect(201,112,110,288);c.fillRect(112,201,288,110)
},(u,v)=>point(u*.23,.39+.225*v,.4))
// Internal suspension
surface('Headband',rubber,4,(a,i)=>[91*Math.sin(a),-10+i*7,108*Math.cos(a)-4])
for(let i=0;i<6;i++){
 let a=i*pi/3
 const o=group(shell,'Suspension',0,0,-4,a)
 box(o,'Anchor',ink,0,6,91,18,21,11,2)
 box(o,'Webbing',rubber,0,47,49,16,119,3).rotation.x=-.85
}
disk(shell,'Pad',ink,0,88,-4,29,5).rotation.x=0
const cam=group(root,'CameraBar',0,2,176),side=group(root,'LeftStrip',118,-6,0,pi/2),rear=group(root,'RearCore',0,12,-146,pi)
box(cam,'Housing',ink,0,0,0,78,16,18,3)
for(let s of [-1,1]){
 let x=s*29
 box(cam,'Bumper',rubber,s*35,0,0,8,16.5,18.4,2)
 box(cam,'Clamp',rubber,x,-9,-11,9,4,21)
 box(cam,'ClampJaw',steel,x,-6,-17,9,3,10)
 disk(cam,'Thumbscrew',dark,x,-13,-16,4,5).rotation.x=0
 disk(cam,'LampBezel',steel,x*.78,0,9,4,1)
 disk(cam,'WorkLED',white,x*.78,0,9.7,3,1)
}
for(let [i,m,r] of [[0,rubber,8],[1,steel,7],[2,rubber,6.4],[3,glass,5],[4,mat(0x06112c,.1),3]])disk(cam,'Lens_'+i,m,0,0,10+i, r,2)

function screw(p,x,y,z){
 disk(p,'Recess',rubber,x,y,z,1.6,.32)
 disk(p,'Bolt',steel,x,y,z+.16,1.22,.32)
 const o=put(p,new T.Mesh(new T.CylinderGeometry(.66,.66,.22,6),rubber),'Hex',x,y,z+.28);o.rotation.x=pi/2
}
for(let s of [-1,1]){
 for(let y of [-4.5,4.5])screw(cam,35*s,y,9.28)
 for(let y of [-6,6])screw(side,30*s,y,5)
 for(let j=0;j<4;j++)box(cam,'GasketRib',dark,s*(32.8+j*1.55),8.29,0,.68,.6,12,.27)
 for(let j=-1;j<=1;j++)box(cam,'Optic',steel,s*22.62+j*1.5,0,10.25,.19,4.9,.12,.05)
 for(let j=0;j<18;j++){
 let a=j*pi/9
 disk(cam,'Knurl',ink,s*29+4*Math.cos(a),-13,-16+4*Math.sin(a),.36,4).rotation.x=0
 }
}
for(let j=0;j<4;j++)put(cam,new T.Mesh(new T.TorusGeometry(4.95+j*.49,.13,6,64),j===3?steel:dark),'LensRim',0,0,13.86)
put(cam,new T.Mesh(new T.SphereGeometry(3,40,20),glass),'OpticalGlass',0,0,14.9).scale.z=.4
disk(cam,'ActiveLED',green,13,1,9.4,1.8,1)
box(side,'Channel',rubber,0,0,-6,70,20,8,3)
box(side,'Panel',ink,0,0,0,68,20,10,3)
box(side,'Track',rubber,-15,0,5,25,11,2,1)
box(side,'PrivacySwitch',amber,-20,0,7,12,9,4)
for(let i=-1;i<=1;i++)box(side,'Grip',amber,-20+3*i,0,9,.9,7,1)
disk(side,'Guard',rubber,16,0,6,9,5)
disk(side,'SOS',red,16,0,8,6.7,3)
for(let a of [0,pi/2])box(side,'Cross',white,16,0,9.55,7,1.7,.3).rotation.z=a
function curve(o){let pos=o.geometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)-(pos.getX(i)+o.position.x)**2/265);o.geometry.computeVertexNormals()}
for(let [n,m,z,w,h,d] of [['Body',ink,0,120,32,20],['Gasket',rubber,4,120.6,32.5,2],['BatteryCover',dark,10,82,25,3]])curve(box(rear,n,m,0,0,z,w,h,d,4))
for(let s of [-1,1]){
 curve(box(rear,'Hook',rubber,s*46,-16,-6,13,8,22))
 for(let y of [-9,9])disk(rear,'Fastener',steel,51*s,y,.8,2,2)
}
for(let i=-5;i<=5;i++)curve(box(rear,'Rib',ink,i*5,0,12,2,17,2))
disk(rear,'LinkLED',green,34,0,8,2,1)

for(let s of [-1,1])for(let y of [-9,9])screw(rear,51*s,y,1.82)
for(let j=0;j<4;j++)curve(box(rear,'Vent',rubber,-33,-6+j*4,11.6,10,1.8,.9,.4))
graphic(side,'PrivacyLabel',512,96,c=>{c.fillStyle='#d7d9dd';c.font='bold 72px Arial';c.fillText('PRIVACY',50,75)},(u,v)=>[-15+u*14,7.3+v*2.7,5.08])
graphic(cam,'LensLabel',512,96,c=>{c.fillStyle='#ebebeb';c.font='bold 67px Arial';c.fillText('2 MP',120,70)},(u,v)=>[-13+u*12,v*2.4,9.06])
for(let i=0;i<24;i++){let a=i*pi/12;disk(side,'Bezel',dark,16+8.35*Math.sin(a),8.35*Math.cos(a),8.46,.21,.24)}
const wire=group(root,'Cable'),pts=[]
for(let i=0;i<=60;i++){let a=.25+i*2.51/60;pts.push(new V(111*Math.sin(a),-5-6*Math.max(0,Math.cos(a))**5,(141+29*Math.max(0,Math.cos(a))**5)*Math.cos(a)))}
tube(wire,'Harness',rubber,pts,2.1)
const clips=[12,22,44].map((k,i)=>{
 let v=pts[k],o=group(root,'Clip0'+(i+1),v.x,v.y,v.z,.25+k*2.51/60)
 box(o,'Base',rubber,0,-2,0,10,3,14);box(o,'Spine',ink,0,4,6,10,14,3);box(o,'Jaw',ink,0,10,0,10,3,14);return o})
const parts=[rear,cam,side,wire,...clips]
const homes=parts.map(o=>o.position.clone()),delta=[[0,22,-92],[0,10,92],[104,30,0],[0,-96,0],[46,-61,36],[72,-46,16],[46,-61,-36]]
function ease(p,a,b){let t=T.MathUtils.clamp((p-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)}
function pose(p,i){let a=[.42,.56,.70,.81,.85,.88,.91][i]
return homes[i].clone().addScaledVector(new V(...delta[i]),ease(p,.10+(6-i)*.019,.20+(6-i)*.019)-ease(p,a,a+(i<3?.13:.055)))}
window.exportKit=async()=>{
 parts.forEach((o,i)=>o.position.copy(homes[i]))
 const times=Array.from({length:201},(_,i)=>i/20)
 const clip=new T.AnimationClip('Explode_and_assemble',10,parts.map((o,i)=>new T.VectorKeyframeTrack(o.name+'.position',times,times.flatMap(t=>pose(t/10,i).toArray()))))
 let bytes=new Uint8Array(await new GLTFExporter().parseAsync(root,{binary:true,animations:[clip]}))
 let str='';for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(str)
}
