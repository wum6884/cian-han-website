const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const META={'Residential RO Systems':['Residential RO System','Household water purification','Residential reverse osmosis systems designed for household water purification applications.'],'Commercial RO Systems':['Commercial RO System','Commercial and professional water purification','Commercial reverse osmosis systems designed for higher-capacity water purification applications.'],'Water Filter Systems':['Water Filter System','Point-of-use and multi-stage filtration','Water filtration systems and housings for residential, commercial, and point-of-use applications.'],'Filter Cartridges':['Filter Cartridge','Replacement filtration for housings and RO systems','Filter cartridges for sediment, carbon, specialty filtration, and RO applications.'],'Filter Housings':['Filter Housing','Cartridge and membrane housing','Filter and membrane housings designed to accommodate a range of cartridge and membrane configurations.'],'Faucets':['Faucet / Component','Point-of-use drinking-water installation','Water filtration faucets and drinking-water taps designed for point-of-use installations.']};
/* menu */
const menuToggle=$('.menu-toggle'),siteNav=$('.site-nav');
if(menuToggle&&siteNav){const close=()=>{siteNav.classList.remove('is-open');menuToggle.setAttribute('aria-expanded','false')};menuToggle.onclick=()=>{const o=siteNav.classList.toggle('is-open');menuToggle.setAttribute('aria-expanded',o)};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&siteNav.classList.contains('is-open')){close();menuToggle.focus()}});siteNav.addEventListener('click',e=>{if(e.target.closest('a'))close()})}
/* cookie notice: the site sets no cookies; the choice is kept in localStorage (strictly necessary) */
const CK='cookie-consent',showConsent=focus=>{if($('.cookie-banner'))return;document.body.insertAdjacentHTML('beforeend',`<div class="cookie-banner" role="region" aria-label="Cookie notice"><p>We do not use tracking or advertising cookies. If we add optional analytics later, they will only run if you accept. <a href="cookies.html">Cookie Policy</a></p><div class="cookie-actions"><button type="button" class="btn" data-c="rejected">Reject</button><button type="button" class="btn" data-c="accepted">Accept</button></div></div>`);const b=$('.cookie-banner');b.addEventListener('click',e=>{const c=e.target.dataset.c;if(!c)return;try{localStorage.setItem(CK,c)}catch(x){}b.remove()});focus&&b.querySelector('button').focus()};
(()=>{let s=null;try{s=localStorage.getItem(CK)}catch(e){}if(!s)showConsent();document.querySelectorAll('.cookie-settings').forEach(b=>b.addEventListener('click',()=>showConsent(true)))})();
/* current page (Cloudflare Pages serves URLs without .html) */
(()=>{const cur=document.body.dataset.page==='detail'?'products.html':(location.pathname.split('/').pop()||'index').replace(/\.html$/,'')+'.html';document.querySelectorAll('.site-nav a,.footer-links a').forEach(a=>{const h=a.getAttribute('href');if(h&&!h.includes('#')&&!a.classList.contains('nav-quote')&&h===cur)a.setAttribute('aria-current','page')})})();
/* broken image fallback */
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&!t.dataset.failed){t.dataset.failed=1;const s=document.createElement('span');s.className='img-missing';s.textContent='Preview unavailable';t.replaceWith(s)}},true);
const url=p=>`product.html?m=${encodeURIComponent(p.id)}`;
/* one-line spec summary for cards: the first three facts that exist, in this order */
const BRIEF=[['Stages',v=>v==='1'?'Single-stage':v+'-stage'],['Capacity'],['Housing Size'],['Size'],['Media'],['Rating'],['Cap / Housing'],['Port Size',v=>v+' port'],['UV Stage',()=>'UV'],['Booster Pump',v=>v==='Included'?'Booster pump':'No booster pump'],['Pump'],['Pre-filter Housings',v=>v+' pre-filter housings'],['Pressure Gauge',()=>'Pressure gauge'],['Controller'],['Mounting'],['Installation'],['Handle',v=>v+' handle'],['Handles',v=>v+' handles'],['Connection',v=>v+' connection'],['Finish'],['Fits Membrane',v=>'Fits '+v],['Used With',v=>'For '+v],['Color'],['Type'],['System Type'],['Frame']];
const brief=p=>{const s=Object.fromEntries((p.specs||[]).map(([k,v])=>[k,String(v)]));return BRIEF.filter(([k])=>s[k]).slice(0,3).map(([k,f])=>f?f(s[k]):s[k]).join(' · ')};
/* detail pages use the larger copy of each photo */
const large=s=>s.replace('assets/','assets/large/');
function card(p){return `<a class="product-card" href="${url(p)}" data-q="${esc((p.title+' '+p.category+' '+brief(p)).toLowerCase())}"><div class="image-frame">${p.image?`<img src="${p.image}" alt="${esc(p.title)}" loading="lazy">`:'<span class="img-missing">Preview unavailable</span>'}</div><div class="product-info"><div class="product-code">${esc(p.category)}</div><h3>${esc(p.title)}</h3><p>${esc(brief(p))}</p></div></a>`}
/* home: featured model chips link to detail pages */
document.querySelectorAll('.model-list span').forEach(s=>{const j=PRODUCT_DATA.findIndex(p=>p.title===s.textContent.trim());if(j>-1){const a=document.createElement('a');a.href=url(PRODUCT_DATA[j]);a.textContent=s.textContent;s.replaceWith(a)}});
/* catalog */
if(document.body.dataset.page==='products'){
const nav=$('#catalog-nav'),content=$('#catalog-content'),g={};
PRODUCT_DATA.forEach(p=>(g[p.category]??=[]).push(p));
Object.entries(g).forEach(([cat,items])=>{const id=items[0].category_slug;
nav.insertAdjacentHTML('beforeend',`<a href="#${id}" data-target="${id}">${esc(cat)} <small>${items.length}</small></a>`);
content.insertAdjacentHTML('beforeend',`<section class="catalog-section" id="${id}"><div class="container"><p class="section-label">${items.length} PRODUCTS</p><h2>${esc(cat)}</h2><p>${esc((META[cat]||[])[2]||'')}</p><div class="product-grid">${items.map(card).join('')}</div></div></section>`)});
const input=$('#catalog-search'),count=$('#catalog-count'),empty=$('#catalog-empty'),ids=Object.values(g).map(i=>i[0].category_slug);
/* one category at a time; a search looks through all of them */
let cur=ids.includes(location.hash.slice(1))?location.hash.slice(1):ids[0];
const run=()=>{const q=input.value.trim().toLowerCase();let total=0;document.querySelectorAll('.catalog-section').forEach(sec=>{let v=0;sec.querySelectorAll('.product-card').forEach(c=>{const m=!q||c.dataset.q.includes(q);c.hidden=!m;if(m)v++});sec.hidden=q?!v:sec.id!==cur;total+=v;const l=nav.querySelector(`[data-target="${sec.id}"]`);l.hidden=!v;!q&&sec.id===cur?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current')});count.textContent=q?`${total} result${total===1?'':'s'}`:`${PRODUCT_DATA.length} products in ${ids.length} categories`;empty.hidden=total>0};
const show=id=>{cur=id;input.value='';run();document.getElementById(id).scrollIntoView({behavior:'instant'});nav.querySelector('[aria-current]').scrollIntoView({behavior:'instant',block:'nearest',inline:'center'})};
nav.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();show(a.dataset.target)}});
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1)||ids[0];if(ids.includes(id))show(id)});
const q0=new URLSearchParams(location.search).get('q');if(q0)input.value=q0;
input.addEventListener('input',run);run();
if(!q0&&location.hash.slice(1)===cur)show(cur)}
/* detail */
if(document.body.dataset.page==='detail'){
/* ?m=model; ?i=number is the pre-V10.1 format and still works */
const qs=new URLSearchParams(location.search),m=qs.get('m')==='ro-membrane-sole-aqua'?'ro-membrane-50-gpd':qs.get('m'),old=qs.get('i'),idx=PRODUCT_DATA.findIndex(x=>m!==null?x.id===m.toLowerCase():old!==null&&x.old===Number(old)),p=PRODUCT_DATA[idx];
if(!p)location.replace('products.html');else{
if(m===null)try{history.replaceState(null,'',url(p))}catch(e){}
document.title=`${p.title} | CIAN HAN`;const md=$('meta[name=description]');md&&md.setAttribute('content',`${p.title}: ${p.description} Request a quote from CIAN HAN.`);
const gallery=[...new Set((p.gallery||[p.image]).filter(Boolean))],[type,use]=META[p.category]||[p.category,'Water purification'];
const rel=PRODUCT_DATA.map((x,j)=>({...x,i:j})).filter(x=>x.category===p.category&&x.i!==idx).sort((a,b)=>Math.abs(a.i-idx)-Math.abs(b.i-idx)).slice(0,4);
$('#detail').innerHTML=`<div class="container"><a class="back-link" href="products.html#${p.category_slug}">← Back to ${esc(p.category)}</a><div class="detail-grid"><div><div class="detail-image">${gallery[0]?`<img id="detail-main" src="${large(gallery[0])}" alt="${esc(p.title)}">`:'<span class="img-missing">Preview unavailable</span>'}</div>${gallery.length>1?`<div class="detail-thumbs">${gallery.map((s,k)=>`<button type="button" class="${k?'':'is-active'}" data-src="${large(s)}" aria-label="Show image ${k+1} of ${gallery.length}"><img src="${s}" alt=""></button>`).join('')}</div>`:''}</div><div class="detail-copy"><p class="section-label">${esc(p.category)}</p><h1>${esc(p.title)}</h1><h2>Product Overview</h2><p>${esc(p.description)}</p><div class="detail-meta"><div><span>Model</span><strong>${esc(p.title)}</strong></div><div><span>Product Category</span><strong>${esc(type)}</strong></div><div><span>Application</span><strong>${esc(use)}</strong></div>${(p.specs||[]).map(([k,v])=>`<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}</div><p class="detail-note">Typical configuration. Please confirm the final specifications with our team when requesting a quote.</p><div class="detail-actions"><a class="btn contact-button" href="contact.html?product=${encodeURIComponent(p.title)}#inquiry">Request a Quote →</a><a class="btn btn-outline" href="oem.html">OEM / ODM</a></div></div></div>${rel.length?`<div class="related"><h2>More in ${esc(p.category)}</h2><div class="product-grid">${rel.map(card).join('')}</div></div>`:''}</div>`;
const th=$('.detail-thumbs');th&&th.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;th.querySelectorAll('button').forEach(x=>x.classList.toggle('is-active',x===b));$('#detail-main').src=b.dataset.src})}}
/* inquiry form (opens the visitor's email app) */
const form=$('#inquiry-form');
if(form){const dl=$('#model-list');dl&&(dl.innerHTML=['PU-T01','A10S','TZ-800G-2S',...PRODUCT_DATA.map(p=>p.title)].map(t=>`<option value="${esc(t)}">`).join(''));
const pr=new URLSearchParams(location.search).get('product');if(pr)form.elements.product.value=pr;
form.addEventListener('submit',e=>{e.preventDefault();const f=form.elements,v=n=>f[n].value.trim();const body=[`Name: ${v('name')}`,`Company: ${v('company')}`,`Product / model: ${v('product')}`,`Quantity: ${v('quantity')}`,'',v('message')].join('\n');$('#inquiry-status').hidden=false;location.href=`mailto:cianhan.tw@gmail.com?subject=${encodeURIComponent('CIAN HAN Inquiry'+(v('product')?' - '+v('product'):''))}&body=${encodeURIComponent(body)}`})}

/* new-arrival galleries */
document.querySelectorAll('.arrival-gallery').forEach(gl=>{const th=gl.querySelector('.detail-thumbs'),main=gl.querySelector('.arrival-image-wrap img');th&&main&&th.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;th.querySelectorAll('button').forEach(x=>x.classList.toggle('is-active',x===b));main.src=b.dataset.src;main.alt=b.dataset.alt||main.alt})});
