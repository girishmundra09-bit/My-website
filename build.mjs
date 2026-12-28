import {readFileSync,writeFileSync,mkdirSync,readdirSync,unlinkSync} from 'node:fs'
import {createHash} from 'node:crypto'

const read = file => readFileSync('frontend/'+file,'utf8')
const products = JSON.parse(readFileSync('backend/products.json','utf8'))
const names = new Set()
if (!Array.isArray(products) || !products.length) throw Error('Empty catalogue')
for (const p of products) {
  if (typeof p.name !== 'string' || !p.name.trim() || names.has(p.name) ||
      !['Whole','Ground'].includes(p.type) || typeof p.note !== 'string' ||
      typeof p.position !== 'string' ||
      ![p.price,p.grams].every(n => Number.isSafeInteger(n) && n>0))
    throw Error('Invalid or duplicate product '+p.name)
  names.add(p.name)
}
const files = new Map()
function asset(name,data) {
  const id=createHash('sha256').update(data).digest('hex').slice(0,16)
  const path='assets/'+id+'-'+name
  files.set(path,data)
  return '/'+path
}
const logo=asset('logo.png',readFileSync('frontend/logo.png'))
const photo=asset('spices.png',readFileSync('frontend/spices.png'))
const font=asset('display.woff2',readFileSync('frontend/display.woff2'))
const css=read('style.css').replace(/[/]?spices[.]png/g,photo).replace(/[/]?display[.]woff2/g,font)
const js=read('app.js').replace('/logo.png',logo).replace('/spices.png',photo).replace('/api/products','/products.json')
let html=read('index.html')
for (const [name,data] of [['style.css',css],['react.js',read('react.js')],['dom.js',read('dom.js')],['app.js',js]])
  html=html.replace('/'+name,asset(name,data))
files.set('index.html',html)
for(const page of ["terms-and-conditions.html","privacy-policy.html","disclaimer.html","about-us.html"]){
  files.set(page,read(page).replace('/logo.png',logo).replace('/style.css',asset('style.css',css)))
}
files.set('products.json',JSON.stringify(products))
for(const name of ['font-license.txt','react-license.txt']) files.set(name,read(name))
files.set('_redirects','/api/products /products.json 200\n')
files.set('_headers',[
 '/*',
 "  Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
 '  X-Content-Type-Options: nosniff',
 '  Referrer-Policy: strict-origin-when-cross-origin',
 '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
 '/assets/*',
 '  Cache-Control: public, max-age=31536000, immutable',
 '/products.json',
 '  Cache-Control: no-cache',
 ''
].join('\n'))
mkdirSync('dist/assets',{recursive:true})
for(const path of readdirSync('dist',{recursive:true})) {
 const key=path.replaceAll(String.fromCharCode(92),'/')
 if(/^assets[/][a-f0-9]{16}-(app[.]js|react[.]js|dom[.]js|style[.]css|display[.]woff2|logo[.]png|spices[.]png)$/.test(key) && !files.has(key)){
   unlinkSync('dist/'+key)
   continue
 }
 if(key!=='assets' && !files.has(key)) throw Error('Use a clean dist directory. Unexpected file '+path)
}
for(const [path,data] of files) writeFileSync('dist/'+path,data)
