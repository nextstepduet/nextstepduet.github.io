/* The shared player. A sim is one plain object (see EMBED.md); SIM.start(spec) draws it into #sim.
   Flow: Guess -> Try it -> 3 challenges. Nothing is sent or stored; results leave only as the event "sim:result". */
(()=>{
const h=(t,a={},...kids)=>{const e=document.createElement(t);for(const k in a){if(k.startsWith('on'))e[k]=a[k];else if(a[k]!=null&&a[k]!==false)e.setAttribute(k,a[k]===true?'':a[k])}kids.flat(9).forEach(k=>k!=null&&k!==false&&e.append(k));return e};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const Q=new URLSearchParams(location.search),still=matchMedia('(prefers-reduced-motion:reduce)');
const HERE=document.currentScript.src.replace(/[^/]*$/,'');
const load=src=>load[src]||(load[src]=new Promise((ok,no)=>{const e=h('script',{src});e.onload=ok;e.onerror=()=>{delete load[src];e.remove();no(Error('could not load '+src))};document.head.append(e)}));

/* ---------- drawing ---------- */
let css={};
const readCss=()=>{const s=getComputedStyle(document.documentElement);css={};for(const k of 'bg card ink soft line hue on tint ok a b c d e af bf cf df ef inkf softf'.split(' '))css[k]=s.getPropertyValue('--'+k).trim()};
const col=n=>css[n]||n;
class Pen{
  constructor(cv,W,H){this.cv=cv;this.x=cv.getContext('2d');this.VW=W;this.VH=H}
  begin(){
    const cw=this.cv.clientWidth,ch=this.cv.clientHeight,d=Math.min(3,devicePixelRatio||1);if(!cw||!ch)return false;
    if(this.cv.width!==Math.round(cw*d)||this.cv.height!==Math.round(ch*d)){this.cv.width=Math.round(cw*d);this.cv.height=Math.round(ch*d)}
    this.k=this.VW?cw/this.VW:1;this.W=this.VW||cw;this.H=this.VH||ch;this.x.setTransform(d*this.k,0,0,d*this.k,0,0);this.x.clearRect(0,0,this.W,this.H);this.x.lineJoin=this.x.lineCap='round';this.small=cw<440&&!!this.VW;return true}
  /* o: f fill, s stroke, w line width, al alpha, dash */
  ink(o,p){const x=this.x;x.save();x.globalAlpha*=o.al??1;if(o.f&&o.f!=='none'){x.fillStyle=col(o.f);p?x.fill(p):x.fill()}if(o.s){x.strokeStyle=col(o.s);x.lineWidth=o.w||2;x.setLineDash(o.dash||[]);p?x.stroke(p):x.stroke()}x.restore()}
  o(x,y,r,o){this.x.beginPath();this.x.arc(x,y,Math.max(0,r),0,7);this.ink(o)}
  el(x,y,rx,ry,o,rot=0){this.x.beginPath();this.x.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,7);this.ink(o)}
  box(x,y,w,hh,o){this.x.beginPath();this.x.roundRect(x,y,Math.max(0,w),Math.max(0,hh),o.r??8);this.ink(o)}
  line(pts,o){const x=this.x;x.beginPath();pts.forEach(([a,b],i)=>{if(!i)return x.moveTo(a,b);if(o.curve&&i<pts.length){const[p,q]=pts[i-1];x.quadraticCurveTo(p,q,(p+a)/2,(q+b)/2);if(i===pts.length-1&&!o.close)x.lineTo(a,b)}else x.lineTo(a,b)});if(o.close)x.closePath();this.ink({w:3,...o})}
  path(d,o){this.at(o.x||0,o.y||0,o.k||1,o.rot||0,()=>this.ink(o,new Path2D(d)))}
  at(x,y,k,rot,fn){const c=this.x;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);fn();c.restore()}
  fade(al,fn){this.x.save();this.x.globalAlpha*=al;fn();this.x.restore()}
  arrow(x1,y1,x2,y2,o={}){const a=Math.atan2(y2-y1,x2-x1),w=o.w||4,s=5+w*2;if(Math.hypot(x2-x1,y2-y1)<s)return;const p={s:'ink',...o,w};this.line([[x1,y1],[x2-s*.7*Math.cos(a),y2-s*.7*Math.sin(a)]],p);this.line([[x2,y2],[x2-s*Math.cos(a-.5),y2-s*Math.sin(a-.5)],[x2-s*Math.cos(a+.5),y2-s*Math.sin(a+.5)]],{f:p.s,close:true,al:o.al})}
  fs(n){return Math.max(n,12.5/this.k)}
  /* several short lines instead of one long one */
  para(str,x,y,o={}){const wide=o.wide||this.W-24,c=this.x,size=o.size||15;c.save();c.font=`600 ${this.fs(size)}px system-ui`;
    const words=str.split(' '),lines=[];let L='';
    for(const w of words){const t=L?L+' '+w:w;if(c.measureText(t).width>wide&&L){lines.push(L);L=w}else L=t}
    lines.push(L);c.restore();
    lines.forEach((l,i)=>this.text(l,x,y+i*(size+6)-(lines.length-1)*(size+6)/2,{...o,size}));return lines.length}
  text(str,x,y,o={}){const c=this.x;c.save();c.font=`${o.b?700:600} ${this.fs(o.size||16)}px ui-rounded,"SF Pro Rounded",-apple-system,system-ui,"Segoe UI",sans-serif`;c.textAlign=o.align||'center';c.textBaseline=o.base||'middle';c.globalAlpha*=o.al??1;
    if((o.align||'center')==='center'){const w=c.measureText(str).width/2+4;x=clamp(x,w,Math.max(w,this.W-w))}
    if(o.halo!==0){c.strokeStyle=col(o.halo||'bg');c.lineWidth=this.fs(16)/4;c.lineJoin='round';c.strokeText(str,x,y)}c.fillStyle=col(o.c||'ink');c.fillText(str,x,y);const w=c.measureText(str).width;c.restore();return w}
  /* A curve sheet that fills this canvas. Lines carry a name; colour never stands alone. */
  chart(g){
    const{x:X,y:Y}=g,c=this.x,W=this.W,H=this.H,f=12.5,named=g.lines.filter(l=>l.name);let lx=46,ly=14;
    c.save();c.font=`600 ${f}px system-ui`;
    for(const l of named){const w=c.measureText(l.name).width+30;if(lx+w>W-4&&lx>46){lx=46;ly+=18}this.line([[lx,ly],[lx+18,ly]],{s:l.color,w:3.5,dash:l.dash});this.text(l.name,lx+23,ly,{size:f,align:'left',halo:0});lx+=w+6}c.restore();
    const L=46,R=W-16,T=(named.length?ly+14:12),B=H-40,xf=X.log?v=>Math.log10(v):v=>v,yf=Y.log?v=>Math.log10(Math.max(v,Y.min)):v=>v;
    const px=v=>L+(xf(v)-xf(X.min))/(xf(X.max)-xf(X.min))*(R-L),py=v=>B-(yf(v)-yf(Y.min))/(yf(Y.max)-yf(Y.min))*(B-T);
    this.map={L,R,T,B,px,py,inv:q=>X.min+(q-L)/(R-L)*(X.max-X.min)};
    for(const b of g.bands||[]){const y1=py(Math.min(b.to,Y.max)),y0=py(Math.max(b.from,Y.min));this.box(L,y1,R-L,y0-y1,{f:b.color||'df',r:4,al:.75});b.label&&this.text(b.label,R-6,(y0+y1)/2,{size:12,align:'right',halo:0,c:'soft'})}
    this.line([[L,T],[L,B],[R,B]],{s:'soft',w:1.5});
    const tick=(a)=>a.ticks||[0,.25,.5,.75,1].map(i=>a.min+(a.max-a.min)*i),show=(a,v)=>a.fmt?a.fmt(v):String(+v.toFixed(2));
    for(const v of tick(X)){this.text(show(X,v),px(v),B+12,{size:f,halo:0,c:'soft'})}
    for(const v of tick(Y)){this.line([[L,py(v)],[R,py(v)]],{s:'line',w:1});this.text(show(Y,v),L-6,py(v),{size:f,halo:0,c:'soft',align:'right'})}
    this.text(X.label,(L+R)/2,B+30,{size:f,halo:0});c.save();c.translate(9,(T+B)/2);c.rotate(-Math.PI/2);this.text(Y.label,0,0,{size:f,halo:0});c.restore();
    c.save();c.beginPath();c.rect(L-2,T-6,R-L+8,B-T+9);c.clip();
    for(const l of g.lines){const p=l.pts.map(([a,b])=>[px(a),py(b)]);if(g.cursor!=null&&!l.dash){this.line(p,{s:l.color,w:2.5,al:.3});const cut=l.pts.filter(q=>q[0]<=g.cursor).map(([a,b])=>[px(a),py(b)]);cut.length>1&&this.line(cut,{s:l.color,w:3.5})}else this.line(p,{s:l.color,w:l.w||3,dash:l.dash,al:l.al})}
    c.restore();
    if(g.cursor!=null)this.line([[px(g.cursor),T],[px(g.cursor),B]],{s:'ink',w:1.5,dash:[4,4]});
    for(const m of g.marks||[]){this.o(px(m.x),py(m.y),7,{f:m.color,s:'card',w:2});m.label&&this.text(m.label,px(m.x)+(m.dx??12),py(m.y)+(m.dy??0),{size:13,align:m.align||'left',b:1,halo:'bg'})}
  }
}
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const wob=(i,t,a)=>[a*(Math.sin(t*(.9+rnd(i))+i*2.1)+.5*Math.sin(t*2.3+i)),a*(Math.cos(t*(.8+rnd(i+50))+i*1.7)+.5*Math.sin(t*1.9+i*3))];
Object.assign(Pen.prototype,{rnd,wob,clamp,lerp});

/* ---------- player ---------- */
function start(S){
  const box=document.getElementById('sim');if(Q.has('embed'))document.documentElement.classList.add('embed');if(Q.get('theme'))document.documentElement.dataset.theme=Q.get('theme');
  document.title=S.title;readCss();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{readCss();dirty=true});
  const first=()=>Object.fromEntries(S.params.map(p=>[p.id,p.start])),P=Object.fromEntries(S.params.map(p=>[p.id,p]));
  let p=first(),u=S.time?(S.time.rest??1):1,playing=!!S.time?.loop,go=!still.matches,dirty=true,view=0,last=0,t=1.3,swap=1,dir=1,sweep=null,tab='guess',guess=null,seen=false,ci=0,done=new Set(),tries={},ui={};
  let key='',res;const run=()=>{const k=JSON.stringify(p);if(k!==key){key=k;res=S.run(p)}return res};
  const show=(d,v)=>d.options?d.options.find(o=>o.v===v)?.label:(d.fmt?d.fmt(v):v)+(d.unit?' '+d.unit:'');
  const T=S.time,tshow=v=>T.fmt?T.fmt(v*T.max):`${+(v*T.max).toFixed(T.dp??0)} ${T.unit}`;

  /* one stage: scene + graph + words */
  function stage({locked}={}){
    const cv=h('canvas',{role:'img'}),gv=h('canvas',{role:'img'}),molBox=h('div',{class:'mol',hidden:true}),chips=h('ul',{class:'chips'}),say=h('p',{class:'say','aria-live':locked?'off':'polite'});
    const views=h('div',{class:'seg',role:'group','aria-label':'Look closer or further away'},S.views.map((v,i)=>h('button',{'data-view':v.id,'aria-pressed':String(i===view),onclick:()=>{dir=i>=view?1:-1;view=i;swap=go?0:1;paintViews();dirty=true}},h('span',{class:'vi','aria-hidden':true},v.icon+' '),v.label)));
    const word=()=>[h('span',{'aria-hidden':true},go?'⏸ ':'▶ '),h('span',{class:'vl'},go?'Stop':'Move')],stop=h('button',{class:'stop','data-act':'stop',onclick:()=>{go=!go;stop.replaceChildren(...word());dirty=true}},word());
    const paintViews=()=>{[...views.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===view)));const v=S.views[view];cv.hidden=!!v.mol;molBox.hidden=!v.mol;if(v.mol)mol(molBox,v)};
    const pen=new Pen(cv,600,340),gpen=new Pen(gv);
    if(T){const grab=e=>{const m=gpen.map;if(!m||S.graphTime===false)return;const r=gv.getBoundingClientRect();playing=false;u=clamp((e.clientX-r.left-m.L)/(m.R-m.L));dirty=true};gv.onpointerdown=e=>{if(sweep)return;gv.setPointerCapture(e.pointerId);grab(e)};gv.onpointermove=e=>{if(gv.hasPointerCapture(e.pointerId))grab(e)}}
    cv.onclick=e=>{const f=S.views[view].tap;if(!f||locked||sweep)return;const r=cv.getBoundingClientRect(),n=f((e.clientX-r.left)/r.width*600,(e.clientY-r.top)/r.height*340,p);if(n)change(n)};
    ui={paintViews,pen,gpen,cv,gv,chips,say,molBox};paintViews();
    return{top:[h('div',{class:'bar'},views,stop),h('div',{class:'stage'},h('div',{class:'pane scene'},cv,molBox),h('div',{class:'pane graph'+(T&&S.graphTime!==false?' scrub':'')},gv))],words:[say,chips]};
  }
  async function mol(b,v){
    if(b.dataset.on===v.id){return}b.dataset.on=v.id;b.replaceChildren(h('p',{},'Loading the real molecule (first time only)...'));
    try{await load(HERE+'vendor/3Dmol-min.js');await load(HERE+'mol/'+v.mol+'.js');if(b.dataset.on!==v.id)return;b.replaceChildren();const w=h('div',{style:'position:absolute;inset:0',role:'img','aria-label':v.alt});b.append(w);
      const g=$3Dmol.createViewer(w,{backgroundColor:col('bg')});g.addModel(SIMMOL[v.mol],v.fmt||'pdb');ui.v3=g;ui.v3k=null;b._g=g;v.style(g,run(),p,col);g.zoomTo(v.zoom||{});g.render();ui.v3k=key}
    catch(e){b.replaceChildren(h('p',{},'The 3D picture needs WebGL and could not open here. '+v.alt));}
  }
  function paint(){
    if(!ui.pen||!ui.cv.isConnected)return;const r=run(),v=S.views[view];
    if(!v.mol&&ui.pen.begin()){const c=ui.pen,e=1-(1-swap)**3;c.x.save();c.x.globalAlpha=.25+.75*e;const k=1+(dir>0?-.35:.35)*(1-e);c.x.translate(300,170);c.x.scale(k,k);c.x.translate(-300,-170);v.draw(c,r,p,u,t);c.x.restore();
      ui.cv.setAttribute('aria-label',v.label+' view. '+S.say(r,p,u))}
    if(v.mol&&ui.v3&&ui.v3k!==key&&ui.molBox._g){v.style(ui.v3,r,p,col);ui.v3.render();ui.v3k=key}
    if(ui.gpen.begin()){S.graph(ui.gpen,r,p,u,t);ui.gv.setAttribute('aria-label',S.graphAlt||'Graph')}
    const line=S.say(r,p,u);if(ui.say.textContent!==line)ui.say.textContent=line;
    const cs=S.chips(r,p,u),txt=JSON.stringify(cs);if(ui.chips.dataset.t!==txt){ui.chips.dataset.t=txt;ui.chips.replaceChildren(...cs.map(([a,b,m])=>h('li',{},a+' ',h('b',{},b),m?h('span',{class:'soft'},' '+m):'')))}
    if(ui.time&&document.activeElement!==ui.time.i)ui.time.i.value=u;if(ui.time)ui.time.o.textContent=tshow(u);
  }
  function tick(now){
    const dt=Math.min(.05,(now-last)/1000||0);last=now;let need=dirty;
    if(sweep){sweep.t+=dt;const e=still.matches?1:clamp(sweep.t/1.6);for(const k in sweep.to){const d=P[k];p[k]=typeof sweep.to[k]==='number'&&!d.options?(e>=1?sweep.to[k]:Math.round(lerp(sweep.from[k],sweep.to[k],e)/d.step)*d.step):(e>.5?sweep.to[k]:sweep.from[k])}
      if(e>=1&&!sweep.set){sweep.set=true;if(T&&!T.loop){u=still.matches?1:0;playing=!still.matches}}
      if(sweep.set&&(still.matches||(T&&!T.loop?!playing:sweep.t>3.2))){const f=sweep.end;sweep=null;f()}need=true}
    if(playing&&T&&(go||!T.loop)){u+=dt/T.play;if(u>=1){if(T.loop)u%=1;else{u=1;playing=false}}need=true}
    if(swap<1){swap=Math.min(1,swap+dt*3);need=true}
    if(go){t+=dt;need=true}
    if(need){dirty=false;paint()}requestAnimationFrame(tick)}
  function change(n){Object.assign(p,n);for(const k in n)S.touched=k;if(T&&!T.loop){u=T.rest??1;playing=false}for(const c of ui.ctls||[])c.sync();if(ui.hint)ui.hint.replaceChildren();dirty=true}

  function control(d){
    if(d.options){const g=h('div',{class:'seg',role:'group','aria-label':d.label},d.options.map(o=>h('button',{'data-param':d.id,'data-value':o.v,onclick:()=>change({[d.id]:o.v})},o.label)));const sync=()=>[...g.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(d.options[i].v===p[d.id])));sync();return{el:h('div',{class:'ctl'},h('span',{class:'name'},d.label),g),sync}}
    const i=h('input',{type:'range',id:'p-'+d.id,min:d.min,max:d.max,step:d.step}),o=h('output',{for:'p-'+d.id});i.oninput=()=>change({[d.id]:+i.value});const sync=()=>{i.value=p[d.id];o.textContent=show(d,p[d.id]);i.setAttribute('aria-valuetext',show(d,p[d.id]))};sync();
    return{el:h('div',{class:'ctl'},h('label',{for:'p-'+d.id},d.label),o,i),sync}}
  function timeControl(){const i=h('input',{type:'range',id:'p-time',min:0,max:1,step:.002}),o=h('output',{for:'p-time'});i.value=u;i.oninput=()=>{u=+i.value;playing=false;dirty=true;ui.hint?.replaceChildren()};ui.time={i,o};o.textContent=tshow(u);return h('div',{class:'ctl'},h('label',{for:'p-time'},T.label),o,i)}
  const replay=()=>h('button',{'data-act':'play',onclick:()=>{u=0;playing=true;dirty=true}},'▶ '+(T.button||'Watch it happen'));

  const card=h('section',{class:'card'}),tabs=h('nav',{class:'tabs','aria-label':'Steps'}),foot=h('div',{class:'foot'});
  const TAB=[['guess','🤔 Guess'],['try','🎛️ Try it'],['goals','🎯 Goals']];
  function open(n,focus=true){tab=n;sweep=null;ui={};tabs.replaceChildren(...TAB.map(([id,l])=>h('button',{'data-tab':id,disabled:id!=='guess'&&!seen,'aria-current':id===n?'step':null,class:(id==='guess'?seen:id==='goals'&&done.size===3)?'was':null,onclick:()=>open(id)},id==='goals'?`${l} ${done.size}/3`:l)));
    ({guess:guessPage,try:tryPage,goals:goalPage})[n]();if(focus){const e=card.querySelector('h2');if(e){e.tabIndex=-1;e.focus({preventScroll:true})}scrollTo(0,0)}dirty=true;talk()}

  function guessPage(){
    const G=S.guess;if(seen)return verdict(false);p={...first(),...G.from};
    const btn=h('button',{class:'go','data-act':'run',disabled:true,onclick:()=>{
      view=Math.max(0,S.views.findIndex(v=>v.id===G.view));card.replaceChildren(h('p',{class:'kind'},'Your guess: '+G.choices[guess]),h('h2',{},'Watch what happens'),...(st=>[...st.top,...st.words])(stage({locked:true})));
      if(T&&!T.loop){u=G.at??0;playing=false}else if(T)playing=go;sweep={t:0,from:{...p},to:G.to,end:()=>{seen=true;u=T&&!T.loop?1:u;verdict(true)}};dirty=true}},'Run it');
    card.replaceChildren(h('p',{class:'kind'},'Guess first'),h('h2',{},G.q),h('div',{class:'pick'},G.choices.map((c,i)=>h('button',{'data-choice':i,onclick:e=>{guess=i;[...e.currentTarget.parentNode.children].forEach(b=>{b.classList.toggle('chosen',b===e.currentTarget);b.setAttribute('aria-pressed',String(b===e.currentTarget))});btn.disabled=false}},c))),btn)}
  function verdict(fresh){
    const G=S.guess,ok=guess===G.answer;if(!fresh)Object.assign(p,first(),G.from,G.to);
    const v=h('div',{class:'verdict',role:'status'},h('p',{},h('b',{},ok?'Your guess matches. ':'Something else happened. ')),h('p',{},G.why));
    const next=h('button',{class:'go','data-act':'totry',onclick:()=>open('try')},'Now you try');
    if(fresh){[...tabs.children].forEach(b=>b.disabled=false);tabs.firstChild.className='was';card.querySelector('h2').textContent='What happened';card.querySelector('.say').hidden=true;card.append(v,next);next.scrollIntoView({block:'nearest'});talk()}
    else card.replaceChildren(h('p',{class:'kind'},'Your guess: '+G.choices[guess]),h('h2',{},'What happened'),...(st=>[...st.top,st.words[1]])(stage({locked:true})),v,next)}

  function tryPage(){
    p=first();if(T){u=T.rest??1;playing=!!T.loop&&go}view=Math.min(view,S.views.length-1);
    const cs=S.params.map(control),st=stage();ui.ctls=cs;
    card.replaceChildren(h('h2',{},S.ask),...st.top,cs[0].el,...st.words,h('div',{class:'row'},T?replay():null,h('button',{'data-act':'reset',onclick:()=>{change(first());if(T?.loop)playing=go}},'↺ Start again'),h('button',{class:'go','data-act':'togoals',style:'margin-left:auto',onclick:()=>open('goals')},'Goals')),
      h('details',{'data-more':1},h('summary',{},`More to change (${cs.length-1+(T?1:0)})`),h('div',{class:'ctls two'},cs.slice(1).map(c=>c.el),T?timeControl():null)))}

  function goalPage(){
    if(done.size===3){card.replaceChildren(h('h2',{},'All three goals are done.'),h('p',{},S.point),h('div',{class:'row'},h('button',{class:'go','data-act':'totry',onclick:()=>open('try')},'Keep exploring'),h('button',{'data-act':'again',onclick:()=>{done.clear();tries={};ci=0;open('goals')}},'↺ Do the goals again')));return}
    while(done.has(ci))ci=(ci+1)%3;const C=S.goals[ci];p={...first(),...C.set};if(T){u=C.at??T.rest??1;playing=!!T.loop&&go&&!C.use.includes('time')}if(C.view)view=S.views.findIndex(v=>v.id===C.view);
    const cs=C.use.filter(i=>i!=='time').map(i=>control(P[i])),st=stage();ui.ctls=cs;
    const out=h('div',{role:'status'});ui.hint=out;
    const btn=h('button',{class:'go','data-act':'check',onclick:()=>{
      if(btn.dataset.next){ci=(ci+1)%3;return open('goals')}
      const r=C.check(run(),p,u),k=ci,n=(tries[k]=tries[k]||{n:0});n.n++;const ok=r===true;
      tell({sim:S.id,concept:C.concept||S.concept[0],goal:k+1,correct:ok,mistake:ok?null:r,tries:n.n});
      if(ok){done.add(k);out.replaceChildren(h('div',{class:'verdict'},h('p',{},h('b',{},'Done. '),C.win)));btn.textContent=done.size===3?'Finish':'Next goal';btn.dataset.next=1;dots();card.querySelectorAll('.ctl input,.ctl button').forEach(e=>e.disabled=true)}
      else{const hs=C.hints[r],i=n[r]=(n[r]??-1)+1;out.replaceChildren(h('div',{class:'hint'},h('p',{},h('b',{},'Not yet. '),hs[Math.min(i,hs.length-1)])))}
      out.scrollIntoView({block:'nearest'})}},'Check');
    const dt=h('div',{class:'dots','aria-label':'Goals'}),dots=()=>{dt.replaceChildren(...S.goals.map((_,i)=>h('span',{class:(done.has(i)?'ok ':'')+(i===ci?'now':''),'aria-label':`Goal ${i+1}${done.has(i)?', done':''}`},done.has(i)?'✓':i+1)));const b=tabs.lastChild;b.textContent=`🎯 Goals ${done.size}/3`};dots();
    card.replaceChildren(h('div',{class:'row'},dt),h('h2',{},C.goal),...st.top,h('div',{class:'ctls'+(C.use.length>1?' two':'')},cs.map(c=>c.el),C.use.includes('time')?timeControl():null),...st.words,out,h('div',{class:'row'},btn,T&&!T.loop&&!C.use.includes('time')?replay():null))}

  function tell(d){const detail={...d,at:new Date().toISOString()};window.dispatchEvent(new CustomEvent('sim:result',{detail}));if(parent!==window)parent.postMessage({type:'sim:result',detail},'*')}

  /* Ask Duet: a ready-made question to paste into Claude */
  function prompt(){
    const r=run(),L=[`I am learning about "${S.title}" with an interactive picture. Please be my tutor.`,'','Where I am:'];
    for(const d of S.params)L.push(`- ${d.label}: ${show(d,p[d.id])}`);if(T)L.push(`- ${T.label}: ${tshow(u)}`);
    L.push('','What the picture shows now:',...S.chips(r,p,u).map(c=>`- ${c[0]}: ${c[1]}${c[2]?' '+c[2]:''}`),`- ${S.say(r,p,u)}`,'');
    if(guess!=null)L.push(`The guess question was: "${S.guess.q}"`,`My guess before I ran it: "${S.guess.choices[guess]}"${seen?(guess===S.guess.answer?' (it matched)':' (something else happened)'):''}`,'');
    if(tab==='goals'&&done.size<3)L.push(`I am working on this goal: "${S.goals[ci].goal}"`,'');
    L.push('How to help me:','1. First ask me one question to find out what I already think. Then wait for my answer.','2. Go one small step at a time, with short sentences.','3. Do not give me the answer straight away. If I am stuck, give a hint or a smaller question.','4. The numbers come from a simple school model, so tell me if real life is different.');
    return L.join('\n')}
  function talk(){
    const out=h('div',{role:'status'});
    foot.replaceChildren(h('div',{class:'row'},h('button',{'data-act':'duet',disabled:guess==null,onclick:async()=>{const s=prompt(),ta=h('textarea',{readonly:true,'aria-label':'Question to paste'});ta.value=s;let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch{}
      out.replaceChildren(h('p',{class:'soft'},ok?'Copied. Paste it into Claude.':'Copy this text and paste it into Claude.'),ta);if(!ok){ta.focus();ta.select();try{document.execCommand('copy')}catch{}}}},'💬 Ask Duet'),h('span',{class:'soft'},'Copies your settings as a question.')),out,
      h('details',{},h('summary',{},'What is real here?'),S.real.text.map(x=>h('p',{},x)),h('ul',{},S.real.sources.map(([l,href])=>h('li',{},h('a',{href,target:'_blank',rel:'noopener'},l))))))}

  box.replaceChildren(h('header',{class:'top'},h('h1',{},S.icon+' '+S.title),h('a',{href:'../index.html'},'All',h('span',{class:'vl'},' pictures'))),tabs,card,foot);
  card.addEventListener('click',()=>{const b=foot.querySelector('[data-act=duet]');if(b&&guess!=null)b.disabled=false});
  new MutationObserver(()=>{readCss();dirty=true}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  new ResizeObserver(()=>{dirty=true;if(parent!==window)parent.postMessage({type:'sim:size',sim:S.id,height:Math.ceil(box.getBoundingClientRect().height)},'*')}).observe(box);
  still.addEventListener('change',()=>{go=!still.matches;dirty=true});
  open('guess',false);requestAnimationFrame(tick);
  window.SIMSTATE=()=>({p:{...p},u,r:run(),view:S.views[view].id,tab,done:[...done],moving:go});
  window.SIMSET=(n,at,v)=>{if(v)view=S.views.findIndex(x=>x.id===v);swap=1;change({...first(),...(tab==='goals'?S.goals[ci].set:{}),...n});if(at!=null){u=at;playing=false}ui.paintViews();dirty=true}; // for the picture tests
}
window.SIM={start,rnd,clamp,lerp};
})();
