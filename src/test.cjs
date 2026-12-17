const pw=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1280,height:800}})
 page.setDefaultTimeout(9000)
 page.on('pageerror',e=>console.log('ERROR',e.message))
 await page.goto(require('url').pathToFileURL(require('path').resolve('../public/index.html')).href)
 const snap=async n=>page.screenshot({path:n+'.png'})
 const at=async v=>{await page.evaluate(v=>scrollTo(0,document.querySelector('#room').offsetTop*v/1.56),v);await page.waitForFunction(v=>Math.abs(+document.querySelector('figure').dataset.progress-v)<.0002,v)}
 for(let v of [1.08,1.115,1.135,1.15,1.17]){await at(v);await snap('lens'+v)}
 await at(1.35);await snap('passage')
 await page.click('#run');await at(1.56);await snap('desk')
 await page.click('#restart')
 await page.locator('#sos').click({delay:1600})
 await page.waitForSelector('#ack')
 await page.click('#restart');await page.click('#inside');await page.click('#privacy');await page.click('summary');await page.click('#relay')
 assert(await page.isVisible('#off'))
 const sos=page.locator('#sos')
 await sos.focus();await page.keyboard.down('Space');await page.waitForTimeout(450);await page.keyboard.up('Space')
 assert.equal(await page.textContent('#alertText'),'No active alerts')
 await page.keyboard.down('Space');await page.waitForTimeout(1700);await page.keyboard.up('Space')
 assert.match(await page.textContent('#alertText'),/pending/);assert(!(await page.isVisible('#off')))
 await page.click('#relay')
 await page.waitForSelector('#ack');await snap('sos')
 await page.click('#ack');assert.match(await page.textContent('#alertText'),/confirmed/)
 await page.click('#restart');await page.click('#next');await page.click('#next')
 await page.setViewportSize({width:390,height:844});await at(1.56);await snap('mobile')
 await page.waitForFunction(()=>document.querySelector('#location').innerText.includes('B3'),null,{timeout:18000})
 await snap('zone');await page.click('summary');await page.click('#beacon');assert.match(await page.textContent('#location'),/unknown/)
 await page.click('#beacon');await page.click('#assist');await page.click('#assist');await page.waitForSelector('#ack')
 await page.click('#back');await at(0);await snap('reverse')
 console.log('passed')
 }finally{await b.close()}
})()



