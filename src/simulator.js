const panel=q('#room'),live=q('#feed canvas'),ctx=live.getContext('2d')
const signalLamp=cam.getObjectByName('ActiveLED'),litMat=signalLamp.material
let state,press=null,armedUntil=0,tick,started=false
const now=()=>performance.now()
function msg(id,str){const el=q(id);if(el.textContent!==str)el.textContent=str}
function stamp(t){return [Math.floor(t/60000),Math.floor(t/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')}
function record(str){
 const li=document.createElement('li'),time=document.createElement('time')
 time.textContent=stamp(now()-state.start);li.append(time,document.createTextNode(str))
 q('.log ol').prepend(li)
 if(q('.log ol').childElementCount>60)q('.log ol').lastChild.remove()
}
function enterRoom(){
 angle=tilt=0;scrollTo(0,distanceToRoom());sync();p=target;panel.setAttribute('tabindex','-1');panel.focus({preventScroll:true})
 if(!started)resetSim()
}
function scenePreview(){
 const w=live.width,h=live.height
 if(state.inside){
   const old=host.clientWidth/host.clientHeight
   eye.aspect=w/h;eye.fov=62;eye.updateProjectionMatrix();eye.position.set(.4,1.7,-17.4);eye.lookAt(.1,2,-28)
   renderer.render(bore,eye);ctx.drawImage(renderer.domElement,0,0,w,h)
   eye.aspect=old;draw()
 }else{
   const sky=ctx.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,'#466f90');sky.addColorStop(.7,'#e2d9bd');sky.addColorStop(1,'#6a6863');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
   ctx.fillStyle='#414949';for(let i=0;i<19;i++)ctx.fillRect(i*42,178+Math.sin(i*4)*23,41,170)
   ctx.fillStyle='#797672';ctx.fillRect(0,233,w,110)
   ctx.fillStyle='#292e32';ctx.beginPath();ctx.arc(370,233,150,Math.PI,2*Math.PI);ctx.fill()
   ctx.fillStyle='#101820';ctx.beginPath();ctx.arc(370,233,126,Math.PI,2*Math.PI);ctx.fill()
   ctx.fillStyle='#ffbc43';for(let i=0;i<7;i++){ctx.fillRect(240+i*12,164+i*9,7,4);ctx.fillRect(493-i*12,164+i*9,7,4)}
   ctx.fillStyle='#ededdf';ctx.font='bold 18px Arial';ctx.fillText('TUNNEL   B',321,103)
   for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(370+s*32,233);ctx.lineTo(370+s*159,340);ctx.strokeStyle='#e0b652';ctx.lineWidth=5;ctx.stroke()}
 }
}
function resetSim(){
 q('details').open=false;cancelHold();armedUntil=0;started=true
 state={start:now(),inside:false,lost:now(),mesh:false,privacy:false,beacon:true,relay:true,sos:false,ack:false,sent:false,next:0,bursts:0}
 q('ol').replaceChildren();record('Arjun is outside the tunnel. GPS is working.')
 scenePreview();refresh();schedule()
}
function environment(inside){
 if(!started)resetSim();if(inside===state.inside)return
 state.inside=inside;state.mesh=false;state.lost=now()
 record(inside?'Arjun entered the tunnel. GPS signal lost.':'Back outside. GPS is working again.')
 scenePreview();refresh()
}
function alarm(){
 if(!state||state.sos)return
 cancelHold();armedUntil=0
 state.sos=true;state.next=now();state.bursts=0
 record(state.privacy?'Camera restarts. No footage while power was off.':'SOS activated. Local recording locked.')
 refresh()
}
function refresh(){
 if(!started)return
 const s=state,t=now(),loss=t-s.lost
 if(s.inside&&!s.mesh&&loss>=15000){s.mesh=true;record('GPS is gone. The helmet now listens for wall markers.')}
 const online=!s.inside||s.relay
 if(s.sos&&!s.ack&&t>=s.next){
  s.bursts++;s.next=t+2000
  if(!s.sent&&online){s.sent=true;record('SOS received by control room.')}
  else if(s.bursts===1&&!online)record('No relay. SOS queued for retry every 2 s.')
 }
 const power=!s.privacy||s.sos
 if(signalLamp.material!==(power?litMat:rubber)){
   signalLamp.material=power?litMat:rubber;request()
 }
 for(const o of side.children)if(o.name==='PrivacySwitch'||o.name==='Grip'){
  o.userData.rest??=o.position.x;o.position.x=o.userData.rest+(s.privacy?10:0)
 }
 msg('#video',!power?'CAMERA OFF':s.inside?'HELMET CAMERA':'CAMERA ON')
 msg('#source',s.inside?'UNDERGROUND':'OPEN SKY')
 q('#off').hidden=power;q('#feed canvas').hidden=!power;q('#led').classList.toggle('lit',power)
 q('#privacy').setAttribute('aria-checked',String(s.privacy))
 msg('#privacy span',s.sos?'Camera on for SOS':s.privacy?'Camera off for privacy':'Turn camera off');msg('#reason',s.sos?'Emergency override · Camera on until reset.':s.privacy?'Camera off. Location tracking stays enabled.':s.inside?'Only Arjun sees this view. The radio sends short messages, not video.':'Arjun can switch off his camera without hiding his location.')
 q('#privacy').disabled=s.sos
 q('#inside').classList.toggle('on',s.inside);q('#outside').classList.toggle('on',!s.inside)
 for(const id of ['beacon','relay']){
  msg('#'+id,(id==='beacon'?'Wall marker':'Radio relay')+(s[id]?' on':' off'))
  q('#'+id).setAttribute('aria-pressed',String(s[id]));q('#'+id).disabled=!s.inside
 }
 msg('#network',!s.inside?'GPS ON':!s.relay?'NO RADIO':s.mesh?'RADIO ON':'GPS LOST')
 msg('#location',!s.inside?'Outside the tunnel':!s.relay?'Location offline':!s.mesh?'Last seen at entrance':s.beacon?'Zone B3 · Tunnel':'Location unknown')
 msg('#status',!s.inside?'GPS shows Arjun at the entrance.':!s.mesh?'GPS lost for '+Math.floor(loss/1000)+' s · Checking wall markers in '+Math.ceil((15000-loss)/1000)+' s':!s.relay?'The radio link is down. The supervisor cannot see updates.':!s.beacon?'No beacon detected. No current location fix.':'Arjun is near wall marker B3. The shaded area is his approximate location.')
 q('#bar div').style.transform='scaleX('+(s.inside?Math.min(1,loss/15000):1)+')'
 q('#marker').classList.toggle('zone',s.mesh)
 q('#marker').hidden=s.inside&&(!s.relay||(s.mesh&&!s.beacon))
 q('#incident').classList.toggle('active',s.sos&&!s.ack)
 msg('#alertText',!s.sent?'No alert received':s.ack?'Arjun’s alert confirmed':'Arjun needs help')
 q('#ack').hidden=!s.sent||s.ack||!online
 q('#assist').hidden=s.sos;q('#sos').disabled=s.sos
 msg('#sos span',s.ack?'SOS acknowledged':s.sos?(s.sent?'SOS active · Burst ':'SOS pending · Attempt ')+s.bursts:'Hold SOS · 1.5 s')
 guide(s,online);msg('#assist',armedUntil>t?'Confirm simulated SOS':'Send SOS with two taps')
}
function cancelHold(){
 if(press)cancelAnimationFrame(press.raf)
 press=null;q('#sos').style.setProperty('--held',0)
}
function begin(id){
 if(press||!started||state.sos)return
 press={id,at:now()}
 function update(){
 if(!press)return
 const elapsed=now()-press.at
 if(elapsed>=1500){alarm();return}
 q('#sos').style.setProperty('--held',elapsed/1500);press.raf=requestAnimationFrame(update)
 }update()
}
function release(id){if(press?.id===id){if(now()-press.at>=1500)alarm();else cancelHold()}}
const sos=q('#sos')
sos.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;sos.setPointerCapture(e.pointerId);begin(e.pointerId)}
sos.onpointerup=e=>release(e.pointerId)
sos.onpointercancel=sos.onlostpointercapture=sos.onblur=cancelHold
sos.oncontextmenu=e=>e.preventDefault()
sos.onkeydown=e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)begin(e.code)}}
sos.onkeyup=e=>release(e.code)
addEventListener('blur',cancelHold);document.addEventListener('visibilitychange',cancelHold)
q('#assist').onclick=()=>{if(now()<armedUntil)alarm();else{armedUntil=now()+5000;refresh()}}
q('#ack').onclick=()=>{if(!state.sent||state.ack||(state.inside&&!state.relay))return;state.ack=true;record('Operator acknowledged. Repeated alerts stopped.');refresh()}
q('#privacy').onclick=()=>{state.privacy=!state.privacy;record(state.privacy?'Privacy on. Camera power disconnected.':'Privacy off. Camera power restored.');refresh()}
q('#inside').onclick=()=>environment(true);q('#outside').onclick=()=>environment(false)
for(const id of ['beacon','relay'])q('#'+id).onclick=()=>{state[id]=!state[id];record((id==='beacon'?'B3 beacon':'LoRa relay')+(state[id]?' restored.':' unavailable.'));refresh()}
q('#run').onclick=enterRoom
q('#restart').onclick=resetSim
q('#back').onclick=()=>{go(0);q('#reset').focus({preventScroll:true})}
let visible=false
function schedule(){
 clearInterval(tick)
 if(!visible||document.hidden||document.body.classList.contains('stillMode')){cancelHold();armedUntil=0;return}
 if(!started){resetSim();return}
 refresh();tick=setInterval(refresh,250)
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(panel)
document.addEventListener('visibilitychange',schedule)

if(location.hash==='#room')requestAnimationFrame(enterRoom)
function guide(s,online){
 const route=q('#path')
 route.hidden=!s.inside
 route.classList.toggle('finding',!s.mesh||!s.beacon)
 route.classList.toggle('offline',!online)
 route.classList.toggle('urgent',s.sos&&!s.ack)
 msg('#path div:first-child em',!s.beacon?'Switched off':s.mesh?'Says “B3”':'Sends zone ID')
 msg('#path div:nth-child(3) em',s.sos&&!s.ack?'Sends SOS':!s.mesh?'Checks GPS':s.beacon?'Reads B3':'No zone')
 msg('#path div:nth-child(5) em',online?'Passes it on':'Link broken')
 msg('#path div:last-child em',s.sos&&!s.ack&&s.sent?'Gets SOS':!online?'No updates':!s.mesh?'Last GPS fix':s.beacon?'Sees B3':'No location')
 let [step,title,copy,label,action]=
 s.ack?['COMPLETE','The supervisor got the message.','Confirmation stops repeat alerts. It does not mean help has arrived. Reset to try another rescue.','Replay','restart']:
 s.sos&&s.sent&&online?['4 / 4   ·   SUPERVISOR','Arjun needs help.','You’re now the supervisor in the control room. Confirm you received the emergency message.','Confirm receipt','ack']:
 !online?['RADIO LINK DOWN','Messages can’t get through.',s.sos?'The helmet retries every two seconds. Restore the radio link to deliver the SOS.':'A relay passes messages from the helmet to the supervisor. Turn it back on to reconnect.','Restore radio','relay']:
 s.sos?['SENDING','Retrying the alert…','The radio link is back. The next attempt will send Arjun’s SOS.','','']:
 !s.inside?['1 / 4   ·   WORKER','Walk into the tunnel with Arjun.','Outside, GPS shows his location. Watch what the supervisor sees when the tunnel blocks GPS.','Enter tunnel','inside']:
 !s.beacon?['WALL MARKER OFF','Which part of the tunnel?','The wall marker broadcasts its zone name. Without it the helmet cannot identify Arjun’s zone.','Restore marker','beacon']:
 !s.privacy?['2 / 4   ·   WORKER','Give Arjun a camera break.','Switch off his camera. The supervisor can still get location updates without seeing video.','Turn camera off','privacy']:
 !s.mesh?['2 / 4   ·   FINDING ARJUN','The camera is off. Where is Arjun?','The helmet waits 15 seconds in case GPS returns. Then it reads the nearest wall marker.','Wait '+Math.max(1,Math.ceil((15000-now()+s.lost)/1000))+' s','']:
 ['3 / 4   ·   WORKER','Arjun is near B3. Now he needs help.','Hold the red SOS button for 1.5 seconds. The camera will turn back on and the radio will carry his alert.','Show SOS','sos']
 msg('#step',step);msg('#prompt',title);msg('#hint',copy);msg('#next',label)
 q('#next').disabled=!action;q('#next').dataset.action=action
 q('#sos').classList.toggle('ready',action==='sos')
}
q('#next').onclick=()=>{
 const id=q('#next').dataset.action
 if(id==='sos'){sos.focus({preventScroll:true});sos.scrollIntoView({block:'center'});return}
 if(id)q('#'+id).click()
}

