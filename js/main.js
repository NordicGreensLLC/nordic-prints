(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.getElementById('yr').textContent=new Date().getFullYear();
// scroll reveals
const els=document.querySelectorAll('.reveal');
if(reduce||!('IntersectionObserver'in window)){els.forEach(e=>e.classList.add('in'));}
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -5% 0px'});els.forEach(e=>io.observe(e));}
// HUD layer counter tied to scroll
const hl=document.getElementById('hl'),hz=document.getElementById('hzz');
const upd=()=>{const p=Math.min(1,scrollY/(document.body.scrollHeight-innerHeight||1));const L=1+Math.round(p*412);hl.textContent=String(L).padStart(3,'0');hz.textContent=(L*0.2).toFixed(2)};
addEventListener('scroll',upd,{passive:true});upd();
if(reduce)return;
// background: toolhead tracing perimeters of a part, layer by layer, on a navy grid
const c=document.getElementById('layers'),x=c.getContext('2d');let W,H,dpr;
function size(){dpr=Math.min(devicePixelRatio||1,2);W=c.width=innerWidth*dpr;H=c.height=innerHeight*dpr;}
size();addEventListener('resize',size);
// part outline (bracket-ish) in unit coords
const shape=[[0,0],[1,0],[1,.22],[.62,.22],[.62,.78],[1,.78],[1,1],[0,1],[0,.78],[.38,.78],[.38,.22],[0,.22]];
function path(s,ox,oy,inset){return shape.map(([a,b])=>[ox+(a*(1-2*inset)+inset)*s,oy+(b*(1-2*inset)+inset)*s])}
let t=0,layer=0,seg=0,prog=0,trail=[];const maxLayers=7;
let vis=true;document.addEventListener('visibilitychange',()=>vis=!document.hidden);
function frame(){requestAnimationFrame(frame);if(!vis)return;
  const s=Math.min(W,H)*.42,ox=W-s-W*.06,oy=H*.5-s/2+ (W<700*dpr?H*.15:0);
  x.clearRect(0,0,W,H);
  // drifting fine layer lines
  t+=.25;x.lineWidth=1*dpr;
  for(let y=(t%(6*dpr));y<H;y+=6*dpr){x.strokeStyle='rgba(116,253,239,0.035)';x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke();}
  // completed layers (stacked offset)
  for(let l=0;l<layer;l++){const p=path(s,ox,oy-l*3*dpr,l*0.012);x.strokeStyle=`rgba(116,253,239,${0.08+l*0.03})`;x.lineWidth=1.4*dpr;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.stroke();}
  // current layer in progress
  const p=path(s,ox,oy-layer*3*dpr,layer*0.012);
  x.strokeStyle='rgba(180,255,248,0.55)';x.lineWidth=2*dpr;x.beginPath();x.moveTo(...p[0]);
  for(let i=1;i<=seg;i++)x.lineTo(...p[i%p.length]);
  const a=p[seg%p.length],b=p[(seg+1)%p.length];const hx=a[0]+(b[0]-a[0])*prog,hy=a[1]+(b[1]-a[1])*prog;x.lineTo(hx,hy);x.stroke();
  // toolhead glow
  const g=x.createRadialGradient(hx,hy,0,hx,hy,26*dpr);g.addColorStop(0,'rgba(200,255,250,.9)');g.addColorStop(.2,'rgba(116,253,239,.45)');g.addColorStop(1,'rgba(116,253,239,0)');x.fillStyle=g;x.beginPath();x.arc(hx,hy,26*dpr,0,7);x.fill();
  x.strokeStyle='rgba(116,253,239,.12)';x.lineWidth=1*dpr;x.beginPath();x.moveTo(hx,0);x.lineTo(hx,H);x.moveTo(0,hy);x.lineTo(W,hy);x.stroke();
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);prog+=(2.2*dpr)/len;
  if(prog>=1){prog=0;seg++;if(seg>=p.length){seg=0;layer++;if(layer>maxLayers)layer=0;}}
}
frame();
})();
