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
