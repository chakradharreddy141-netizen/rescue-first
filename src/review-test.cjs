const pw=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const base=process.argv[2]||require('url').pathToFileURL(require('path').resolve('../public/index.html')).href
 const p=await b.newPage({viewport:{width:1280,height:800}})
 p.setDefaultTimeout(16000)
 await p.goto(base)
 await p.waitForSelector('.loaded')
 await p.screenshot({path:'home.png'})
 await p.click('#heroLinks a')
 for(const width of [1280,390,320]){
 await p.setViewportSize({width,height:844})
 await p.click('#challenge')
 for(const i of [0,2,1,1]){
 if(i===0)await p.screenshot({path:'drill'+width+'.png'})
 await p.locator('#choices button').nth(i).click()
 await p.click('#choices button')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 assert.equal(await p.innerText('#title'),'4 of 4 correct')
 await p.click('#guided');assert(await p.isVisible('#action'))
 }
 await p.goto(new URL(process.argv[2]?'investors':'investors.html',base).href)
 assert.match(await p.innerText('#bend'),/96.0%/)
 await p.locator('#miss').press('Home')
 assert.match(await p.innerText('#bend'),/100.0%/)
 await p.locator('#miss').press('End')
 assert.match(await p.innerText('#routes'),/750 of 750/)
 const f=await b.newPage({viewport:{width:390,height:844}})
 await f.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k.includes('webgl')?null:old.call(this,k,...a)}})
 await f.goto(base);await f.waitForSelector('.stillMode')
 await f.screenshot({path:'fallback.png'});await f.click('#heroLinks a');await f.waitForSelector('#choices button')
 console.log('Challenge and fallback passed')
}finally{await b.close()}
})()
