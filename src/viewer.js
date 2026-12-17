const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,.01,6)
const q=s=>document.querySelector(s),host=q('figure')
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
host.append(renderer.domElement)
renderer.domElement.addEventListener('webglcontextlost',showStill)

renderer.toneMapping=T.NeutralToneMapping
renderer.toneMappingExposure=1.02
// HDR studio panels with feathered edges
const pixels=new Float32Array(512*256*4)
for(let y=0;y<256;y++)for(let x=0;x<512;x++){
 let u=x/512,v=y/256,k=4*(y*512+x)
 function panel(a,b,w,h){return 1/(1+((u-a)/w)**12+((v-b)/h)**12)}
 let key=6*panel(.57,.77,.12,.055),fill=2*panel(.3,.546,.024,.21),rim=13*panel(.12,.66,.023,.18)+8*panel(.85,.64,.016,.18)
 let base=.095+.38*v**3+.28*panel(.5,.25,.5,.095)
 pixels.set([base+key+fill+.83*rim,base+key+fill+rim,base*1.12+key+fill*1.24+rim*1.21,1],k)
}
const env=new T.DataTexture(pixels,512,256,T.RGBAFormat,T.FloatType)
env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
const pm=new T.PMREMGenerator(renderer)
scene.environment=pm.fromEquirectangular(env).texture;pm.dispose();env.dispose()
scene.environmentIntensity=.54
const sun=new T.DirectionalLight(0xfff6e2,1.55);sun.position.set(.38,.68,.39);scene.add(root,sun)
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;let prevPose=-1;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-.29,right:.29,top:.29,bottom:-.29,near:.1,far:1.7})
sun.shadow.normalBias=.00056;sun.shadow.bias=-.00022;sun.shadow.radius=3
root.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
const back=new T.DirectionalLight(0xdceaff,1.45);back.position.set(-1,.6,-1);scene.add(back)
const shots=[
[0,'01   /   VISION · 3D CONCEPT','Rescue First.','Six workers enter a tunnel. GPS stops at the entrance. Where should the search start?'],
[.13,'02   /   EXPLODED VIEW','Under the rim.','The camera, controls and power core lift away. Fit still needs testing on each helmet model.'],
[.405,'03   /   REAR MODULE','Power & position.','A battery powers the radio. It sends short alerts to a nearby receiver, but a tunnel bend can block them.'],
[.569,'04   /   CAMERA BAR','In clear view.','This future helmet concept includes a camera. Our first planned device, Core, sends an alert without recording video.'],
[.708,'05   /   LEFT CONTROLS','Within reach.','An amber privacy switch and a guarded red SOS button are shaped to feel different through gloves.'],
[.825,'06   /   HARNESS','Along the rim.','Three clips route the cable between modules without drilling into the shell.'],
[.96,'07   /   ASSEMBLED','One kit.','Scroll through the lens to see how six workers check in when GPS disappears.']]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let p=0,target=0,angle=0,tilt=0,start,last=0,frame=0,active=-1
// time, yaw, pitch, frame width in mm, target x/y/z
const keys=[[0,.83,.19,365,0,59,13],[.13,1.13,.29,392,0,53,12],[.31,1.33,.51,615,20,18,14],[.39,1.68,.46,615,30,15,14],
[.49,2.79,.24,235,0,15,-182],[.526,2.97,.18,199,0,12,-151],[.57,1.64,.4,589,20,27,28],
[.636,.31,.16,152,0,3,215],[.668,.09,.11,141,0,2,180],[.71,.95,.26,468,36,24,42],
[.767,1.73,.11,149,157,6,0],[.795,1.51,.05,136,123,-3,0],[.865,1.06,-.31,474,15,10,16],[.934,1.44,-.14,375,0,35,12],[1,.71,.3,368,0,58,13]]
function shotAt(t){
 let i=0;while(i<keys.length-2&&keys[i+1][0]<t)i++
 let a=keys[i],b=keys[i+1],f=ease(t,a[0],b[0])
 return a.map((v,j)=>v+(b[j]-v)*f)
}
const END=1.56
const iris=document.createElement('canvas');iris.width=0
iris.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none'
host.append(iris)
function distanceToRoom(){return q('#room').offsetTop}
function draw(){
 if(document.body.classList.contains('stillMode'))return
 document.body.classList.add('loaded')
 q('article').inert=p>=.13

 const zoom=reduced.matches?0:ease(p,1.005,1.09)
 const tunnel=p>=1.175
 iris.style.display='none'
 q('main').classList.toggle('underground',tunnel)

 host.style.maskImage=p>1.028?'none':''
 q('main').style.backgroundColor=p>1.06?'#090a0c':''
 q('main').style.backgroundImage=p>1.06?'none':''
 q('#passage').style.opacity=ease(p,1.21,1.26)*(1-ease(p,1.459,1.51))
 q('#passage').inert=p<1.215||p>1.506
 q('header').style.opacity=1-ease(p,1.42,1.49)
 q('header').inert=p>1.48
 q('progress').value=p/END
 q('footer').style.opacity=1-ease(p,1,1.07)
 q('footer').inert=p>1.07
 if(tunnel){
   q('article').style.opacity=0
   renderBore((p-1.175)/(END-1.175))
   host.dataset.progress=p
   return
 }

 let w=host.clientWidth,h=host.clientHeight,mobile=w<760&&h>540
 let [,a,b,width,x,y,z]=shotAt(reduced.matches?.31:p)
 if(reduced.matches){a=1.1;b=.28}
 if(zoom){
  a*=1-zoom;b*=1-zoom;x*=1-zoom;y+=(2-y)*zoom;z+=(192-z)*zoom
  width=width*Math.pow(.32,zoom)*Math.pow(.026,ease(p,1.076,1.181))
 }
 camera.near=.0006

 a+=angle;b=Math.max(-1.35,Math.min(1.35,b+tilt))
 const focus=new V(x,y,z).multiplyScalar(.001)
 const span=Math.max(width/(mobile?.92:.58),width*h**-1*w*(mobile?1.54:.84))
 const distance=span*h/w*.0005/Math.tan(pi/15)
 camera.aspect=w/h;camera.setViewOffset(w,h,mobile?0:-w*.165*(1-zoom),mobile?h*.125*(1-zoom):0,w,h)
 camera.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(distance).add(focus)
 camera.lookAt(focus)
 if(p!==prevPose){parts.forEach((o,i)=>o.position.copy(pose(p,i)));renderer.shadowMap.needsUpdate=true;prevPose=p}
 let i=shots.findLastIndex(s=>s[0]<=p)
 if(i!==active){
 active=i;['small','h1','p'].forEach((k,j)=>q(k).textContent=shots[i][j+1])
 q('article').classList.toggle('hero',i===0)
 document.querySelectorAll('nav button').forEach((el,j)=>el.classList.toggle('active',i===j))
 }
 const f=reduced.matches?1:.24+.76*Math.min(i?ease(p,shots[i][0],shots[i][0]+.019):1,i===6?1:1-ease(p,shots[i+1][0]-.019,shots[i+1][0]))
 q('article').style.opacity=(.8+.2*f)*(1-ease(p,1,1.055));q('article').style.transform='translateY('+(1-f)*13+'px)'
 if(p>=1.101&&!reduced.matches){
    if(iris.width!==renderer.domElement.width||iris.height!==renderer.domElement.height){
      iris.width=renderer.domElement.width;iris.height=renderer.domElement.height
      renderBore(0)
      iris.getContext('2d').drawImage(renderer.domElement,0,0)
    }
    const radius=2.78*w/span
    const open=ease(p,1.143,1.175)
    iris.style.clipPath='circle('+(radius+open*Math.hypot(w,h)*.5)+'px at 50% 50%)'
    iris.style.display='block'
    iris.style.opacity=ease(p,1.101,1.131)
 }
 renderer.render(scene,camera);host.dataset.progress=p
}
function animate(t){
 let dt=Math.max(0,Math.min(.14,(t-last)/1000));last=t;frame=0
 p+=reduced.matches?target-p:T.MathUtils.clamp((target-p)*(1-Math.exp(-dt*10)),-.49*dt,.49*dt)
 if(Math.abs(p-target)<.00005)p=target
 draw();if(p!==target)frame=requestAnimationFrame(animate)
}
function request(){if(!frame){last=performance.now();frame=requestAnimationFrame(animate)}}
function sync(){const next=T.MathUtils.clamp(scrollY*END/distanceToRoom(),0,END);if(next!==target||p!==target){target=next;request()}}
function resize(){renderer.setPixelRatio(Math.min(host.clientWidth<760?1.45:1.8,devicePixelRatio,Math.sqrt(3000000/(innerWidth*innerHeight))));renderer.setSize(host.clientWidth,host.clientHeight);sync();request()}
host.onpointerdown=e=>{if(p>1)return;start=[e.clientX,e.clientY,angle,tilt];host.setPointerCapture(e.pointerId)}
host.onlostpointercapture=()=>start=null
host.onpointermove=e=>{if(start){angle=start[2]-(e.clientX-start[0])*.007;tilt=T.MathUtils.clamp(start[3]+(e.clientY-start[1])*.005,-1,1);request()}}
function go(v){angle=tilt=0;scrollTo(0,v*distanceToRoom()/END);sync()}
const stops=[0,.351,.51,.653,.787,.9,1]
shots.forEach((s,i)=>{let el=document.createElement('button');el.title=s[2];el.setAttribute('aria-label',s[2]);el.onclick=()=>go(stops[i]);q('nav').append(el)})
q('#inspect').onclick=()=>go(.351);q('#reset').onclick=()=>go(0);q('#finish').onclick=enterRoom
addEventListener('keydown',e=>{if(target<1.16&&['ArrowRight','ArrowLeft'].includes(e.key))go(stops[T.MathUtils.clamp(active+(e.key==='ArrowRight'?1:-1),0,6)])})
window.addEventListener('scroll',()=>{if(!start){angle=0;tilt=0}},{passive:true});addEventListener('resize',resize);addEventListener('scroll',sync,{passive:true});resize()
