// Compiled against the published SDK declarations and inlined for offline use.
function setupTileExample(makeMap:typeof import('./map.js').createMap,bytes:Uint8Array){
  const page=new AbortController()
  const button=(id:string)=>document.querySelector<HTMLButtonElement>('#'+id)!
  const load=button('xyzLoad'),stop=button('xyzStop')
  const reset=button('xyzReset'),refresh=button('xyzRefresh')
  const canvas=document.querySelector<HTMLCanvasElement>('#xyzCanvas')!
  const panel=document.querySelector<HTMLElement>('#xyzView')!
  const error=document.querySelector<HTMLElement>('#xyzError')!
  let owner:AbortController|undefined
  let viewer:import('./map.js').MapView|undefined

  function showStats(){
    const stats=viewer?.tileStats()
    document.getElementById('xyzCount')!.textContent=String(stats?.started??0)
    document.getElementById('xyzReady')!.textContent=String(stats?.ready??0)
    document.getElementById('xyzBytes')!.textContent=((stats?.bytes??0)/1024)+' KiB'
    document.getElementById('xyzFailed')!.textContent=String(stats?.failed??0)
  }
  function unmount(){
    owner?.abort()
    viewer=owner=undefined
    load.hidden=false
    stop.hidden=panel.hidden=true
    reset.disabled=refresh.disabled=true
    showStats()
  }
  load.onclick=async()=>{
    if(owner)return
    const current=owner=new AbortController()
    error.hidden=true
    load.hidden=true
    stop.hidden=panel.hidden=false
    try{
      const mounted=await makeMap(canvas,bytes,{
        signal:current.signal,center:[0,0],zoom:1,
        xyz:'./tiles/{z}/{x}/{y}.png',onView:showStats
      })
      if(current.signal.aborted)return
      viewer=mounted
      reset.disabled=refresh.disabled=false
      viewer.resize()
    }catch{
      if(current.signal.aborted)return
      unmount()
      error.hidden=false
    }
  }
  stop.onclick=()=>{unmount();load.focus({preventScroll:true})}
  reset.onclick=()=>viewer?.reset()
  refresh.onclick=()=>{viewer?.reset();viewer?.refreshXYZ()}
  addEventListener('pagehide',e=>{
    if(!e.persisted){unmount();page.abort()}
  })
  addEventListener('pageshow',e=>{if(e.persisted)viewer?.resize()})
  return page.signal
}

// Use the same published observation page online and from a local copy.
function setupMapsExample(makeMap:typeof import('./map.js').createMap,bytes:Uint8Array,signal:AbortSignal){
  const sample=new TextDecoder().decode(Uint8Array.from(atob('MAPS_BYTES'),c=>c.charCodeAt(0)))
  const start=document.querySelector<HTMLButtonElement>('#mapsLoad')!
  const stop=document.querySelector<HTMLButtonElement>('#mapsStop')!
  const fit=document.querySelector<HTMLButtonElement>('#mapsFit')!
  const panel=document.getElementById('mapsView')!
  const error=document.getElementById('mapsError')!
  const canvas=document.querySelector<HTMLCanvasElement>('#mapsCanvas')!
  const selection=document.getElementById('mapsPick')!
  const hint=document.getElementById('mapsHint')!
  let owner:AbortController|undefined
  let viewer:import('./map.js').MapView|undefined

  type Station={geometry:{coordinates:[number,number]},properties:{station_id:string}}
  const stations:Station[]=JSON.parse(sample).features
  const badges=stations.map(station=>{
    const badge=document.createElement('button')
    badge.className='stationBadge'
    badge.textContent=station.properties.station_id
    badge.hidden=true
    canvas.after(badge)
    return badge
  })
  function select(hit:import('./map.js').Hit|null){
    const {station_id,rain_mm}=hit?.properties??{}
    hint.hidden=!!hit
    selection.textContent=hit?station_id+' · '+rain_mm+' mm':''
    for(const badge of badges)badge.setAttribute('aria-pressed',String(badge.textContent===station_id))
  }
  // Align the two labels with the same Web Mercator view as the SDK.
  function positionLabels(lon:number,lat:number,zoom:number){
    const world=256*2**zoom
    const north=(v:number)=>Math.asinh(Math.tan(v*Math.PI/180))/(2*Math.PI)
    const w=canvas.clientWidth,h=canvas.clientHeight
    stations.forEach(({geometry},i)=>{
      const [x,y]=geometry.coordinates
      const dx=(x-lon)/360
      const left=w/2+(dx-Math.round(dx))*world
      const top=h/2+(north(lat)-north(y))*world
      const badge=badges[i]
      badge.hidden=left<20||left>w-20||top<60||top>h||world*.06/360<50
      badge.style.left=left+'px'
      badge.style.top=top+'px'
      badge.onclick=()=>select(viewer?.pick(left,top)??null)
    })
  }
  function fitPage(){
    viewer?.fitLayer('rain')
    viewer?.zoom(-0.75)
  }
  function clear(){
    owner?.abort()
    owner=viewer=undefined
    start.hidden=false
    stop.hidden=fit.hidden=panel.hidden=true
    select(null)
    for(const badge of badges)badge.hidden=true
  }
  start.onclick=async()=>{
    if(owner||signal.aborted)return
    const current=owner=new AbortController()
    error.hidden=start.hidden=true
    stop.hidden=false
    try{
      const map=await makeMap(canvas,bytes,{
        blank:true,signal:current.signal,center:[110.05,30.04],zoom:12,
        onPick:select,onView:positionLabels
      })
      if(current.signal.aborted)return
      viewer=map
      const info=map.addMaps('rain',sample,4326,{radius:12,stroke:'#0b534f',fill:'#4cd8b5'})
      document.getElementById('mapsVersion')!.textContent=info.version_id
      document.getElementById('mapsCount')!.textContent=String(info.count)
      document.getElementById('mapsSrid')!.textContent='EPSG:'+info.srid
      document.getElementById('mapsPartial')!.hidden=!info.truncated
      panel.hidden=false
      if(info.count){
        fit.hidden=false
        fitPage()
      }
    }catch{
      if(current.signal.aborted)return
      clear()
      error.hidden=false
    }
  }
  stop.onclick=()=>{clear();start.focus({preventScroll:true})}
  fit.onclick=fitPage
  canvas.addEventListener('keydown',event=>{
    if(!viewer||fit.hidden||event.key!=='Home'||event.defaultPrevented||event.altKey||
        event.ctrlKey||event.metaKey||event.isComposing||!canvas.clientWidth||!canvas.clientHeight)return
    event.preventDefault()
    fitPage()
  },{signal})
  signal.addEventListener('abort',clear,{once:true})
  addEventListener('pageshow',event=>{if(event.persisted)viewer?.resize()},{signal})
}
