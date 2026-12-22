/* Light effect: section headings and cards fade in when they enter the screen.
   Only items below the first screen are hidden, so nothing visible on load ever waits. */
(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('fx-wait');io.unobserve(e.target)}}));
document.querySelectorAll('.section-heading,.category-card,.application-card').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('fx','fx-wait');io.observe(e)}});
})();
