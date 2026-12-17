const pw=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:840}})
 const base=process.argv[2]||require('url').pathToFileURL(require('path').resolve('../public/index.html')).href
 const go=async link=>{let res=await p.goto(new URL(link,base).href);if(res)assert(res.ok(),link)}
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await go('index.html#team');await p.waitForTimeout(650);await p.screenshot({path:'team.png'})
 for(const link of ['index.html#team','core.html','crew.html']){
 await go(link);assert(!/₹|Compoden|Roboman|5 lakh/.test(await p.innerText('body')))
 for(const width of [320,390,820,1280]){await p.setViewportSize({width,height:844});await fit()}
 }
 await go(process.argv[2]?'investors':'investors.html')
 await p.waitForSelector('#total')
 assert.match(await p.innerText('#total'),/8,675/)
 await p.screenshot({path:'brief.png'})
 await p.click('a[href="pitch.html"]')
 await p.waitForSelector('article')
 await p.setViewportSize({width:340,height:844});await fit()
 for(const id of ['risks','cost','plan']){
 await go('core.html#'+id);await p.waitForURL('**/investors.html#'+id)
 await p.waitForSelector('#'+id);await fit()
 }
 assert.deepEqual(errors,[])
 console.log('Links and public content passed')
 }finally{await b.close()}
})()
