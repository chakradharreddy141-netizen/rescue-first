const $=id=>document.getElementById(id)
const text=(id,value)=>document.getElementById(id).textContent=value
const money=n=>'₹'+n.toLocaleString('en-IN')
function calculate(){
 const [w,m,g]=['w','m','g'].map(id=>{text('n'+id,$(id).value);return Number($(id).value)})
 const kits=1739*(w+g),markers=m*249,extras=w*350+(w+g)*350+g*1200+2200,rental=$('access').checked?52000:0
 const total=kits+markers+extras+rental
 for(const [id,val] of Object.entries({kits,markers,extras,rental,total}))text(id,money(val))
 text('capacity',money(Math.abs(65000-total))+(total<=65000?' left in the proposed equipment allowance.':' above the proposed equipment allowance. Reduce scope.'))
}
document.querySelectorAll('.calculator input').forEach(el=>el.oninput=calculate)
$('defaults').onclick=()=>{$('w').value=1;$('m').value=3;$('g').value=1;$('access').checked=false;calculate()}
calculate()
function compareRoutes(){
 const n=Number($('miss').value)
 text('failureCount',n+' of 10 at the bend')
 text('bend',((250-n)*100/250).toFixed(1)+'% at the bend')
 text('routes',(250-n)+' of 250 on time here. The remaining routes together deliver '+(740+n)+' of 750 on time ('+((740+n)*100/750).toFixed(1)+'%).')
}
$('miss').oninput=compareRoutes
compareRoutes()
