/* WalkTally: новорічне вбрання. Саме вмикається до 10 січня 2027 і далі нічого не робить. */
(function(){
var n=Date.now();if(n<Date.UTC(2026,11,24)||n>Date.UTC(2027,0,10,22))return;
var D=document,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var HAT='<svg viewBox="-112 -188 290 236" aria-hidden="true"><path d="M-82-12C-74-92-30-170 44-176C98-178 132-140 134-92C112-104 96-100 84-84C78-54 80-30 82-12Z" fill="#e2323f"/><path d="M44-176C98-178 132-140 134-92C112-104 96-100 84-84C80-120 66-152 44-176Z" fill="#b81f2e"/><circle cx="134" cy="-78" r="29" fill="#fff"/><rect x="-102" y="-24" width="204" height="52" rx="26" fill="#fff"/><g fill="#fff"><circle cx="-80" cy="-14" r="22"/><circle cx="-42" cy="-17" r="22"/><circle cx="-4" cy="-14" r="22"/><circle cx="34" cy="-17" r="22"/><circle cx="74" cy="-14" r="22"/></g><g fill="#dfe8fb"><circle cx="-66" cy="13" r="16"/><circle cx="-24" cy="14" r="16"/><circle cx="18" cy="13" r="16"/><circle cx="60" cy="14" r="16"/></g></svg>';
var C=['#ffc93c','#ff5a6e','#3ddc97','#9fdcff'],i,s='';
for(i=0;i<8;i++){var x=15+i*30,k=(i%4+.5)/4,y=4+44*k*(1-k)+5;s+='<g class="b'+i%2+'"><circle cx="'+x+'" cy="'+y+'" r="9" fill="'+C[i%4]+'" opacity=".25"/><circle cx="'+x+'" cy="'+y+'" r="4.6" fill="'+C[i%4]+'"/></g>'}
var G='<svg width="100%" height="32" aria-hidden="true"><defs><pattern id="nyg" width="240" height="32" patternUnits="userSpaceOnUse"><path d="M0 4Q60 26 120 4Q180 26 240 4" fill="none" stroke="#0a3a34" stroke-width="3"/>'+s+'</pattern></defs><rect width="100%" height="32" fill="url(#nyg)"/></svg>';
var st=D.createElement('style');st.textContent='.ny-h{position:absolute;pointer-events:none;z-index:3}.ny-h svg{display:block;width:100%;height:auto;overflow:visible}.ny-g{position:absolute;left:0;right:0;top:0;height:32px;pointer-events:none;z-index:1}.ny-g .b0{animation:nyb 1.8s infinite}.ny-g .b1{animation:nyb 1.8s -.9s infinite}@keyframes nyb{50%{opacity:.35}}.ny-s{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40}@media(prefers-reduced-motion:reduce){.ny-g g{animation:none!important}}@media print{.ny-h,.ny-g,.ny-s{display:none}}';
D.head.appendChild(st);
function el(c,h,p){var e=D.createElement('div');e.className=c;e.innerHTML=h;p.appendChild(e);return e}
var hero=D.querySelector('.hero');if(hero){if(getComputedStyle(hero).position=='static')hero.style.position='relative';el('ny-g',G,hero)}
function hat(img,w,dx,dy,rot,flip){var p=img.parentNode;if(getComputedStyle(p).position=='static')p.style.position='relative';var h=el('ny-h',HAT,p);function put(){var W=img.offsetWidth*w;h.style.width=W+'px';h.style.left=img.offsetLeft+img.offsetWidth*dx-W/2+'px';h.style.top=img.offsetTop+img.offsetHeight*dy-W*.72+'px';h.style.transform='rotate('+rot+'deg)'+(flip?' scaleX(-1)':'')}put();addEventListener('resize',put);addEventListener('load',put)}
var b=D.querySelector('.brand img');if(b)hat(b,.82,.8,.14,20);
var ph=D.querySelectorAll('.phones img');var fr=ph[ph.length-1];if(fr)hat(fr,.36,.1,.035,-18,1);
D.querySelectorAll('svg.man').forEach(function(m){/* манпо: шапка на голові знака */m.style.overflow='visible';if(m.closest('.wk')){m.style.height='262px';m.style.marginTop='52px'}var g=m.querySelector('.bd')||m;g.insertAdjacentHTML('beforeend',HAT.replace(/ fill="([^"]+)"/g,' style="fill:$1;stroke:none"').replace('<svg ','<svg x="-108" y="-700" width="262" height="213" overflow="visible" '))});
if(calm||!D.createElement('canvas').getContext)return;
var c=D.createElement('canvas');c.className='ny-s';c.setAttribute('aria-hidden','true');D.body.appendChild(c);
var g=c.getContext('2d'),W,H,R=Math.min(devicePixelRatio||1,1.5),F=[],last=0;
function size(){W=innerWidth;H=innerHeight;c.width=W*R;c.height=H*R;g.setTransform(R,0,0,R,0,0);var q=Math.round(Math.min(80,Math.max(26,W*H/14000)));while(F.length<q)F.push({x:Math.random(),y:Math.random()*1.1-.05,r:1.2+Math.random()*2.6,v:.03+Math.random()*.05,a:Math.random()*6,o:.45+Math.random()*.5});F.length=q}
size();addEventListener('resize',size);
function tick(t){var d=Math.min(.05,(t-last)/1000);last=t;g.clearRect(0,0,W,H);g.fillStyle='#fff';for(var i=0;i<F.length;i++){var f=F[i];f.y+=f.v*d*(700/H+.35);f.a+=d*.9;if(f.y>1.02){f.y=-.02;f.x=Math.random()}g.globalAlpha=f.o;g.beginPath();g.arc(f.x*W+Math.sin(f.a)*14,f.y*H,f.r,0,7);g.fill()}requestAnimationFrame(tick)}
requestAnimationFrame(tick);
})();
