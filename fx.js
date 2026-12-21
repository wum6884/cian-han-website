/* Effects layer (kept light): Vanta WAVES on the home hero, a short fade-in for the hero text,
   and a gentle fade (no movement) for section headings and cards. All off for reduced motion. */
(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.gsap)return;
gsap.registerPlugin(ScrollTrigger);

/* hero text fades in once */
const hero=document.querySelector('.hero-copy,.products-hero .container');
if(hero)gsap.from(hero.children,{opacity:0,duration:.9,ease:'power2.out',stagger:.1});

/* section headings and category / application cards fade in when they enter the screen */
const els=document.querySelectorAll('.section-heading,.category-card,.application-card');
gsap.set(els,{opacity:0});
ScrollTrigger.batch(els,{start:'top 92%',once:true,onEnter:b=>gsap.to(b,{opacity:1,duration:.7,ease:'power1.out',stagger:Math.min(.06,.3/b.length),overwrite:true})});

/* water waves behind the home hero */
const h=document.querySelector('.hero');
if(h&&window.VANTA&&window.THREE)VANTA.WAVES({el:h,mouseControls:true,touchControls:false,gyroControls:false,color:0x0a2a4a,shininess:45,waveHeight:16,waveSpeed:.5,zoom:.9});
})();
