// Keep navigation and text usable even when the renderer cannot be downloaded.
let loadingRenderer=false
function openRenderer(){
 if(loadingRenderer)return
 loadingRenderer=true
 const tag=document.createElement('script')
 tag.src='map-runtime.js'
 tag.onerror=()=>{
  loadingRenderer=false
  $('#info').textContent=document.documentElement.lang==='en'?'Map unavailable. Tap to retry.':'地图暂不可用，点击重试。'
 }
 document.body.append(tag)
}
const mapArea=$('#map')
if(location.protocol==='file:'||location.hash||location.search.includes('demo=')||mapArea.getBoundingClientRect().top<innerHeight)openRenderer()
else{
 const watch=new IntersectionObserver(items=>{
  if(items.some(item=>item.isIntersecting)){watch.disconnect();openRenderer()}
 })
 for(const area of [mapArea,$('#maps'),$('#xyz')])watch.observe(area)
}
for(const evt of ['focusin','pointerover','pointerdown'])document.addEventListener(evt,e=>{
 if(e.target instanceof Element&&e.target.closest('#map,#maps,#xyz,a[href*="#map"]'))openRenderer()
})
window.addEventListener('hashchange',openRenderer)
