/* Light effect: section headings and cards fade in when they enter the screen.
   Only items below the first screen are hidden, so nothing visible on load ever waits. */
(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('fx-wait');io.unobserve(e.target)}}));
document.querySelectorAll('.section-heading,.category-card,.application-card').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('fx','fx-wait');io.observe(e)}});


/* home hero: rising bubbles */
const hero=document.querySelector('.hero');if(!hero)return;
const cv=document.createElement('canvas'),g=cv.getContext('2d'),btn=document.createElement('button');
cv.className='hero-bubbles';cv.setAttribute('aria-hidden','true');hero.querySelector('.hero-grid').after(cv);
btn.className='motion-toggle';btn.type='button';btn.textContent='Pause animation';hero.append(btn);
let w=0,h=0,b=[],paused=false,seen=true,raf=0,last=0;
const make=y=>{const r=2+Math.random()**2*13;return{x:Math.random()*w,y:y??h+r,r,v:18+r*3.5+Math.random()*14,p:Math.random()*6.3}};
const size=()=>{const d=Math.min(devicePixelRatio||1,2);if(hero.clientWidth===w&&hero.clientHeight===h)return;w=hero.clientWidth;h=hero.clientHeight;cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);b=Array.from({length:w<720?26:54},()=>make(Math.random()*h));draw(0)};
const draw=dt=>{g.clearRect(0,0,w,h);b.forEach((o,i)=>{o.y-=o.v*dt;o.p+=dt*1.6;if(o.y<-o.r)o=b[i]=make();
const x=o.x+Math.sin(o.p)*o.r*.7,a=Math.min(1,(h-o.y)/80,o.y/160)*((w>980?x<w*.42:o.y<h*.55)?.3:.75);if(a<=0)return;
g.globalAlpha=a;g.beginPath();g.arc(x,o.y,o.r,0,6.3);g.fillStyle='rgba(90,180,255,.10)';g.fill();g.strokeStyle='rgba(150,215,255,.6)';g.lineWidth=1;g.stroke();
g.beginPath();g.arc(x-o.r*.35,o.y-o.r*.35,o.r*.2,0,6.3);g.fillStyle='rgba(255,255,255,.8)';g.fill()})};
const loop=t=>{draw(Math.min(.05,(t-last)/1000));last=t;raf=requestAnimationFrame(loop)};
const sync=()=>{cancelAnimationFrame(raf);if(seen&&!paused){last=performance.now();raf=requestAnimationFrame(loop)}};
btn.onclick=()=>{paused=!paused;btn.textContent=paused?'Play animation':'Pause animation';light();sync()};
new IntersectionObserver(es=>{seen=es[0].isIntersecting;sync()}).observe(hero);
new ResizeObserver(size).observe(hero);

/* light up one product category at a time, with everything lit for one step between rounds; waits while the visitor points at a product */
const line=hero.querySelector('.lineup'),items=[...line.children];
const order=['Residential RO Systems','Commercial RO Systems','Filter Housings','Water Filter Systems','Filter Cartridges','Faucets & Components',null];let step=0;
const light=name=>{line.classList.toggle('spot',!!name);items.forEach(a=>a.classList.toggle('on',a.dataset.name===name))};
line.addEventListener('mouseenter',()=>light());line.addEventListener('focusin',()=>light());
setTimeout(()=>setInterval(()=>{if(paused||!seen||document.hidden||line.matches(':hover,:focus-within'))return;light(order[step++%order.length])},2200),1500);
})();
