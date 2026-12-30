// Run from the website root. Supply the unpacked Web SDK and Windows package paths.
import {readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {cpus} from 'node:os'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const [, ,sdk,dir]=process.argv
const wasm=readFileSync(sdk+'/eonloci_wasm.wasm')
const {instance:{exports:m}}=await WebAssembly.instantiate(wasm)
const exe=dir+'/eonloci-map.exe'
const run=(...args)=>execFileSync(exe,args,{windowsHide:true,maxBuffer:4*1024*1024})
const version=run('--version').toString().trim().split(' ').at(-1)
function call(...args){
 const b=Buffer.from(JSON.stringify(args))
 const p=m.input(b.length)
 new Uint8Array(m.memory.buffer,p,b.length).set(b)
 const q=m.command()
 const r=JSON.parse(Buffer.from(m.memory.buffer,q,m.output_len()).toString())
 assert(!r.error)
 return r.value
}
call('demo')
assert.equal(call('pick',-35,66).id,3)
assert.match(run('--smoke').toString(),/station=3/)
const native=run('--rgba')
assert.equal(native.length,960*600*4)
const ptr=m.frame(960,600,false)
const frame=Buffer.from(m.memory.buffer,ptr,native.length)
let differences=0
for(let i=0;i<native.length;i+=4)if(native.readUInt32LE(i)!==frame.readUInt32LE(i))differences++
const sample=(fn)=>{
 for(let i=0;i<10;i++)fn()
 return Array.from({length:60},()=>{const t=performance.now();fn();return +(performance.now()-t).toFixed(4)})
}
const results={version,sha256:createHash('sha256').update(wasm).digest('hex'),node:process.version,platform:process.platform,arch:process.arch,cpu:cpus()[0].model.trim(),differences,
 renderMs:sample(()=>m.frame(960,600,false)),pickMs:sample(()=>call('pick',-35,66))}
console.log(version,differences,results.cpu,results.sha256)
writeFileSync('src/metrics.json',JSON.stringify(results,null,2)+'\n')
