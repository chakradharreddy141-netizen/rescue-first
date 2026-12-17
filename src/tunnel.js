// Tunnel coordinates are in metres. Bake the fixed strip lights into the concrete.
const bore=new T.Scene(),eye=new T.PerspectiveCamera(67,1,.05,110)
bore.background=new T.Color(0x1a303b)
bore.fog=new T.FogExp2(0x1a303b,.041)
let seed=143
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const concrete=texture(512,512,(ctx,w,h)=>{
 const img=ctx.createImageData(w,h)
 for(let i=0;i<img.data.length;i+=4){const k=142+rnd()*106;img.data.set([k,k,k,255],i)}
 ctx.putImageData(img,0,0)
 for(let i=0;i<6500;i++){
 ctx.fillStyle='rgba(0,0,0,'+rnd()*.19+')';ctx.fillRect(rnd()*w,rnd()*h,rnd()*6,1+rnd()*24)}
 for(let i=0;i<5;i++){ctx.fillStyle='#080f1370';ctx.fillRect(i*w/4,0,1,h)}
 ctx.fillStyle='#0a1114af';ctx.fillRect(0,0,w,3)
})
concrete.wrapS=concrete.wrapT=T.RepeatWrapping;concrete.anisotropy=4
function basic(color,opt={}){return new T.MeshBasicMaterial({color,toneMapped:false,...opt})}
const iron=basic(0x131b20),edge=basic(0x435360),brass=basic(0xb4722c),lamp=basic(0xfff0cf),blue=basic(0xb5edff),black=basic(0x060b0e)
const cube=new T.BoxGeometry()
function block(m,x,y,z,w,h,d){let o=put(bore,new T.Mesh(cube,m),'',x,y,z);o.scale.set(w,h,d);return o}
function wall(floor){
 let g=new T.PlaneGeometry(1,1,84,420),a=g.attributes.position,uv=g.attributes.uv,col=[]
 for(let i=0;i<a.count;i++){
 const u=a.getX(i)+.5,v=a.getY(i)+.5,z=4-105*v,t=(u-.5)*4.27
 let x=floor?(u-.5)*6.35:3.7*Math.sin(t),y=floor?0:1.96+3.7*Math.cos(t)
 a.setXYZ(i,x,y,z);uv.setXY(i,u*(floor?2:5),v*21)
 let l=Math.cos((z+1)*pi/4),wash=.08+(.5+.5*l)**4
 let warm=wash*Math.exp(-((y-3.35)**2)/2)*Math.max(0,x/3.5)
 let cool=wash*Math.exp(-((y-3.35)**2)/2)*Math.max(0,-x/3.5)
 if(floor){warm=.34*wash*Math.exp(-((x-2.4)**2));cool=.34*wash*Math.exp(-((x+2.4)**2))}
 let k=(floor?.064:.077)*(.56+.44*wash)
 col.push(k*.7+warm*.82+cool*.2,k+warm*.41+cool*.48,k*1.33+warm*.13+cool*.63)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 bore.add(new T.Mesh(g,basic(0xffffff,{map:concrete,vertexColors:true,side:T.DoubleSide})))
}
wall(false);wall(true)
const glowMap=texture(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 for(let [i,a] of [[0,.95],[.09,.52],[.27,.19],[.65,.045],[1,0]])g.addColorStop(i,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function halo(x,y,z,c,s){
 const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:c,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity:.72}))
 glow.scale.set(s,s,1);glow.position.set(x,y,z);bore.add(glow)
}
const arch=new T.TorusGeometry(3.58,.082,6,56,4.27)
for(let z=3;z>-89;z-=4){
 const o=put(bore,new T.Mesh(arch,iron),'Arch',0,1.96,z);o.rotation.z=pi/2-2.135
 for(let s of [-1,1]){
 block(iron,3.22*s,1.39,z,.15,2.78,.21)
 block(brass,3.22*s,1.32,z+.112,.15,.44,.02)
 block(edge,3.18*s,2.82,z,.45,.08,.19)
 block(brass,s*1.87,.008,z,.065,.011,3.75)
 if((z+1)%8===0){
 block(black,s*3.14,3.37,z,.23,.24,2.65)
 block(s>0?lamp:blue,s*3.01,3.33,z,.06,.15,2.42)
 for(let j of [-.8,0,.8])halo(2.92*s,3.3,z+j,s>0?0xff9b42:0x6fcbff,3.4)
 }
 }
 block(iron,0,.03,z,2.52,.085,.29)
}
const pipe=new T.CylinderGeometry(.063,.063,96,18,100)
const tint=[],coords=pipe.attributes.position
for(let j=0;j<coords.count;j++){
 const factor=(.22+.78*Math.max(0,coords.getZ(j)/.063))*(.56+.44*Math.cos((coords.getY(j)+3)*pi/4)**2)
 tint.push(factor,factor,factor)
}
pipe.setAttribute('color',new T.Float32BufferAttribute(tint,3))
const copper=basic(0xe49439,{vertexColors:true}),alloy=basic(0x63839b,{vertexColors:true})
for(let s of [-1,1]){
 for(let i=0;i<4;i++){
 const conduit=put(bore,new T.Mesh(pipe,i===1?copper:alloy),'Conduit',s*3.10,1.58+i*.19,-44)
 conduit.rotation.x=pi/2
 }
 block(iron,s*.89,.12,-44,.15,.16,96);block(edge,s*.89,.21,-44,.11,.025,96)
 block(iron,s*2.96,.2,-44,.49,.4,96);block(edge,s*2.96,.41,-44,.5,.026,96)
 block(iron,s*.72,5.26,-44,.12,.15,96)
}
for(let i=0;i<7;i++){
 let z=-6-i*8
 const sign=texture(512,384,c=>{
 c.fillStyle='#151d22';c.fillRect(0,0,512,384)
 c.fillStyle='#ffb436';c.fillRect(0,0,512,68)
 c.fillStyle='black';c.font='bold 42px Arial';c.fillText('SECTOR     /     0'+(i+1),24,51)
 c.fillStyle='white';c.font='bold 230px Arial';c.fillText('B'+(i+1),104,305)
 })
 block(iron,2.89,2.54,z,.7,.07,.09)
 block(basic(0xffffff,{map:sign}),2.64,2.09,z,.99,.75,.08)
 block(blue,2.64,1.64,z,.29,.036,.09);halo(2.64,1.64,z+.07,0x2ecaff,.74)
}
const dust=new T.BufferGeometry(),motes=[]
for(let i=0;i<950;i++)motes.push(rnd()*6-3,rnd()*5,-rnd()*60)
dust.setAttribute('position',new T.Float32BufferAttribute(motes,3))
bore.add(new T.Points(dust,new T.PointsMaterial({size:.009,transparent:true,opacity:.48,color:0xffddba})))
function renderBore(t){
 eye.aspect=host.clientWidth/host.clientHeight;eye.fov=eye.aspect<1?85:65;eye.updateProjectionMatrix()
 const d=reduced.matches?19:19*(t*.67+.33*ease(t,0,1))
 eye.position.set(.36*Math.sin(t*pi),1.63+.1*Math.cos(t*2*pi),-d)
 eye.lookAt(.15,2.26,-d-13)
 renderer.render(bore,eye)
}
