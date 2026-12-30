import {readFileSync as read} from 'node:fs'
import registry from './family/sites.json' with {type:'json'}

export const base=registry.sites.map.zh
export function alternates(id){
 const zh=id?base+id+'.html':base
 const en=id?base+id+'-en.html':registry.sites.map.en
 return [['zh-CN',zh],['en',en],['x-default',zh]].map(([lang,url])=>
  `<link rel="alternate" hreflang="${lang}" href="${url}">`).join('')
}

export function family(en,mark,id){
 const {sites,email,owner}=registry
 const label=(zh,eng)=>`<span data-en="${eng}">${en?eng:zh}</span>`
 function item(key){
  const site=sites[key]
  const image=key==='map'?mark:read(new URL('./family/'+site.name.toLowerCase()+'.svg',import.meta.url)).toString('base64')
  const name=key==='portal'?'GeoAgent<sup>NEXT</sup>':site.name
  const current=key==='map'
  const href=current?'index.html'+(en?'?lang=en':''):site[en?'en':'zh']
  return `<a href="${href}" data-site="${key}" data-url-zh="${current?'index.html':site.zh}" data-url-en="${current?'index.html?lang=en':site.en}" ${current?'aria-current="'+(id?'true':'page')+'"':''}>
    <img width="32" height="32" alt="" src="data:image/svg+xml;base64,${image}">
    <span><b>${name}</b>${label(site.type.zh,site.type.en)}${site.status?label(site.status.zh,site.status.en):''}</span></a>`
 }
 const menu=`<details class="family"><summary>${label('切换产品','Switch products')}<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M1 1h7v7H1zM10 1h7v7h-7zM1 10h7v7H1zM10 10h7v7h-7z"/></svg></summary>
 <div class="products">${['portal','db','map','buddy'].map(item).join('')}</div></details>`
 const related=`<aside class="related">${['portal','db','buddy'].map(item).join('')}</aside>`
 const credit=`<div class="credit">${label('官网','Website')} v${registry.websiteVersion} · ${label('维护者 '+owner,'Maintainer Guo Tao')} <a href="mailto:${email}">${email}</a></div>`
 return {menu,related,credit}
}
