/* product page: magnifier over the large photo (mouse only; phones pinch to zoom) */
(()=>{
const img=document.querySelector('#detail-main');if(!img||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
const box=img.parentNode,lens=document.createElement('div'),big=new Image();lens.className='lens';lens.setAttribute('aria-hidden','true');big.alt='';lens.append(big);box.append(lens);
box.addEventListener('pointermove',e=>{const b=box.getBoundingClientRect(),r=img.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
const on=x>=0&&y>=0&&x<=r.width&&y<=r.height&&!e.target.closest('.spots button');lens.classList.toggle('on',on);if(!on)return;
if(big.src!==img.src)big.src=img.src;
const z=Math.min(2.6,Math.max(1.6,img.naturalWidth/r.width*1.1)),R=lens.clientWidth/2;
big.style.cssText=`width:${r.width}px;height:${r.height}px;transform:translate(${R-x*z}px,${R-y*z}px) scale(${z})`;
lens.style.transform=`translate(${e.clientX-b.left-box.clientLeft-lens.offsetWidth/2}px,${e.clientY-b.top-box.clientTop-lens.offsetHeight/2}px)`});
box.addEventListener('pointerleave',()=>lens.classList.remove('on'));
})();

/* photo boxes (home applications, New Arrival gallery): a chosen photo is carried in by a water ripple.
   With reduced motion or without WebGL the photo simply changes. */
(()=>{
const load=src=>{const i=new Image();i.src=src;return i.decode().then(()=>i)};
const changer=view=>{const pic=view.querySelector('img');let ripple=null,want=0;
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const c=document.createElement('canvas'),gl=c.getContext('webgl',{alpha:false,antialias:false});
if(gl){const pr=gl.createProgram();[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D A,B;uniform vec2 s,sa,sb;uniform float t,m;
vec3 ph(sampler2D x,vec2 z,vec2 p){vec2 b=s-2.*m;float k=min(b.x/z.x,b.y/z.y);vec2 u=(p-s*.5)/(z*k)+.5;vec3 c=texture2D(x,clamp(u,0.,1.)).rgb;return u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec3(1):c;}
void main(){vec2 p=gl_FragCoord.xy,d=p-s*.5;float l=length(d)/s.y,w=l-t*1.35+.1,e=exp(-w*w*34.)*(1.-t),v=sin(w*20.)*e;vec2 q=p+d/max(length(d),1.)*v*s.y*.055;
vec3 c=mix(ph(A,sa,q),ph(B,sb,q),smoothstep(.03,-.03,w));gl_FragColor=vec4(c*(1.-vec3(.42,.17,.03)*max(v,0.)),1);}`]].forEach(([k,src])=>{const x=gl.createShader(k);gl.shaderSource(x,src);gl.compileShader(x);gl.attachShader(pr,x)});
gl.linkProgram(pr);if(gl.getProgramParameter(pr,gl.LINK_STATUS)){gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const at=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n),tex=[0,1].map(n=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));gl.uniform1i(U('AB'[n]),n);return i=>{gl.activeTexture(gl.TEXTURE0+n);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);gl.uniform2f(U(n?'sb':'sa'),i.naturalWidth,i.naturalHeight)}});
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);c.setAttribute('aria-hidden','true');c.hidden=true;view.append(c);let raf=0;
ripple=(from,to)=>{cancelAnimationFrame(raf);const z=Math.min(devicePixelRatio||1,2);c.width=view.clientWidth*z;c.height=view.clientHeight*z;gl.viewport(0,0,c.width,c.height);tex[0](from);tex[1](to);gl.uniform2f(U('s'),c.width,c.height);gl.uniform1f(U('m'),pic.offsetTop*z);
const t0=performance.now(),step=now=>{const t=Math.min(1,Math.max(0,now-t0)/1300);gl.uniform1f(U('t'),t);gl.drawArrays(gl.TRIANGLES,0,3);c.hidden=t===1;pic.style.visibility=t===1?'':'hidden';if(t<1)raf=requestAnimationFrame(step)};step(t0)}}}}
return async(src,alt)=>{const n=++want,from=pic.src;try{const [i,j]=await Promise.all([load(from),load(src)]);if(n!==want)return;pic.src=j.src;pic.alt=alt;ripple?.(i,j)}catch(err){if(n===want){pic.src=src;pic.alt=alt}}}};
document.querySelectorAll('.arrival-gallery').forEach(gl=>{const th=gl.querySelector('.detail-thumbs');if(!th)return;const go=changer(gl.querySelector('.app-view'));
th.addEventListener('click',e=>{const b=e.target.closest('button');e.stopImmediatePropagation();if(!b||b.classList.contains('is-active'))return;th.querySelectorAll('button').forEach(x=>x.classList.toggle('is-active',x===b));go(b.dataset.src,b.dataset.alt)},true)});
const show=document.querySelector('.app-show');if(!show)return;const btns=[...show.querySelectorAll('button')],link=show.querySelector('.app-view a'),go=changer(show.querySelector('.app-view'));
show.querySelector('.app-list').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.getAttribute('aria-pressed')==='true')return;
btns.forEach(x=>x.setAttribute('aria-pressed',x===b));link.href=b.dataset.href;link.textContent=b.dataset.name+' →';go(b.dataset.img,b.dataset.name);show.dispatchEvent(new Event('appchange'))});

/* home: each product photo comes apart into its real parts (cut from the same photo, so closed it looks the same).
   One set per button, in the same order (null = the photo stays as it is). parts: file, left, top, width, move x, move y; names: number, short, rest, left, top, side.
   All in % of the photo height. k = photo width / height. */
const SETS=[{k:1,v:'--k:1;--s:0.74;--t:-14%;--sm:0.89;--tm:-22%',
parts:[['flow/cto',20.96,51.07,10.93,0,5],['flow/udf',43.86,51.07,12.0,0,5],['flow/pp',68.04,51.07,10.21,0,5],['exploded/ro',29.29,20.86,42.86,14.3,-5.7],['exploded/tube',16.0,17.79,57.5,-7,-5.7],['exploded/cap',72.29,17.79,14.71,18.5,-5.7],['exploded/post',16.86,4.5,67.29,0,-10.7],['exploded/bowl3',15.21,48.93,22.57,0,28.6],['exploded/bowl2',38.71,48.93,22.36,0,28.6],['exploded/bowl1',61.43,48.71,23.36,0,28.6],['exploded/base',11.14,28.0,77.71,0,0]],
names:[['5','Post','carbon',15,0.5,'l'],['4','RO','membrane',7.5,18.5,'l'],['3','CTO','carbon block',26.5,126,''],['2','UDF','granular',50,126,''],['1','PP','sediment',73.5,126,'']]},
{k:0.645,v:'--k:0.645;--s:0.86;--t:-7%;--sm:0.85;--tm:-10%',
parts:[['exploded/ro',42.04,38.79,30.71,23.57,0.0],['exploded/ro',42.04,48.0,30.71,23.57,0.0],['exploded/ro',42.04,57.21,30.71,23.57,0.0],['exploded/ro',42.04,66.21,30.71,23.57,0.0],['exploded/co-frame',19.96,20.0,59.86,0.0,0.0],['exploded/co-top',24.96,1.5,54.14,0.0,-10.71],['flow/pp',28.39,30.57,8.43,0.0,2.5],['flow/cto',45.04,30.57,8.43,0.0,2.5],['flow/pp',62.39,30.57,8.43,0.0,2.5],['exploded/co-l',25.96,28.79,13.43,0.0,23.57],['exploded/co-m',43.18,28.86,13.29,0.0,23.57],['exploded/co-r',60.11,28.86,13.79,0.0,23.57],['exploded/co-front',19.82,14.86,60.29,0.0,0.0]],
names:[['','2 pumps','and controller',78.46,-4.29,'r'],['','4 RO membranes','',89.89,33.93,''],['','PP','',31.82,109.64,''],['','CTO','',48.89,109.64,''],['','PP','',65.96,109.64,'']]},
{k:0.5714,v:'--k:0.5714;--s:0.76;--t:-6%;--sm:0.78;--tm:-8%',
parts:[['exploded/bb-cto',36.43,33.57,27.14,0.0,0.0],['exploded/bb-button',39.93,1.86,3.57,0.0,-17.86],['exploded/bb-cap',25.07,4.64,49.86,0.0,-10.0],['exploded/bb-bowl',25.43,34.29,49.07,0.0,24.29]],
names:[['','Pressure relief button','',45.71,-15.36,'r'],['','Cap','3/4" ports',76.79,13.57,'r'],['','Cartridge','10" × 4.5"',76.79,44.29,'r'],['','Housing','10" × 4.5"',76.79,85.71,'r']]},
null,
{k:0.6129,v:'--k:0.6129;--s:0.82;--t:-3.5%;--sm:0.8;--tm:-3%',
parts:[['exploded/sw-back',44.14,66.79,28.07,0.0,0.0],['flow/pp',51.29,16.57,13.57,0.0,0.0],['exploded/sw-bowl',42.29,5.64,31.07,0.0,-25.0],['exploded/sw-base',42.21,68.93,35.43,0.0,0.0],['exploded/sw-faucet',22.36,21.21,20.86,-10.0,0.0]],
names:[['','Clear housing','10"',72.57,10.71,'r'],['','PP sediment','5 micron',75.79,55.0,'r'],['','Faucet','',27.21,54.29,'l'],['','Base','',80.07,71.43,'r']]}];
const view=show.querySelector('.app-view'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,tog=document.createElement('button'),made=[];
tog.type='button';tog.className='boom-toggle';tog.hidden=true;
let timer=0,cur=null;const now=()=>btns.findIndex(b=>b.getAttribute('aria-pressed')==='true');
/* a set is built and fetched once, when it is first needed */
const make=n=>made[n]??=(()=>{const s=SETS[n],box=document.createElement('div');box.className='boom';box.style.cssText=s.v;box.setAttribute('aria-hidden','true');
box.innerHTML=`<div>${s.parts.map(([f,l,t,w,x,y])=>`<img src="assets/${f}.webp" alt="" style="left:${l}%;top:${t}%;width:${w}%;--x:${x};--y:${y}">`).join('')}${s.names.map(([d,a,r,l,t,k])=>`<span class="${k}" style="left:${l}%;top:${t}%">${d&&`<b>${d}</b>`}${a} <i>${r}</i></span>`).join('')}</div>`;
view.append(box);return Promise.all([...box.querySelectorAll('img')].map(i=>i.decode())).then(()=>box)})();
const open=on=>{cur?.classList.toggle('open',on);tog.textContent=on?'Put together':'Take apart'};
const hide=()=>{clearTimeout(timer);cur?.classList.remove('open','on');cur=null;view.classList.remove('booming');tog.hidden=true};
const ready=async(n,wait)=>{if(!SETS[n])return false;try{const [box]=await Promise.all([make(n),new Promise(r=>setTimeout(r,wait))]);if(now()!==n||cur===box)return false;hide();cur=box;box.classList.add('on');view.classList.add('booming');tog.hidden=false;open(false);return true}catch(e){return false}};
const later=ms=>{clearTimeout(timer);if(!calm)timer=setTimeout(()=>open(true),ms)};
tog.addEventListener('click',()=>{clearTimeout(timer);open(!cur.classList.contains('open'))});
/* the first set opens once by itself when half of the box is on screen */
let seen=false;const near=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;near.disconnect();view.append(tog);const first=ready(now(),0);
new IntersectionObserver(async(es,o)=>{if(es.some(e=>e.isIntersecting)&&!seen){seen=true;o.disconnect();if(await first)later(500)}},{threshold:.5}).observe(view)},{rootMargin:'600px'});near.observe(view);
show.addEventListener('appchange',async()=>{hide();if(await ready(now(),calm?0:1400))later(350)});
show.querySelector('.app-list').addEventListener('pointerover',e=>{const n=btns.indexOf(e.target.closest('button'));if(SETS[n])make(n).catch(()=>{})});
})();

/* Light effect: section headings and cards fade in when they enter the screen.
   Only items below the first screen are hidden, so nothing visible on load ever waits. */
(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('fx-wait');io.unobserve(e.target)}}));
document.querySelectorAll('.section-heading,.category-card,.application-card').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('fx','fx-wait');io.observe(e)}});

/* product cards: a soft light follows the pointer and also catches the edges of nearby cards */
if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.querySelectorAll('.category-grid,.product-grid').forEach(grid=>{
let x=0,y=0,raf=0;const cards=[...grid.children];
const aim=()=>{raf=0;const r=cards.map(c=>c.getBoundingClientRect());cards.forEach((c,i)=>{c.style.setProperty('--mx',x-r[i].left+'px');c.style.setProperty('--my',y-r[i].top+'px')})};
grid.addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;raf||=requestAnimationFrame(aim);grid.classList.add('lit')});
grid.addEventListener('pointerleave',()=>grid.classList.remove('lit'))});

/* a clicked product photo flies into its place on the product page (browsers without page transitions just open the page) */
document.addEventListener('click',e=>{const pic=e.target.closest('.product-card')?.querySelector('img');if(!pic)return;
document.querySelectorAll('.product-card img,#detail-main').forEach(i=>i.style.viewTransitionName=i===pic?'product':'none')});

/* water light, used by the OEM sections, the filter animation and the two heroes (which add sun rays and ripples).
   Drawn very small and at about 25 frames a second, only while on screen. If the page still runs slowly it is drawn
   smaller, then becomes a still picture. Without WebGL the plain dark background stays. */
const water=(sec,deep)=>{
const c=document.createElement('canvas'),gl=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return()=>{};
const pr=gl.createProgram();
[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[gl.FRAGMENT_SHADER,`precision highp float;uniform vec2 s;uniform float t,k,m;uniform vec3 r[3];
#define DEEP ${deep?1:0}
vec2 h(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float cell(vec2 p,float v){vec2 n=floor(p),f=fract(p);float a=1.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=.5+.45*sin(t*v+6.283*h(n+g));vec2 d=g+o-f;a=min(a,dot(d,d));}return sqrt(a);}
float light(vec2 p){p+=.18*vec2(sin(p.y*2.1+t*.6),cos(p.x*1.9+t*.5));float a=cell(p,.8),b=cell(p*1.35+vec2(3.7,1.2)-t*.05,.95);return pow(a*b*1.75,2.1);}
void main(){vec2 u=gl_FragCoord.xy/s,q=gl_FragCoord.xy/s.y;vec3 col;
#if DEEP
vec2 bend=vec2(0);float crest=0.;for(int i=0;i<3;i++){if(r[i].z<0.)continue;vec2 d=q-r[i].xy;float l=length(d),w=l-r[i].z*.42,e=exp(-w*w*70.)*exp(-r[i].z*1.5);float v=sin(w*24.)*e;bend+=d/max(l,.02)*v*.10;crest+=max(v,0.);}
vec2 p=q+bend;float ax=s.x/s.y;
vec2 sun=vec2(ax*.70,1.35);vec2 d=p-sun;float an=atan(d.x,-d.y);
float ray=.5+.5*sin(an*17.+t*.35+sin(an*7.-t*.2)*1.5);ray*=.55+.45*sin(an*39.-t*.5);ray=max(ray,0.)*exp(-an*an*2.4)*smoothstep(-.15,1.05,p.y);
vec2 gd=ax>1.25?(p-vec2(ax*.70,.62))*vec2(.95,1.25):(p-vec2(ax*.5,.24))*vec2(1.6,2.6);float glow=exp(-dot(gd,gd)*1.7);
vec2 fl=vec2((p.x-ax*.5)/(1.25-u.y*.55),p.y*2.1);float ca=light(fl*2.);
float calm=ax>1.25?mix(.30,1.,smoothstep(.34,.62,u.x)):mix(1.,.32,smoothstep(.34,.47,u.y));
col=vec3(.012,.055,.115)+vec3(.02,.16,.31)*glow*k;
col+=vec3(.16,.42,.60)*ray*.62*k*calm;col+=vec3(.14,.44,.62)*min(ca,1.4)*(.16+.55*pow(1.-u.y,1.6)+.30*glow)*k*calm;
col+=vec3(.35,.70,.95)*crest*.34*mix(.5,1.,calm);
#else
vec2 p=vec2(q.x,q.y*1.5)*2.3;p+=.25*vec2(sin(p.y*1.6+t*.5),cos(p.x*1.4+t*.4));
float l=1.25*pow(cell(p,.8)*1.12,3.6);
col=vec3(.020,.090,.165)+vec3(.07,.25,.36)*min(l*1.25,1.)*(.55+.45*u.y);
col=mix(col,vec3(.115,.078,.036)+vec3(.13,.085,.035)*min(l*.6,1.)*u.y,m);
#endif
gl_FragColor=vec4(col+(h(gl_FragCoord.xy).x-.5)/200.,1);}`]].forEach(([type,src])=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(pr,sh)});
gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return()=>{};
gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const [us,ut,uk,ur,um]=['s','t','k','r','m'].map(n=>gl.getUniformLocation(pr,n)),drops=[];
c.className='water-light';c.setAttribute('aria-hidden','true');sec.prepend(c);
let on=false,paused=false,raf=0,last=0,time=20,age=0,mud=0,area=170000,prev=0,gap=16,frames=0;
const paint=()=>{gl.uniform1f(um,mud);gl.uniform2f(us,c.width,c.height);gl.uniform1f(ut,time);
if(deep){const k=Math.min(1,age/1.6),v=new Float32Array(9).fill(-1);gl.uniform1f(uk,k*k*(3-2*k));drops.forEach((o,i)=>v.set([o.x,o.y,time-o.t],i*3));gl.uniform3fv(ur,v)}
gl.drawArrays(gl.TRIANGLES,0,3)};
const loop=now=>{raf=requestAnimationFrame(loop);gap+=(Math.min(200,now-prev)-gap)*.05;prev=now;if(++frames>90&&gap>36){frames=0;gap=16;if(area>60000){area=60000;size()}else{age=9;paint();cancelAnimationFrame(raf);slow=true;return}}if(now-last<38)return;const dt=Math.min(.05,(now-last)/1000);time+=dt;age+=dt;last=now;while(drops[0]&&time-drops[0].t>3)drops.shift();paint()};
let slow=false;const sync=()=>{cancelAnimationFrame(raf);if(on&&!paused&&!slow){prev=performance.now();frames=0;raf=requestAnimationFrame(loop)}};
const size=()=>{const z=Math.min(.6,Math.sqrt(area/(sec.clientWidth*sec.clientHeight)));c.width=Math.ceil(sec.clientWidth*z);c.height=Math.ceil(sec.clientHeight*z);gl.viewport(0,0,c.width,c.height);paint()};new ResizeObserver(size).observe(sec);
new IntersectionObserver(es=>{on=es[0].isIntersecting;sync()}).observe(sec);
if(deep){const drop=(x,y,wait=0)=>{const b=sec.getBoundingClientRect();if(drops.length>2)drops.shift();drops.push({x:(x-b.left)/b.height,y:1-(y-b.top)/b.height,t:time+wait})};
const l=sec.querySelector('.lineup,.na-machine').getBoundingClientRect(),cx=l.left+l.width/2,cy=l.top+l.height*.55;drop(cx,cy,.6);
let px=0,py=0,pt=0;sec.addEventListener('pointermove',e=>{if(paused||e.pointerType!=='mouse'||time-pt<1.1||Math.hypot(e.clientX-px,e.clientY-py)<240)return;px=e.clientX;py=e.clientY;pt=time;drop(px,py)});
sec.addEventListener('pointerdown',e=>{if(!paused)drop(e.clientX,e.clientY)})}
const pause=p=>{paused=p;sync()};pause.mud=v=>{if(Math.abs(v-mud)<.002)return;mud=v;if(paused||slow)paint()};return pause};
document.querySelectorAll('.oem-section,.catalog-hero').forEach(sec=>{const pause=water(sec);if(!sec.querySelector('.water-light'))return;
const btn=document.createElement('button');btn.type='button';btn.className='motion-toggle';btn.textContent='Pause animation';sec.append(btn);let p=false;
btn.onclick=()=>{p=!p;btn.textContent=p?'Play animation':'Pause animation';sec.classList.toggle('paused',p);pause(p)}});

/* New Arrival: PU-T01 pours in moving water, its numbers count up, and the A10S kitchen lights come on */
const na=document.querySelector('.na-hero');if(na){
const still=water(na,true),box=na.querySelector('.na-machine'),cv=document.createElement('canvas'),g=cv.getContext('2d'),btn=document.createElement('button');cv.width=525;cv.height=590;cv.setAttribute('aria-hidden','true');box.append(cv);
btn.type='button';btn.className='motion-toggle';btn.textContent='Pause animation';na.append(btn);
/* positions follow the photo (1050 x 1180): stream at x 281, y 435-862; water in the glass x 200-350, y 862-1030 */
let on=false,paused=false,raf=0,last=0,time=0;const rnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
const draw=()=>{g.setTransform(.5,0,0,.5,0,0);g.clearRect(0,0,1050,1180);g.fillStyle='#fff';g.strokeStyle='#fff';
for(let k=0;k<26;k++){const u=(time*(1.1+.5*rnd(k,1))+rnd(k,2))%1,y=435+427*u*u*.5+427*u*.5;g.globalAlpha=.55*Math.sin(u*3.14);g.beginPath();g.ellipse(281+(rnd(k,3)-.5)*12+Math.sin(y*.05-time*9)*1.5,y,1.6+1.8*rnd(k,4),9+16*rnd(k,5),0,0,6.3);g.fill()}
g.lineWidth=2;for(let k=0;k<3;k++){const u=(time*.9+k/3)%1;g.globalAlpha=.55*(1-u);g.beginPath();g.ellipse(281,866,12+58*u,3+7*u,0,0,6.3);g.stroke()}
for(let k=0;k<34;k++){const u=(time*(.35+.4*rnd(k,6))+rnd(k,7))%1,x=281+(rnd(k,8)-.5)*130+Math.sin(time*3+k)*4;g.globalAlpha=.85*Math.sin(u*3.14);g.beginPath();g.arc(x,1025-150*u,1.5+3.2*rnd(k,9),0,6.3);k%3?g.fill():g.stroke()}g.globalAlpha=1};
const loop=now=>{raf=requestAnimationFrame(loop);if(now-last<30)return;time+=Math.min(.05,(now-last)/1000);last=now;draw()};
const sync=()=>{cancelAnimationFrame(raf);if(on&&!paused){last=performance.now();raf=requestAnimationFrame(loop)}};
btn.onclick=()=>{paused=!paused;btn.textContent=paused?'Play animation':'Pause animation';still(paused);sync()};
new IntersectionObserver(es=>{on=es[es.length-1].isIntersecting;sync()}).observe(box);
const count=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;count.unobserve(e.target);const d=e.target,full=d.textContent,[num]=full.match(/^[\d.,]+/),end=parseFloat(num.replace(/,/g,'')),dec=(num.split('.')[1]||'').length,t0=performance.now();
const step=now=>{const t=Math.min(1,Math.max(0,now-t0)/1300);d.textContent=t<1?(end*(1-(1-t)**3)).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})+full.slice(num.length):full;if(t<1)requestAnimationFrame(step)};step(t0)}),{threshold:.6});
na.querySelectorAll('dd').forEach(d=>/^[\d.,]+ L$/.test(d.textContent)&&count.observe(d));
const scene=document.querySelector('.na-scene');if(scene.getBoundingClientRect().top>innerHeight*.6){scene.classList.add('off');new IntersectionObserver((es,o)=>{if(es[es.length-1].isIntersecting){scene.classList.remove('off');o.disconnect()}},{threshold:.35}).observe(scene)}}

/* home: water runs through the five RO-102 filters by itself once the section is on screen; it starts muddy and ends clear,
   and starts over on the next visit. Scrolling is never held.
   Real cartridge photos, the rest is drawn. Low windows keep the plain row of filters. */
const flow=document.querySelector('.flow-section');if(flow){
const stage=flow.querySelector('.flow-stage'),view=flow.querySelector('.flow-view'),steps=[...flow.querySelectorAll('.flow-steps li')],cv=document.createElement('canvas'),g=cv.getContext('2d'),bg=water(stage),btn=document.createElement('button');
view.append(cv);btn.type='button';btn.className='motion-toggle';btn.textContent='Pause animation';stage.append(btn);
const pics=steps.slice(0,5).map(s=>{const c=document.createElement('canvas'),i=new Image();c.width=0;i.onload=()=>{c.width=i.naturalWidth;c.height=i.naturalHeight;const k=c.getContext('2d'),q=k.createLinearGradient(0,0,c.width,0);k.drawImage(i,0,0);k.globalCompositeOperation='source-atop';[[0,.5],[.3,0],[.7,0],[1,.55]].forEach(([p,a])=>q.addColorStop(p,`rgba(6,21,38,${a})`));k.fillStyle=q;k.fillRect(0,0,c.width,c.height);draw()};i.src=s.querySelector('img').src;return c});
/* water before each stage, then the finished water: colour, opacity, and what still floats in it */
const W=[[150,98,42,.92],[158,142,70,.74],[98,156,136,.62],[74,164,186,.54],[84,186,240,.48],[150,225,255,.45]];
const DIRT=[[46,'#5b3413',3.4],[26,'#d9c65a',2],[16,'#cfe0a0',1.6],[30,'#ffffff',1.1],[6,'#ffffff',.9],[0,'#fff',0]];
const rnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},clamp=v=>Math.max(0,Math.min(1,v)),rgba=(c,a=c[3])=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
let w=0,h=0,time=0,cur=0,on=false,play=false,paused=false,raf=0,last=0,stain=null;
const box=(x,y,bw,bh,r)=>{g.beginPath();g.roundRect(x,y,bw,bh,r)};
const dirtyPP=()=>{const i=pics[0];if(stain||!i.width)return stain;stain=document.createElement('canvas');stain.width=i.width;stain.height=i.height;const c=stain.getContext('2d');c.drawImage(i,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(120,74,28,.62)';c.fillRect(0,0,stain.width,stain.height);
for(let k=0;k<420;k++){c.fillStyle=`rgba(70,38,12,${.12+.3*rnd(k,3)})`;c.beginPath();c.arc(rnd(k,1)*stain.width,rnd(k,2)*stain.height,1+5*rnd(k,4),0,6.3);c.fill()}return stain};
const draw=()=>{if(!w)return;g.clearRect(0,0,w,h);
const small=w<720,cw=small?w*.46:Math.min(1180,w-48)/6,hw=Math.min(cw*.76,(h-20)/3.05),cap=hw*.34,bh=Math.min(h-cap-20,hw*2.75),top=(h-bh-cap)/2,yb=top+cap+bh,cm=clamp((cur%1-.7)/.3),cam=Math.floor(cur)+cm*cm*(3-2*cm),py=top+cap*.5,pt=Math.max(9,hw*.12);
g.save();g.translate(small?w/2-cw*(.5+Math.min(5,cam)):w/2-cw*3,0);
const mid=i=>cw*(i+.5),act=Math.min(5,Math.floor(cur));
/* light behind the stage at work */
{const x=mid(Math.min(5,cur)),y=top+cap+bh*.5,c=W[Math.min(5,Math.round(cur))],R=Math.min(y,h-y),r=g.createRadialGradient(x,y,0,x,y,R);r.addColorStop(0,rgba(c,.38));r.addColorStop(1,rgba(c,0));g.fillStyle=r;g.fillRect(x-R,y-R,R*2,R*2)}
/* pipes */
for(let i=0;i<=5;i++){const x0=i?mid(i-1)+hw*.46:-Math.max(cw*1.2,(w-cw*6)/2),x1=i<5?mid(i)-hw*.46:mid(5)+pt/2,f=i?clamp((cur-i+.28)/.28):1,c=W[i];
box(x0,py-pt/2,x1-x0,pt,i===5?[0,pt*.7,0,0]:0);g.fillStyle='rgba(190,225,250,.16)';g.fill();g.fillStyle=rgba(c,.95);g.save();g.clip();g.fillRect(x0,py-pt/2,(x1-x0)*f,pt);
if(f>.02)for(let k=0;k<(i?5:16);k++){const u=(time*(.28+.1*rnd(k,8))+rnd(k,i+9))%1,d=DIRT[i];if(u>f)continue;g.fillStyle=k%2&&d[0]?d[1]:'rgba(255,255,255,.65)';g.beginPath();g.arc(x0+(x1-x0)*u,py+(rnd(k,5)-.5)*pt*.7,Math.max(.8,Math.min(pt*.2,d[2]*.8)),0,6.3);g.fill()}
g.restore();g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x0,py-pt*.36,x1-x0,pt*.16)}
/* five clear housings */
for(let i=0;i<5;i++){const x=mid(i),l=x-hw*.42,bw=hw*.84,yt=top+cap,lv=clamp((cur-i)/.55),c=W[i],pic=pics[i],ph=bh*.84,pw=Math.min(bw*.72,ph*(pic.width/pic.height||.25)),yp=yt+bh*.05,ys=yb-bh*lv;
box(l,yt,bw,bh,[0,0,hw*.16,hw*.16]);g.fillStyle='rgba(170,215,250,.10)';g.fill();g.save();g.clip();
const wet=()=>{g.beginPath();g.moveTo(l,yb);for(let k=0;k<=12;k++)g.lineTo(l+bw*k/12,ys+(lv<1?Math.sin(k*.9+time*4)*hw*.018:-4));g.lineTo(l+bw,yb);g.closePath()};
if(lv){wet();const q=g.createLinearGradient(l,0,l+bw,0);q.addColorStop(0,rgba(c,c[3]*.75));q.addColorStop(.5,rgba(c));q.addColorStop(1,rgba(c,c[3]*.75));g.fillStyle=q;g.fill()}
if(pic.width){g.drawImage(pic,x-pw/2,yp,pw,ph);const dirt=i?0:clamp((cur-.35)/1.1);if(dirt&&dirtyPP()){g.globalAlpha=dirt;g.drawImage(stain,x-pw/2,yp,pw,ph);g.globalAlpha=1}}
if(lv){wet();g.fillStyle=rgba(c,c[3]*.3);g.fill();
/* dirt sinks beside the filter, is drawn to it and stays there */
const [n,col,sz]=DIRT[i];g.fillStyle=col;for(let k=0;k<n;k++){const a=rnd(k,1+i),b=rnd(k,20+i),s=rnd(k,40+i)<.5?-1:1,u=(time*(.10+.07*rnd(k,60))+a)%1,ty=yt+bh*(.12+.74*b),ax=x+s*(pw/2+(bw-pw)/2*(.3+.45*rnd(k,70))),ex=x+s*pw*.5*rnd(k,80),v=clamp((u-.5)/.28),e=v*v*(3-2*v);
const X=ax+(ex-ax)*e+Math.sin(time*2+k)*2*(1-e),Y=yt+(ty-yt)*Math.min(1,u/.5);if(Y<ys)continue;g.globalAlpha=Math.min(1,u*12)*(u>.85?(1-u)/.15:1)*.95;g.beginPath();g.arc(X,Y,Math.max(.7,sz*(.5+.7*rnd(k,90))*hw/150),0,6.3);g.fill()}
/* rising bubbles while it fills */
g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;for(let k=0;k<9;k++){const u=(time*(.22+.2*rnd(k,7))+rnd(k,i))%1,Y=yb-bh*u;if(Y<ys+4)continue;g.globalAlpha=.6*(1-u);g.beginPath();g.arc(l+bw*(k%2?.08+.1*rnd(k,2):.92-.1*rnd(k,2))+Math.sin(time*3+k)*2,Y,1+hw*.016*rnd(k,3),0,6.3);g.stroke()}g.globalAlpha=1}
g.restore();
/* glass edges and shine */
box(l,yt,bw,bh,[0,0,hw*.16,hw*.16]);g.strokeStyle=i===act?'rgba(215,240,255,.95)':'rgba(190,225,250,.5)';g.lineWidth=i===act?2.2:1.4;g.stroke();
g.fillStyle='rgba(255,255,255,.30)';box(l+bw*.06,yt+bh*.05,bw*.045,bh*.8,4);g.fill();g.fillStyle='rgba(255,255,255,.14)';box(l+bw*.88,yt+bh*.05,bw*.05,bh*.8,4);g.fill();
/* cap */
const m=g.createLinearGradient(x-hw/2,0,x+hw/2,0);m.addColorStop(0,'#9fb0bf');m.addColorStop(.25,'#fff');m.addColorStop(.7,'#e4ebf0');m.addColorStop(1,'#93a5b5');g.fillStyle=m;box(x-hw*.42,top,hw*.84,cap*.6,hw*.06);g.fill();box(x-hw/2,top+cap*.42,hw,cap*.62,hw*.04);g.fill();
g.fillStyle='rgba(60,85,110,.22)';for(let k=1;k<12;k++)g.fillRect(x-hw/2+hw*k/12,top+cap*.5,1.2,cap*.46)}
/* glass of finished water */
{const x=mid(5),a=clamp((cur-5)/.9),gh=bh*.46,gt=yb-gh,r=hw*.40,br=hw*.31,c=W[5],lv=.84*clamp((a-.12)/.8),ys=yb-6-(gh-6)*lv,spout=top+cap*1.25;
box(x-pt/2,py,pt,spout-py,[0,0,3,3]);g.fillStyle=cur>=5?rgba(c,.95):'rgba(190,225,250,.16)';g.fill();g.fillStyle='#dfe8ee';box(x-pt*.75,spout-6,pt*1.5,10,3);g.fill();
if(a>0){const end=Math.min(ys,spout+(yb-spout)*a/.12),q=g.createLinearGradient(x-pt*.4,0,x+pt*.4,0);q.addColorStop(0,rgba(c,.55));q.addColorStop(.4,'rgba(255,255,255,.95)');q.addColorStop(1,rgba(c,.6));g.fillStyle=q;g.beginPath();g.moveTo(x-pt*.4,spout+4);for(let y=spout+4;y<end;y+=6)g.lineTo(x-pt*.32+Math.sin(y*.09-time*14)*1.1,y);g.lineTo(x-pt*.3,end);g.lineTo(x+pt*.3,end);for(let y=end;y>spout+4;y-=6)g.lineTo(x+pt*.32+Math.sin(y*.08-time*13)*1.1,y);g.fill()}
const cup=()=>{g.beginPath();g.moveTo(x-r,gt);g.lineTo(x-br,yb-4);g.quadraticCurveTo(x-br,yb,x-br+5,yb);g.lineTo(x+br-5,yb);g.quadraticCurveTo(x+br,yb,x+br,yb-4);g.lineTo(x+r,gt)};
cup();g.fillStyle='rgba(200,230,250,.10)';g.fill();if(lv){g.save();g.clip();const q=g.createLinearGradient(0,ys,0,yb);q.addColorStop(0,'rgba(190,238,255,.72)');q.addColorStop(1,'rgba(84,180,240,.62)');g.fillStyle=q;g.fillRect(x-r,ys,r*2,yb-ys);g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(x,ys,r,hw*.035,0,0,6.3);g.fill();
g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<22;k++){const u=(time*(.3+.4*rnd(k,2))+rnd(k,1))%1,Y=yb-(yb-ys)*u;g.globalAlpha=.8*(1-u);g.beginPath();g.arc(x+(rnd(k,3)-.5)*br*1.7,Y,.8+hw*.012*rnd(k,4),0,6.3);g.fill()}g.globalAlpha=1;g.restore()}
cup();g.strokeStyle='rgba(225,244,255,.9)';g.lineWidth=2;g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(x-r*.82,gt+gh*.08);g.lineTo(x-r*.68,gt+gh*.08);g.lineTo(x-br*.72,yb-gh*.12);g.lineTo(x-br*.84,yb-gh*.12);g.fill()}
g.restore();steps.forEach((s,i)=>s.classList.toggle('on',i===act));bg.mud?.(1-clamp(cur/5))};
const loop=now=>{raf=requestAnimationFrame(loop);if(now-last<30)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!paused){time+=dt;if(play)cur=Math.min(6,cur+dt*(w<720?.6:.8))}draw()};
const room=matchMedia('(min-height:600px)');
const sync=()=>{flow.classList.toggle('live',room.matches);cancelAnimationFrame(raf);if(!room.matches)bg.mud?.(0);else if(on){last=performance.now();raf=requestAnimationFrame(loop)}};
room.addEventListener('change',sync);btn.onclick=()=>{paused=!paused;btn.textContent=paused?'Play animation':'Pause animation';bg(paused)};
new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,1.5);w=view.clientWidth;h=view.clientHeight;cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);draw()}).observe(view);
new IntersectionObserver(es=>{const e=es[es.length-1];on=e.isIntersecting;if(!on){play=false;cur=0}else if(e.intersectionRatio>=.4)play=true;sync()},{threshold:[0,.4]}).observe(flow);sync()}

/* home hero: rising bubbles */
const hero=document.querySelector('.hero');if(!hero)return;
/* headline letters rise in once; screen readers get the plain sentence */
const h1=hero.querySelector('h1');let n=0;h1.setAttribute('aria-label',h1.textContent.trim());
[...h1.childNodes].forEach(node=>{if(node.nodeType!==3)return;
node.replaceWith(...node.data.split(/(\s+)/).filter(Boolean).map(s=>{if(!s.trim())return s;const word=document.createElement('span');word.className='word';word.setAttribute('aria-hidden','true');
word.append(...[...s].map(c=>{const l=document.createElement('span');l.textContent=c;l.style.setProperty('--i',n++);return l}));return word}))});
const still=water(hero,true);
const cv=document.createElement('canvas'),g=cv.getContext('2d'),btn=document.createElement('button');
cv.className='hero-bubbles';cv.setAttribute('aria-hidden','true');hero.querySelector('.hero-grid').after(cv);
btn.className='motion-toggle';btn.type='button';btn.textContent='Pause animation';hero.append(btn);
let w=0,h=0,b=[],paused=false,seen=true,raf=0,last=0;
const make=y=>{const r=2+Math.random()**2*13;return{x:Math.random()*w,y:y??h+r,r,v:18+r*3.5+Math.random()*14,p:Math.random()*6.3}};
const size=()=>{if(hero.clientWidth===w&&hero.clientHeight===h)return;w=hero.clientWidth;h=hero.clientHeight;cv.width=w;cv.height=h;b=Array.from({length:w<720?18:32},()=>make(Math.random()*h));draw(0)};
const draw=dt=>{g.clearRect(0,0,w,h);b.forEach((o,i)=>{o.y-=o.v*dt;o.p+=dt*1.6;if(o.y<-o.r)o=b[i]=make();
const x=o.x+Math.sin(o.p)*o.r*.7,a=Math.min(1,(h-o.y)/80,o.y/160)*((w>980?x<w*.42:o.y<h*.55)?.3:.75);if(a<=0)return;
g.globalAlpha=a;g.beginPath();g.arc(x,o.y,o.r,0,6.3);g.fillStyle='rgba(90,180,255,.10)';g.fill();g.strokeStyle='rgba(150,215,255,.6)';g.lineWidth=1;g.stroke();
g.beginPath();g.arc(x-o.r*.35,o.y-o.r*.35,o.r*.2,0,6.3);g.fillStyle='rgba(255,255,255,.8)';g.fill()})};
const loop=t=>{raf=requestAnimationFrame(loop);if(t-last<30)return;draw(Math.min(.05,(t-last)/1000));last=t};
const sync=()=>{cancelAnimationFrame(raf);if(seen&&!paused){last=performance.now();raf=requestAnimationFrame(loop)}};
btn.onclick=()=>{paused=!paused;btn.textContent=paused?'Play animation':'Pause animation';hero.classList.toggle('still',paused);still(paused);light();sync()};
new IntersectionObserver(es=>{seen=es[0].isIntersecting;sync()}).observe(hero);
new ResizeObserver(size).observe(hero);

/* light up one product category at a time, with everything lit for one step between rounds; waits while the visitor points at a product */
const line=hero.querySelector('.lineup'),items=[...line.children];
const order=['Residential RO Systems','Commercial RO Systems','Filter Housings','Water Filter Systems','Filter Cartridges','Faucets & Components',null];let step=0;
const light=name=>{line.classList.toggle('spot',!!name);items.forEach(a=>a.classList.toggle('on',a.dataset.name===name))};
line.addEventListener('mouseenter',()=>light());line.addEventListener('focusin',()=>light());
setTimeout(()=>setInterval(()=>{if(paused||!seen||document.hidden||line.matches(':hover,:focus-within'))return;light(order[step++%order.length])},2200),1500);
})();
