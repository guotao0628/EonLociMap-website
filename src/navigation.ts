(()=>{
 const button=document.getElementById('toggle')!
 const menu=document.getElementById('menu')!
 const theme=document.getElementById('theme')!
 const family=document.querySelector<HTMLDetailsElement>('.family')!
 function toggle(open:boolean){
  menu.classList.toggle('open',open)
  button.setAttribute('aria-expanded',String(open))
 }
 button.onclick=()=>toggle(!menu.classList.contains('open'))
 family.addEventListener('toggle',()=>{if(family.open)toggle(false)})
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  if(family.open){family.open=false;family.querySelector('summary')?.focus()}
  else if(menu.classList.contains('open')){toggle(false);button.focus()}
 })
 for(const event of ['click','focusin'])document.addEventListener(event,e=>{
  if(!(e.target instanceof Node))return
  if(!family.contains(e.target))family.open=false
  if(event==='click'&&!button.contains(e.target))toggle(false)
 })
 const root=document.documentElement
 try{
  const stored=localStorage.getItem('eonloci-theme')
  if(stored==='dark'||stored==='light')root.dataset.theme=stored
 }catch{}
 theme.onclick=()=>{
  const dark=root.dataset.theme==='dark'||(!root.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches)
  root.dataset.theme=dark?'light':'dark'
  try{localStorage.setItem('eonloci-theme',root.dataset.theme)}catch{}
 }
})()
