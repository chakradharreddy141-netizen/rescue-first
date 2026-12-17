const $=id=>document.getElementById(id)
let mode='normal',sent,delivered,confirmed,reply,attempts,timer,restored
const text=(id,value)=>$(id).textContent=value
function reset(next){
 clearInterval(timer)
 mode=next
 sent=delivered=confirmed=reply=restored=false
 attempts=0
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 render()
}
function transmit(){
 attempts++
 if(mode!=='radio'||restored){delivered=true;clearInterval(timer)}
 render()
}
function render(){
 const radio=mode!=='radio'||restored,back=radio&&(mode!=='reply'||restored),marker=mode!=='marker'
 $('out').setAttribute('class',!radio?'down':sent?'running':'')
 $('in').setAttribute('class',!back?'down':reply?'running':'')
 $('b3').setAttribute('color',marker?'#ffbf45':'#656e7a')
 text('signal',!radio?'×  RADIO BLOCKED':!back?'×  RETURN PATH DOWN':reply?'HUMAN REPLY  ←':sent?'SOS DELIVERED  →':marker?'B3  ·  ZONE REPORT  →':'ZONE UNKNOWN')
 text('worker',reply?'Supervisor confirmed':!sent?'Ready to send':!delivered||!back?'No reply yet':'Delivered to desk')
 text('why',!sent?marker?'The wearable can hear marker B3.':'No reliable zone. SOS is still available.':reply?'Arjun knows a person saw the alert.':!delivered?'Attempt '+attempts+' · Retrying every 2 seconds in this simulation.':!back?'Arjun cannot tell whether the desk got his message.':'Waiting for a person to confirm.')
 text('desk',confirmed?'Receipt confirmed':delivered?'SOS · Arjun':'No alert received')
 text('info',!radio?'No fresh updates. The supervisor cannot see Arjun’s attempts.':(marker?'Latest report near B3.':'Location unknown.')+(delivered?' One incident in the log.':' Monitoring the route.'))
 $('ack').disabled=!delivered||confirmed
 $('send').disabled=sent
 text('send',sent?'SOS triggered':'Simulate SOS')
 $('fix').hidden=back
 text('fix',mode==='radio'?'Restore radio':'Restore reply')
 text('tip',!sent?mode==='marker'?'Try sending an alert without a zone. The desk should still receive it.':!radio?'Send SOS while the radio is blocked. Compare both screens.':!back?'Send SOS, then confirm at the desk. Can Arjun tell?':'Start as Arjun. Send SOS, then switch roles and confirm at the desk.':reply?'A person confirmed receipt. This does not mean a rescue team has arrived. Try a different scenario.':confirmed?'The desk recorded confirmation, but Arjun has no proof. Restore the reply path.':!delivered?radio?'Waiting for the next retry.':'Only Arjun sees his pending SOS. Restore the radio to retry the same incident.':'The supervisor can now confirm receipt. A delivered message alone is not a human response.')
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>reset(b.dataset.mode))
$('reset').onclick=()=>reset('normal')
$('send').onclick=()=>{sent=true;transmit();if(!delivered)timer=setInterval(transmit,2000)}
$('ack').onclick=()=>{confirmed=true;reply=mode!=='reply'||restored;render()}
$('fix').onclick=()=>{restored=true;if(confirmed)reply=true;render()}
reset('normal')
const money=n=>'₹'+n.toLocaleString('en-IN')
function calculate(){
 const [w,m,g]=['w','m','g'].map(id=>{text('n'+id,$(id).value);return Number($(id).value)})
 const kits=1739*(w+g),markers=m*249,extras=w*350+(w+g)*350+g*1200+2200,rental=$('access').checked?52000:0
 const total=kits+markers+extras+rental
 for(const [id,val] of Object.entries({kits,markers,extras,rental,total}))text(id,money(val))
 text('capacity',money(Math.abs(65000-total))+(total<=65000?' left in the proposed equipment allowance.':' above the proposed equipment allowance. Reduce scope.'))
}
document.querySelectorAll('input').forEach(el=>el.oninput=calculate)
$('defaults').onclick=()=>{$('w').value=1;$('m').value=3;$('g').value=1;$('access').checked=false;calculate()}
calculate()
