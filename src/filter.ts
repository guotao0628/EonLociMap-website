(()=>{
 const field=document.querySelector<HTMLInputElement>('#filter')!
 const rows=[...document.querySelectorAll<HTMLElement>('.method')]
 field.oninput=()=>{
  const term=field.value.trim().toLowerCase()
  for(const row of rows)row.hidden=!(row.textContent??'').toLowerCase().includes(term)
  document.querySelector('#count')!.textContent=rows.filter(row=>!row.hidden).length+' / '+rows.length
 }
})()
