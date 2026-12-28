import assert from 'node:assert/strict'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import './build.mjs'
for(const path of ['index.html',...readdirSync('dist/assets').filter(x=>x.endsWith('.css')||x.endsWith('-app.js')).map(x=>'assets/'+x)]){
 for(const [url] of readFileSync('dist/'+path,'utf8').matchAll(/[/]assets[/][a-z0-9.-]+/g))
  assert.ok(existsSync('dist'+url),url)
}
const rows=JSON.parse(readFileSync('dist/products.json','utf8'))
let render,i,tree
const state=[],effects=[]
globalThis.document={querySelector:()=>({})}
globalThis.localStorage={getItem:()=>'{bad',setItem(){throw Error('blocked')}}
globalThis.React={
 createElement:(type,props,...children)=>({type,props,children}),
 useState:init=>{
  const k=i++
  if(!(k in state))state[k]=typeof init==='function'?init():init
  return [state[k],v=>state[k]=typeof v==='function'?v(state[k]):v]
 },
 useEffect:f=>effects.push(f)
}
globalThis.ReactDOM={createRoot:()=>({render:el=>render=el.type})}
globalThis.fetch=async()=>({ok:true,json:async()=>rows})
await import('./dist/assets/'+readdirSync('dist/assets').find(x=>x.endsWith('-app.js')))
function draw(){i=0;effects.length=0;tree=render();return JSON.stringify(tree)}
function find(fn,node=tree){
 if(!node||typeof node!=='object')return
 if(fn(node))return node
 for(const c of node.children|| (Array.isArray(node)?node:[])){
  const item=find(fn,c)
  if(item)return item
 }
}
assert.match(draw(),/Loading spices/)
effects.forEach(f=>f())
await new Promise(r=>setTimeout(r,5))
assert.ok(draw().includes(rows[0].name))
find(n=>n.props?.['aria-label']==='Search').props.onClick()
draw()
find(n=>n.type==='input').props.onChange({target:{value:'zzzzzz'}})
assert.match(draw(),/No matching/)
find(n=>String(n.children?.[0]).startsWith('Add to bag')).props.onClick()
assert.ok(draw().includes('Subtotal ₹'+rows[0].price))
find(n=>n.children?.[0]==='+').props.onClick()
assert.ok(draw().includes('Subtotal ₹'+2*rows[0].price))
assert.ok(find(n=>n.props?.href?.startsWith('mailto:')&&n.children[0]==='Enquire by email'))
globalThis.fetch=async()=>({ok:false})
effects[0]()
await new Promise(r=>setTimeout(r,5))
assert.match(draw(),/Try again/)

const infoPages=['terms-and-conditions','privacy-policy','disclaimer','about-us']
const home=draw()
for(const page of infoPages){
  const content=readFileSync('dist/'+page+'.html','utf8')
  assert.ok(home.includes('/'+page+'.html'))
  assert.ok(content.includes('<h1>'))
  assert.ok(content.includes('href="/#shop"'))
  for(const id of infoPages)assert.ok(content.includes('href="/'+id+'.html"'))
  assert.ok(existsSync('dist'+content.match(/href="([^"]+[.]css)"/)[1]))
}
