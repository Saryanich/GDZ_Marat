/* Новогодняя тема ГДЗ Марат — включается из админ-панели. */
(function(){
  'use strict';
  const STYLE_ID='gdz-new-year-theme-style';
  const CANVAS_ID='gdz-new-year-snow';
  let frame=0,ctx=null,flakes=[],canvas=null,resizeHandler=null;
  const css=`
    body.gdz-new-year-theme{--accent:#22c55e;--accent-bright:#86efac;--accent-glow:rgba(34,197,94,.28)}
    body.gdz-new-year-theme .sidebar-brand::after{content:'✦';color:#fbbf24;margin-left:auto;font-size:1.15rem;text-shadow:0 0 12px rgba(251,191,36,.65)}
    body.gdz-new-year-theme .sidebar-nav-btn.active{background:linear-gradient(135deg,rgba(34,197,94,.22),rgba(220,38,38,.13));border-color:rgba(134,239,172,.35)}
    body.gdz-new-year-theme .glass-card,body.gdz-new-year-theme .section,body.gdz-new-year-theme .subject-card{border-color:rgba(134,239,172,.24)}
    body.gdz-new-year-theme::before{content:'';position:fixed;z-index:80;pointer-events:none;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#dc2626 0 18%,#f8fafc 18% 36%,#16a34a 36% 54%,#f8fafc 54% 72%,#dc2626 72%);opacity:.85}
    #gdz-new-year-snow{position:fixed;inset:0;width:100%;height:100%;z-index:79;pointer-events:none;opacity:.72}
    #gdz-new-year-mark{position:fixed;z-index:81;top:9px;right:12px;pointer-events:none;font-size:18px;filter:drop-shadow(0 0 8px rgba(251,191,36,.55));opacity:.9}
    @media(prefers-reduced-motion:reduce){#gdz-new-year-snow{display:none}}
  `;
  function stop(){
    if(frame)cancelAnimationFrame(frame);frame=0;
    if(resizeHandler)window.removeEventListener('resize',resizeHandler);resizeHandler=null;
    if(canvas)canvas.remove();canvas=null;ctx=null;flakes=[];
    const style=document.getElementById(STYLE_ID);if(style)style.remove();
    const mark=document.getElementById('gdz-new-year-mark');if(mark)mark.remove();
    document.body.classList.remove('gdz-new-year-theme');
  }
  function start(){
    if(!document.body||document.getElementById(STYLE_ID))return;
    const style=document.createElement('style');style.id=STYLE_ID;style.textContent=css;document.head.appendChild(style);
    document.body.classList.add('gdz-new-year-theme');
    const mark=document.createElement('div');mark.id='gdz-new-year-mark';mark.textContent='✨';document.body.appendChild(mark);
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    canvas=document.createElement('canvas');canvas.id=CANVAS_ID;document.body.appendChild(canvas);
    ctx=canvas.getContext('2d');if(!ctx)return;
    const count=Math.min(75,Math.max(28,Math.round(window.innerWidth/16)));
    function resize(){const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);}
    resizeHandler=resize;window.addEventListener('resize',resizeHandler);resize();
    flakes=Array.from({length:count},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1+Math.random()*2.2,s:.35+Math.random()*.8,w:Math.random()*Math.PI*2}));
    function draw(){ctx.clearRect(0,0,innerWidth,innerHeight);ctx.fillStyle='rgba(255,255,255,.82)';for(const f of flakes){f.w+=.008;f.x+=Math.sin(f.w)*.28;f.y+=f.s;if(f.y>innerHeight+5){f.y=-5;f.x=Math.random()*innerWidth;}if(f.x<0)f.x=innerWidth;if(f.x>innerWidth)f.x=0;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();}frame=requestAnimationFrame(draw);}
    draw();
  }
  function apply(enabled){if(enabled)start();else stop();}
  function init(){
    if(!window.firebase||!firebase.apps||!firebase.apps.length)return;
    try{
      firebase.firestore().collection('GDZ').doc('file').onSnapshot(doc=>{
        const data=doc.exists?doc.data():{};
        apply(data.newYearTheme==='on'||data.newYearTheme===true);
      },err=>console.warn('Не удалось получить настройки новогодней темы:',err));
    }catch(e){console.warn('Новогодняя тема недоступна:',e);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  window.GDZNewYearTheme={refresh:()=>init()};
})();