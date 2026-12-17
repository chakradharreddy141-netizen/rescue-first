const $=id=>document.getElementById(id)
const names=['Arjun','Meera','Ravi','Sana','Kiran','Dev']
const areas=['B3','B2','B1','Entrance','B2','Meeting point']
const xy=[[72,80],[72,26],[51,52],[34,64],[87,26],[12,64]]
const stories=[
 ['Call for help',[
 ['Arjun needs help in B3.','Start on Arjun’s side. Press the button he carries to send his name and the section of tunnel he’s in.','Send Arjun’s SOS',0],
 ['A call for help reaches your desk.','You can see Arjun’s name and B3. Confirm that you’ve seen his message so he knows a person received it.','Confirm receipt',0],
 ['Arjun knows you heard him.','The message got through. Arjun still needs help. The app keeps his alert open until someone checks on him.','Simulate a team check-in',0],
 ['A teammate has reached Arjun.','The team has reported contact in B3. That’s different from a button press or a message reaching a screen.',null,0]]],
 ['Location missing',[
 ['Meera’s wall marker stops working.','Meera’s wearable can still send messages, but it can’t tell which section she’s in. See what happens when she asks for help.','Send Meera’s SOS',1],
 ['You got her call, but where is she?','B2 was Meera’s last report. She could have moved. The dashed marker shows why we don’t treat it as her current position.','Restore the wall marker',1],
 ['A fresh reading places Meera near B2.','The location has updated. Confirm her alert separately so she knows someone saw it.','Confirm receipt',1],
 ['The missing location never blocked the SOS.','You received the request before you knew the zone. Meera’s alert stays open until there’s a separate check-in.',null,1]]],
 ['No signal',[
 ['Ravi’s radio loses contact.','His last update came from B1. Try calling for help from his side of the broken connection.','Send Ravi’s SOS',2],
 ['Ravi sees “waiting”. Your inbox is empty.','His wearable keeps trying. The supervisor can see that updates stopped, but has no way to know Ravi pressed SOS.','Restore the connection',2],
 ['Ravi’s alert finally arrives.','His wearable sent the same alert again. The desk shows one request, even after several attempts.','Confirm receipt',2],
 ['Ravi gets your reply.','The delay matters. The team needs a backup way to call for help wherever the radio can’t reach.',null,2]]],
 ['Lost reply',[
 ['Sana can send, but can’t hear back.','Sana’s call has reached you at the entrance. Confirm her message and see what she sees.','Confirm Sana’s SOS',3],
 ['You replied. Sana is still waiting.','The return connection is down. The supervisor recorded a response, but Sana’s device has no proof of it yet.','Restore the return link',3],
 ['Sana finally sees your confirmation.','A response on your screen only helps Sana when it reaches her device. It still doesn’t mean anyone has reached her.',null,3]]],
 ['Two alerts',[
 ['Two people call at once.','Arjun is near B3 and Kiran is near B2. Pick either person in the shift list to confirm their message first.','Confirm Arjun’s SOS',0],
 ['One person is still waiting.','Each SOS belongs to one person. Confirming the first message leaves the other one open.','Confirm the other SOS',4],
 ['Both replies got through.','Two separate alerts, two replies. Both workers still need a follow-up. Acknowledging one person never clears someone else’s request.',null,4]]],
 ['Evacuation',[
 ['Can you account for everyone?','Dev has checked in outside. Start a practice headcount and watch who reports to the meeting point.','Start the drill',5],
 ['Four people have checked in.','Arjun’s latest report is B3. Ravi’s last report was B1, but his location is now unknown. Neither has checked in outside.','Simulate Arjun arriving',0],
 ['One person is unaccounted for.','Ravi’s old B1 report is a clue, not proof. In this story, a teammate finds him at the meeting point and checks his name.','Record Ravi’s check-in',2],
 ['All six have checked in.','The count reached six because each person was checked at the meeting point. A radio signal alone didn’t mark anyone safe.',null,2]]]
]
let quiz=false
let story=0,step=0,focus=0,first=0
function status(i){
 const waiting=['SOS received',areas[i]+' · Needs help','red'],heard=['Reply received',areas[i]+' · Follow up','amber'],stale=['No contact','Last seen · '+areas[i],'stale'],outside=['Checked in','Meeting point','green']
 if(i===5)return outside
 if(story===0&&i===0&&step)return [null,waiting,heard,['Team reached him','Contact in B3','green']][step]
 if(story===1&&i===1)return step<2?[step?'SOS · zone unknown':'Location unknown','Last seen · B2',step?'red stale':'stale']:step===2?waiting:heard
 if(story===2&&i===2)return step<2?stale:step===2?waiting:heard
 if(story===3&&i===3)return step===0?waiting:step===1?['Reply sent','Entrance · No receipt','amber']:heard
 if(story===4&&[0,4].includes(i))return step===2||step===1&&i===first?heard:waiting
 if(story===5&&step){
 if(i===2&&step<3)return stale
 if(i===0&&step===1)return ['Not checked in','Near B3','amber']
 return outside
 }
 return ['In contact',areas[i],'normal']
}
function start(n){story=n;step=0;first=0;focus=stories[n][1][0][3];render()}
function select(i){
 focus=i
 document.querySelectorAll('[data-person]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.person)===i))
 const [label,area,style]=status(i)
 $('caption').textContent=names[i]+' · '+(style.includes('stale')?area+'. Current location unknown.':label==='Checked in'?'Checked in at the meeting point.':areas[i]+' · '+label+'.')
 if(!quiz&&story===4&&!step){
 if(i===4||i===0)first=i
 $('action').textContent='Confirm '+names[first]+'’s SOS'
 }
}
function render(){
 if(!quiz)$('caption').setAttribute('aria-live','polite')
 const frames=stories[story][1],last=step===frames.length-1
 const [title,copy,action]=frames[step]
 $('step').textContent=last?'STORY COMPLETE':stories[story][0].toUpperCase()+'   /   '+(step+1)+' OF '+frames.length
 $('title').textContent=title;$('copy').textContent=copy
 $('action').textContent=action||'Next · '+stories[(story+1)%stories.length][0]+' →'
 if(story===4&&step===1)$('action').textContent='Confirm '+names[4-first]+'’s SOS'
 document.querySelectorAll('.stories button').forEach((el,i)=>el.setAttribute('aria-pressed',i===story))
 $('roster').replaceChildren();$('pins').replaceChildren()
 let count=0,alerts=0
 names.forEach((name,i)=>{
 const [label,area,style]=status(i)
 const pin=document.createElement('button'),row=document.createElement('button')
 const outside=label==='Checked in'
 let [x,y]=xy[i]
 if(outside&&story===5&&step){x=7+(count%2)*11;y=50+Math.floor(count/2)*15}
 if(outside)count++
 if(style.includes('red'))alerts++
 pin.className='pin '+style;row.className='person '+style
 pin.dataset.name=name;pin.style.left=x+'%';pin.style.top=y+'%';pin.textContent=name[0]
 pin.setAttribute('aria-label',name+' · '+area+' · '+label)
 row.innerHTML='<b>'+name[0]+'</b><span>'+name+'<em>'+area+'</em></span><strong>'+label+'</strong>'
 for(const el of [pin,row]){el.dataset.person=i;el.onclick=()=>{select(i);if(el===row&&matchMedia('(max-width:760px)').matches){const guide=document.querySelector('.guide');if(guide.getBoundingClientRect().top<0)guide.scrollIntoView({block:'start'})}}}
 $('roster').append(row);$('pins').append(pin)
 })
 $('count').textContent=story===5?count+' / 6 checked in':alerts?alerts+(alerts===1?' new alert':' new alerts'):'6 on shift'
 select(focus)
}
stories.forEach(([name],i)=>{const el=document.createElement('button');el.textContent=name;el.onclick=()=>start(i);$('stories').append(el)})
$('again').onclick=()=>start(story)
$('action').onclick=()=>{
 const frames=stories[story][1]
 if(step===frames.length-1)return start((story+1)%stories.length)
 step++;focus=story===4?4-first:frames[step][3];render()
}
start(0)
const questions=[
 [5,1,2,'How many are accounted for?','A message just came in from Arjun near B3. Check the meeting point before you answer.',['Four people','Five people','All six'],0,'Four people checked in outside. Arjun is still near B3. Ravi’s last location is old. Neither counts as present.'],
 [1,1,1,'Where is Meera right now?','Meera’s SOS reached the desk. Her last update said B2, but her wall marker stopped working.',['Definitely B2','At the entrance','We don’t know'],2,'The old B2 report is a clue. The alert can get through without a fresh location.'],
 [4,1,4,'Who is waiting for a reply?','Arjun and Kiran both called for help. You replied to Arjun. Look at the shift list.',['Neither worker','Kiran','Both workers'],1,'Each request needs its own reply. Arjun still needs follow-up, but Kiran hasn’t received a reply at all.'],
 [3,1,3,'Does Sana know you replied?','Your desk recorded your confirmation, but the return link failed.',['Yes, it was sent','No proof yet'],1,'Sending a reply is different from delivering one. Sana’s device must receive the response before showing confirmation.']
]
let current=0,score=0
function question(){
 const [n,s,i,title,copy,answers,correct,why]=questions[current]
 story=n;step=s;focus=i;first=0;render();if(current===0)$('count').textContent='Count the check-ins'
 $('step').textContent='SHIFT CHALLENGE  /  '+(current+1)+' OF '+questions.length
 $('title').textContent=title;$('copy').textContent=copy
 $('choices').replaceChildren()
 answers.forEach((label,index)=>{
 const btn=document.createElement('button')
 btn.textContent=label
 btn.onclick=()=>{
 const right=index===correct;if(current===0)$('count').textContent='4 / 6 checked in'
 score+=Number(right)
 $('choices').replaceChildren()
 $('title').textContent=right?'Correct. '+answers[correct]+'.':'Answer: '+answers[correct]+'.'
 $('copy').textContent=why
 const next=document.createElement('button')
 next.textContent=current===questions.length-1?'See your result →':'Next question →'
 next.onclick=()=>{if(++current<questions.length){question();$('choices').firstChild.focus({preventScroll:true})}else finishQuiz()}
 $('choices').append(next);next.focus({preventScroll:true})
 }
 $('choices').append(btn)
 })
}
function finishQuiz(){
 $('step').textContent='SHIFT CHALLENGE  /  COMPLETE'
 $('title').textContent=score+' of '+questions.length+' correct'
 $('copy').textContent='Three things to check on any alert: how old the location is, who got a reply, and who actually checked in. This exercise uses fictional events.'
 $('choices').replaceChildren()
 for(const [label,mode] of [['Try again',true],['Explore the stories',false]]){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>changeMode(mode);$('choices').append(b)
 }
 $('choices').firstChild.focus({preventScroll:true})
}
const original=document.querySelector('.top p').textContent
function setMode(enabled){
 quiz=enabled;current=0;score=0
 $('challenge').setAttribute('aria-pressed',quiz);$('guided').setAttribute('aria-pressed',!quiz)
 document.querySelector('.top p').textContent=quiz?'You’re the supervisor. Read the map, choose an answer and see what the crew knows. Take as long as you need.':original
 $('stories').hidden=quiz;document.querySelector('.controls').hidden=quiz;$('choices').hidden=!quiz
 if(quiz)question();else start(0)
}
function changeMode(mode){history.replaceState(null,'',mode?'#drill':location.pathname);setMode(mode)}
$('guided').onclick=()=>changeMode(false)
$('challenge').onclick=()=>changeMode(true)
if(location.hash==='#drill')setMode(true)
