const pw=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.argv[2]||require('url').pathToFileURL(require('path').resolve('../public/index.html')).href)
 await p.locator('header .crewGo').click()
 await p.waitForSelector('.person')
 const click=()=>p.click('#action')
 for(const width of [1280,390,320,768]){
 await p.setViewportSize({width,height:900})
 for(let i=0;i<6;i++){
 await p.locator('.stories button').nth(i).click()
 if(i===4){await p.locator('.person').nth(4).click();assert.match(await p.innerText('#action'),/Kiran/)}
 if(i===4&&width===1280)await p.screenshot({path:'two.png'})
 for(let j=1;j<[4,4,4,3,3,4][i];j++){
 await click()
 if(i===4&&j===1)assert.match(await p.innerText('#action'),/Arjun/)
 if(i===5){
 assert.equal(await p.innerText('#count'),(j+3)+' / 6 checked in')
 if(width===390&&j===1)await p.screenshot({path:'roll.png'})}
 assert.equal(await p.locator('.person').count(),6)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 assert.equal(await p.innerText('#step'),'STORY COMPLETE')
 await p.click('#again')
 }
 }
 assert.deepEqual(errors,[]);console.log('All crew stories passed')
 }finally{await b.close()}
})()
