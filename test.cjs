const assert=require('node:assert/strict'),ts=require(require('path').join(process.env.MODULES||require('path').resolve('node_modules'),'esbuild'))
const src=ts.buildSync({entryPoints:['rules.ts'],format:'cjs',write:false}).outputFiles[0].text
let out={};new Function('module',src)(out)
let {valid:v}=out.exports
const perm=a=>a.length?a.flatMap(x=>perm(a.filter(y=>x!==y)).map(t=>[x,...t])):[[]]
const list=perm([0,1,2,3])
assert.equal(list.length,24)
for(const [key,f] of Object.entries({prints:a=>v.prints(a,[0,2]),table:a=>v.table(a,true),clips:v.clips})){
 assert.deepEqual(list.filter(f),[[0,1,2,3]])
 console.log(key,'24 permutations passed')
}
assert.ok(!list.some(a=>v.prints(a,[0,0])||v.table(a,false)))
const minutes=Array.from({length:60},(_,i)=>i)
assert.deepEqual(minutes.filter(i=>v.clock(i,7,true)),[11])
assert.ok(!minutes.some(i=>v.clock(i,3,true)||v.clock(i,7,false)))
let routes=['']
for(let i=0;i<4;i++)routes=routes.flatMap(r=>[1,2,3].map(x=>r+x))
assert.deepEqual(routes.filter(v.route),['3123'])
console.log('Missing evidence, 60 clock positions and 81 routes passed')

