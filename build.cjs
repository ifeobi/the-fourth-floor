const fs=require('fs'),path=require('path'),m=process.env.MODULES||path.resolve('node_modules')
require(path.join(m,'esbuild')).buildSync({entryPoints:['game.ts'],nodePaths:[m],bundle:true,minify:true,legalComments:'inline',outfile:'bundle.js'})
const read=f=>fs.readFileSync(f,'utf8')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('index.html',read('shell.html').replace('STYLE',()=>read('style.css')).replace('CODEHERE',()=>read('bundle.js')).replaceAll('NIGHT','data:image/webp;base64,'+fs.readFileSync('night.webp').toString('base64'))+'\n<!-- '+read('Three-LICENSE.txt')+' -->')
console.log(fs.statSync('index.html').size,'bytes')

