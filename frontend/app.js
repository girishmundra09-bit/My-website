const h=React.createElement, {useState,useEffect}=React
const icon=(d)=>h('svg',{viewBox:'0 0 24 24',width:24,height:24,fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round','aria-hidden':true},h('path',{d}))
const search=icon('M16 16l6 6 M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0')
const bag=icon('M4 7h16l1 15H3L4 7 M8 10V5a4 4 0 0 1 8 0v5')
const arrow=icon('M2 12h19m-7-7 7 7-7 7')
const button=(label,onClick,cls='')=>h('button',{onClick,className:cls,'aria-label':cls==='mobile'?'Open menu':cls==='close'?'Close':Array.isArray(label)&&label[0]===bag?'Your bag'+label[1]:undefined},label)
const mail=(subject,body)=>'mailto:mundraflavours@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
function readBag(){
 try {
  const data=JSON.parse(localStorage.getItem('mundra'))
  if(data && typeof data==='object' && !Array.isArray(data))
   return Object.fromEntries(Object.entries(data).filter(([,n])=>Number.isSafeInteger(n)&&n>0&&n<=999))
 } catch {}
 return {}
}
function App(){
 const [items,set]=useState(undefined),[view,open]=useState(''),[filter,choose]=useState('All'),[q,query]=useState(''),[cart,save]=useState(readBag),[attempt,retry]=useState(0)
 useEffect(()=>{
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),12000)
  let active=true
  set(undefined)
  fetch('/api/products',{signal:controller.signal}).then(r=>{
   if(!r.ok) throw Error()
   return r.json()
  }).then(rows=>{
   if(!Array.isArray(rows)||!rows.every(p=>p&&typeof p.name==='string'&&Number.isSafeInteger(p.price)&&p.price>0&&Number.isSafeInteger(p.grams)&&typeof p.note==='string')) throw Error()
   if(active)set(rows)
  }).catch(()=>{if(active)set(null)}).finally(()=>clearTimeout(timer))
  return ()=>{active=false;clearTimeout(timer);controller.abort()}
 },[attempt])
 useEffect(()=>{try{localStorage.setItem('mundra',JSON.stringify(cart))}catch{}},[cart])
 const products=items||[], count=p=>Object.hasOwn(cart,p.name)?cart[p.name]:0
 const selected=products.filter(p=>count(p)>0)
 const status=items===undefined?h('p',{role:'status'},'Loading spices…'):items===null?h('div',{role:'alert'},'Could not load spices. ',button('Try again',()=>retry(a=>a+1))):!items.length?h('p',null,'No spices available right now.'):null
 const change=(p,n)=>save({...cart,[p.name]:Math.min(999,Math.max(0,count(p)+n))})
 const add=p=>{change(p,1);open('Your bag')}
 const total=selected.reduce((s,p)=>s+count(p)*p.price,0)
 const results=products.filter(p=>p.name.toLowerCase().includes(q.trim().toLowerCase()))
 const nav=()=>h('nav',null,h('a',{href:'#shop',onClick:()=>{choose('All');open('')}},'Shop spices ↘'),button('Our story',()=>open('Our story')),button('Recipes',()=>open('Recipes')))
 const wholesale=button('Wholesale',()=>open('Wholesale'))
 return h(React.Fragment,null,
 h('aside',null,'✦　 FROM SIKAR, RAJASTHAN　 •　 INDIAN SPICES　 ✦'),
 h('header',null,nav(),button(icon('M2 6h20M2 12h20M2 18h20'),()=>open('Menu'),'mobile'),
 h('a',{href:'#',className:'logo'},h('img',{src:'/logo.png',alt:'Mundra',width:480,height:162})),
 h('div',{className:'actions'},wholesale,h('button',{'aria-label':'Search',onClick:()=>open('Search')},search),button([bag,' ('+selected.reduce((s,p)=>s+count(p),0)+')'],()=>open('Your bag')))),
 h('main',null,h('section',{className:'hero'},
 h('div',{className:'intro'},
 h('div',{className:'eyebrow'},'✳　 MUNDRA SPICES　 ✳'),
 h('h1',null,'Big flavour.',h('br'),'Indian soul.'),
 h('p',null,'From the heart of Rajasthan, our spices bring colour, warmth and a little fire to your kitchen.'),
 h('a',{className:'cta',href:'#shop'},'Shop spices ',arrow)),
 h('img',{src:'/spices.png',alt:'Brass bowls of turmeric, red chilli and green cardamom'})),
 h('div',{className:'strip'},...['Ground spices','Whole spices','Kitchen staples','Bulk orders'].map((t,i)=>button([h('span',{key:i},'✳'),t],()=>{if(i===3)return open('Wholesale');choose(['Ground','Whole','All'][i]);location.hash='shop';document.querySelector('#shop').scrollIntoView()}))),
 h('section',{id:'shop'},h('h2',null,'The spice shelf'),
 h('div',{className:'filters'},...['All','Ground','Whole'].map(t=>button(t,()=>choose(t),filter===t?'active':''))),
 status||h('div',{className:'grid'},...products.filter(p=>filter==='All'||p.type===filter).map(p=>h('article',{key:p.name},
 h('div',{className:'photo',style:{backgroundPosition:p.position}}),h('h3',null,p.name),h('p',null,p.note),button('Add to bag  ·  '+p.grams+' g  ·  ₹'+p.price,()=>add(p),'cta')))))),
 h('footer',null,'© Mundra • Sikar, Rajasthan',h('nav',{className:'links','aria-label':'Information'},h('a',{href:'/terms-and-conditions.html'},'Terms & Conditions'),h('a',{href:'/privacy-policy.html'},'Privacy Policy'),h('a',{href:'/disclaimer.html'},'Disclaimer'),h('a',{href:'/about-us.html'},'About Us')),h('a',{href:mail('Mundra enquiry','')},'mundraflavours@gmail.com')),
 view&&h('dialog',{'aria-label':view,ref:d=>{if(d&&!d.open)d.showModal()},onCancel:()=>open(''),onClick:e=>{if(e.target===e.currentTarget)open('')}},
 h('section',null,button('×',()=>open(''),'close'),h('h2',null,view),
 view==='Menu'&&h('div',null,nav(),wholesale),
 view==='Our story'&&h('p',null,'Mundra is a spice grinding and processing business in Sikar, Rajasthan. Our shelf starts with the everyday ingredients of an Indian kitchen, from the pinch of haldi in a pot of dal to the elaichi crushed for afternoon chai.'),
 view==='Recipes'&&h('div',null,h('h3',null,'Cardamom chai'),h('p',null,'Crush 3 pods. Simmer with 1 cup water and 2 teaspoons black tea for 2 minutes. Add 1 cup milk, bring to a gentle boil and strain into two cups.'),h('h3',null,'Chilli potatoes'),h('p',null,'Toss 2 boiled, cubed potatoes in hot oil with ¼ teaspoon each of turmeric and chilli powder. Season with salt, crisp for 6 minutes and finish with lemon.')),
 view==='Wholesale'&&h('div',null,h('p',null,'Tell us which spices you need, the quantities and your delivery city for a bulk quote.'),h('a',{className:'cta',href:mail('Bulk quote','Spices and quantities: \nDelivery city: ')},'Request a quote')),
 view==='Search'&&h('div',null,h('input',{'aria-label':'Search spices',autoFocus:true,placeholder:'Search spices',value:q,onChange:e=>query(e.target.value)}),status||(results.length?results.map(p=>h('div',{className:'row',key:p.name},p.name,button('Add ₹'+p.price,()=>add(p)))):'No matching spices.')),
 view==='Your bag'&&(status||(total?h('div',null,...selected.map(p=>h('div',{className:'row',key:p.name},p.name,h('button',{'aria-label':'Remove one '+p.name,onClick:()=>change(p,-1)},'−'),count(p),h('button',{'aria-label':'Add one '+p.name,disabled:count(p)>=999,onClick:()=>change(p,1)},'+'),'₹'+count(p)*p.price)),h('h3',null,'Subtotal ₹'+total),h('p',null,'Send an email to confirm stock, shipping and final pricing.'),h('a',{className:'cta',href:mail('Spice enquiry',selected.map(p=>count(p)+' × '+p.name+' '+p.grams+'g').join('\n')+'\nDelivery city: ')},'Enquire by email')):h('p',null,'Your bag is empty.'))))))
}
ReactDOM.createRoot(document.querySelector('#root')).render(h(App))

