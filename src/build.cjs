const fs=require('fs'),es=require('esbuild')
const read=f=>fs.readFileSync(f,'utf8')
const js=es.buildSync({stdin:{contents:['model','tunnel','viewer','simulator'].map(f=>read(f+'.js')).join('\n'),resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
fs.mkdirSync('../public',{recursive:true})
fs.writeFileSync('../public/index.html',read('base.html')+read('field.css')+read('room.html').replace('JS_HERE',()=>js))

