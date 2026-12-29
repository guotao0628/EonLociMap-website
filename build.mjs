import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
const base=process.argv[2]??'../map'
const wasm=read(base+'/target/wasm32-unknown-unknown/release/eonloci_wasm.wasm')
if(!WebAssembly.validate(wasm))throw Error('Invalid WASM')
mkdirSync('docs',{recursive:true})
const html=read('src/page.html','utf8').replaceAll('\r\n','\n').replaceAll('REPO','https://github.com/guotao0628/EonLociMap').replaceAll('MARK',read('src/mark.svg').toString('base64')).replace('\nSDK\n',()=> '\n'+read(base+'/web/map.js','utf8').replace('export async','async')+'\n').replace('BINARY',wasm.toString('base64'))
if(!html.includes('async function createMap'))throw Error('Missing SDK')
write('docs/index.html',html)


