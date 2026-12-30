declare const createMap:typeof import('./map.js').createMap
type Picked=import('./map.js').Hit | null
function $<T extends HTMLElement=HTMLElement>(selector:string){
 const el=document.querySelector<T>(selector)
 if(!el)throw new Error('Missing element: '+selector)
 return el
}
const input=(selector:string)=>$<HTMLInputElement>(selector)
const nodes=[...document.querySelectorAll<HTMLElement>('[data-en]')]
nodes.forEach(n=>n.dataset.zh??=n.innerHTML)
let localName='', activeLayer='', loadSerial=0, selected:Picked=null, error=''
function inspect(hit:Picked){
 selected=hit
 const en=document.documentElement.lang==='en'
 const p=hit?.properties
 const desc=localName || (en?'Synthetic data':'模拟数据')
 const info=hit ? (hit.id!=null?'#'+String(hit.id).slice(0,60)+' · ':'')+hit.type+' · '+(localName?JSON.stringify(p??{}).slice(0,600):(en?p?.en:p?.name)) : (en?'Click a feature to inspect it':'点击要素查看属性')
 $('#info').textContent=error||desc+'  /  '+info
}
const zhDescription=$<HTMLMetaElement>('meta[name=description]').content
function language(en:boolean){

 document.documentElement.lang=en?'en':'zh-CN'
 document.title=en?'EonLociMap · Unified 2D and 3D Mapping Library':'EonLociMap · 二三维一体化前端底层库'
 const canonical=$<HTMLLinkElement>('link[hreflang="'+document.documentElement.lang+'"]').href
 $<HTMLLinkElement>('link[rel=canonical]').href=canonical
 $<HTMLMetaElement>('meta[property="og:url"]').content=canonical
 $<HTMLMetaElement>('meta[property="og:locale"]').content=en?'en_US':'zh_CN'
 $<HTMLMetaElement>('meta[property="og:locale:alternate"]').content=en?'zh_CN':'en_US'
 const description=en?'Stable 2D · Explore GeoJSON maps on Windows and the web. 3D views and native mobile SDKs are planned.':zhDescription
 for(const tag of document.querySelectorAll<HTMLMetaElement>('meta[property="og:title"],meta[name="twitter:title"]'))tag.content=document.title
 for(const tag of document.querySelectorAll<HTMLMetaElement>('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]'))tag.content=description
 const ld=$('script[type="application/ld+json"]')
 ld.textContent=JSON.stringify({...JSON.parse(ld.textContent!),url:canonical,description,inLanguage:document.documentElement.lang})
 document.querySelectorAll<HTMLAnchorElement>('[data-site]').forEach(a=>a.href=en?a.dataset.urlEn!:a.dataset.urlZh!)
 nodes.forEach(n=>n.innerHTML=en?n.dataset.en!:n.dataset.zh!)
 inspect(selected)
 $('#lang').textContent=en?'中文':'EN'
 document.querySelectorAll<HTMLAnchorElement>('[data-page]').forEach(a=>a.href=a.dataset.page+(en?'-en':'')+'.html')
 document.querySelectorAll<HTMLAnchorElement>('.end .primary,.mobile-download').forEach(a=>a.href=location.href.split('#')[0]+'#download')
 $<HTMLAnchorElement>('.brand').href=location.href.split('#')[0]+'#content'
}
language((new URLSearchParams(location.search).get('lang')??document.documentElement.lang)==='en')
$('#lang').onclick=()=>{
 if(document.querySelector('base')){
  const dest=new URL('../index.html',location.href)
  dest.search=location.search;dest.searchParams.delete('lang');dest.hash=location.hash;location.assign(dest.href);return
 }
 language(document.documentElement.lang!=='en')
 const url=new URL(location.href)
 if(document.documentElement.lang==='en')url.searchParams.set('lang','en')
 else url.searchParams.delete('lang')
 if(location.protocol.startsWith('http'))history.replaceState(null,'',url)
}
// Fit both endpoints and keep the trail clear of the controls and coordinate readout.
function districtZoom(){
 const c=$<HTMLCanvasElement>('#map canvas')
 return 12 + Math.log2(Math.min(1,(Math.max(80,c.clientWidth-48))/640,(Math.max(80,c.clientHeight-120))/252))
}
const initialZoom=districtZoom()
const wasmBytes=Uint8Array.from(atob('BINARY'),c=>c.charCodeAt(0))

const pageLifetime=setupTileExample(createMap,wasmBytes)
setupMapsExample(createMap,wasmBytes,pageLifetime)
createMap($<HTMLCanvasElement>('#map canvas'),wasmBytes,{signal:pageLifetime,zoom:initialZoom,onPick:hit=>{error="";inspect(hit)},onView:(x,y,z)=>{
 $('output').textContent=x.toFixed(4)+'°  /  '+y.toFixed(4)+'°   ·   Z '+z.toFixed(2)
}}).then(map=>{
 $('#plus').onclick=()=>map.zoom(1)
 $('#minus').onclick=()=>map.zoom(-1)
 const ids=['park','route','stops']
 let atHome=true
 function resetCamera(){
   if(activeLayer)map.fitLayer(activeLayer)
   else {map.reset();map.zoom(districtZoom()-initialZoom)}
   atHome=true
 }
 $('#home').onclick=resetCamera
 for(const event of ['pointerdown','wheel','keydown'])$<HTMLCanvasElement>('#map canvas').addEventListener(event,()=>{atHome=false},{capture:true})
 for(const id of ['plus','minus'])input('#'+id).addEventListener('click',()=>{atHome=false})
 new ResizeObserver(()=>{if(atHome)resetCamera()}).observe($<HTMLCanvasElement>('#map canvas'))
 for (const id of [...ids,'local']) input('#'+id).onchange=e=>{map.setVisible(id==='local'?activeLayer:id,(e.currentTarget as HTMLInputElement).checked);error='';inspect(null)}
 input('#paint').oninput=e=>map.setStyle(activeLayer||'route',{stroke:(e.currentTarget as HTMLInputElement).value})
 $('#open').onclick=$('#choose').onclick=()=>input('#file').click()
 const order=[...document.querySelectorAll<HTMLButtonElement>('[data-layer]')]
 function showOrder(){
   const top=map.listLayers().filter(l=>l.visible).at(-1)?.name
   for(const b of order)b.setAttribute('aria-pressed',String(top===b.dataset.layer))
 }
 for(const b of order)b.onclick=()=>{
   const id=b.dataset.layer!
   input('#'+id).checked=true
   map.setVisible(id,true)
   map.moveLayer(id,ids.length-1)
   showOrder()
   inspect(null)
 }
 showOrder()
 $('.map').addEventListener('change',showOrder)
 $<HTMLCanvasElement>('#map canvas').addEventListener('keydown',e=>{
   if(e.key==='Home'){e.preventDefault();e.stopImmediatePropagation();resetCamera()}
 },true)
 function mode(name:string){
   error=''
   localName=name
   $('.map').classList.toggle('local-mode',!!name)
   $(name?'.map .bar':'.area').appendChild($('.map .tools'))
   $('.guide').hidden=!!name
   if(!name)ids.forEach((id,i)=>map.moveLayer(id,i))
   for(const id of ids){
     const el=input('#'+id)
     el.parentElement!.hidden=!!name
     el.checked=!name
     map.setVisible(id,!name)
   }
   $('#fileMode').hidden=!name
   input('#local').checked=true
   input('#paint').value=name?'#084d49':'#e65a35'
   map.setBlank(!!name)
   showOrder()
   inspect(null)
 }
 $('#restore').onclick=()=>{
   ++loadSerial
   if(activeLayer)map.removeLayer(activeLayer)
   activeLayer=''
   mode('')
   map.setStyle('route',{stroke:'#e65a35'})
   resetCamera()
 }
 function loadLayer(name:string,data:string|object,serial=++loadSerial){
   if(serial!==loadSerial)return
   const next=activeLayer==='local'?'alternate':'local'
   map.addGeoJSON(next,data)
   try{map.fitLayer(next)}catch(err){map.removeLayer(next);throw err}
   if(activeLayer)map.removeLayer(activeLayer)
   activeLayer=next
   mode(name)
   atHome=true
 }
 $('#cross').onclick=()=>{
   const ports=[[179,12],[-179,12]]
   loadLayer('179° E → 179° W',{type:'FeatureCollection',features:[
     {type:'Feature',properties:{route:'179° E → 179° W'},geometry:{type:'LineString',coordinates:[ports[0],[179.5,12.2],[180,12.26],[-179.5,12.2],ports[1]]}},
     {type:'Feature',properties:{ports:2},geometry:{type:'MultiPoint',coordinates:ports}}
   ]})
   map.setStyle(activeLayer,{stroke:'#cf512c',fill:'#ffffff',width:4,radius:7})
   input('#paint').value='#cf512c'
 }
 $('#hole').onclick=()=>{
   loadLayer('Parcel 01',{type:'Feature',id:1,properties:{zone:'park'},geometry:{type:'Polygon',coordinates:[
     [[119.96,29.98],[120.04,29.98],[120.045,30.015],[120.025,30.023],[119.95,30.018],[119.96,29.98]],
     [[119.98,29.993],[119.98,30.008],[120.008,30.01],[120.014,29.994],[119.98,29.993]]
   ]}})
 }
 $('#six').onclick=()=>{
   const raw=Uint8Array.from(atob("DATELINE_BYTES"),c=>c.charCodeAt(0))
   loadLayer('dateline.geojson',new TextDecoder().decode(raw))
 }
 const scene=new URLSearchParams(location.search).get('demo')
 if(scene&&['hole','cross','six'].includes(scene))$('#'+scene).click()
 if(scene&&location.hash==='#map')requestAnimationFrame(()=>$('#map').scrollIntoView({block:'center'}))
 input('#file').onchange=async e=>{
   const f=(e.currentTarget as HTMLInputElement).files?.[0]
   if(!f)return
   (e.currentTarget as HTMLInputElement).value=''
   const serial=++loadSerial
   try{
     if(f.size>8388608)throw Error('8 MiB limit')
     const data=await f.text()
     if(serial!==loadSerial)return
     loadLayer(f.name,data,serial)
     $(".map").scrollIntoView({block:"nearest"})
   }catch(err){
     if(serial!==loadSerial)return
     $(".map").scrollIntoView({block:"nearest"})
     error=(document.documentElement.lang==='en'?'Unable to load · ':'加载失败 · ')+(err instanceof Error?err.message:String(err)).slice(0,180)
     inspect(null)
   }
 }
}).catch(e=>{$('output').textContent='WebAssembly unavailable · 加载失败';console.error(e)})
